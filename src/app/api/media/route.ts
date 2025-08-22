import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { v2 as cloudinary } from "cloudinary";

// Configure Cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.email) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const { searchParams } = new URL(request.url);
        const tripId = searchParams.get("tripId");
        const type = searchParams.get("type");
        const limit = parseInt(searchParams.get("limit") || "20");
        const offset = parseInt(searchParams.get("offset") || "0");

        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
        });

        if (!user) {
            return NextResponse.json(
                { error: "User not found" },
                { status: 404 }
            );
        }

        // Build where clause
        const whereClause: any = {};

        if (tripId) {
            whereClause.tripId = tripId;
        }

        if (type) {
            whereClause.type = type;
        }

        // Get user's media
        const media = await prisma.media.findMany({
            where: whereClause,
            orderBy: { uploadedAt: "desc" },
            take: limit,
            skip: offset,
        });

        // Get statistics
        const totalCount = await prisma.media.count({
            where: whereClause,
        });

        return NextResponse.json({
            media,
            pagination: {
                total: totalCount,
                limit,
                offset,
                hasMore: offset + limit < totalCount,
            },
        });
    } catch (error) {
        console.error("Media GET error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.email) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
        });

        if (!user) {
            return NextResponse.json(
                { error: "User not found" },
                { status: 404 }
            );
        }

        const formData = await request.formData();
        const file = formData.get("file") as File;
        const tripId = formData.get("tripId") as string;
        const type = formData.get("type") as string;
        const description = formData.get("description") as string;
        const isPublic = formData.get("isPublic") === "true";

        if (!file) {
            return NextResponse.json(
                { error: "File is required" },
                { status: 400 }
            );
        }

        // Validate file type
        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/gif",
            "image/webp",
            "application/pdf",
        ];
        if (!allowedTypes.includes(file.type)) {
            return NextResponse.json(
                {
                    error: "Invalid file type. Only images and PDFs are allowed.",
                },
                { status: 400 }
            );
        }

        // Validate file size (10MB limit)
        const maxSize = 10 * 1024 * 1024; // 10MB
        if (file.size > maxSize) {
            return NextResponse.json(
                { error: "File size too large. Maximum size is 10MB." },
                { status: 400 }
            );
        }

        // Convert file to buffer
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // Upload to Cloudinary
        const uploadResult = await new Promise((resolve, reject) => {
            const uploadStream = cloudinary.uploader.upload_stream(
                {
                    resource_type: "auto",
                    folder: "travelplan",
                    public_id: `${user.id}_${Date.now()}`,
                    transformation: [
                        { quality: "auto" },
                        { fetch_format: "auto" },
                    ],
                },
                (error, result) => {
                    if (error) reject(error);
                    else resolve(result);
                }
            );

            uploadStream.end(buffer);
        });

        const uploadData = uploadResult as any;

        // Create media record in database
        const media = await prisma.media.create({
            data: {
                tripId: tripId || null,
                type: type || "PHOTO",
                url: uploadData.secure_url,
                thumbnailUrl: uploadData.secure_url,
                filename: file.name,
                size: file.size,
                mimeType: file.type,
                description: description || null,
                isPublic,
            },
        });

        return NextResponse.json({ media }, { status: 201 });
    } catch (error) {
        console.error("Media POST error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

export async function DELETE(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.email) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const { searchParams } = new URL(request.url);
        const mediaId = searchParams.get("id");

        if (!mediaId) {
            return NextResponse.json(
                { error: "Media ID is required" },
                { status: 400 }
            );
        }

        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
        });

        if (!user) {
            return NextResponse.json(
                { error: "User not found" },
                { status: 404 }
            );
        }

        // Get media record
        const media = await prisma.media.findUnique({
            where: { id: mediaId },
            include: { trip: true },
        });

        if (!media) {
            return NextResponse.json(
                { error: "Media not found" },
                { status: 404 }
            );
        }

        // Check if user owns the media or the associated trip
        if (media.trip && media.trip.userId !== user.id) {
            return NextResponse.json(
                { error: "Unauthorized to delete this media" },
                { status: 403 }
            );
        }

        // Delete from Cloudinary
        try {
            const publicId = media.url.split("/").pop()?.split(".")[0];
            if (publicId) {
                await cloudinary.uploader.destroy(publicId);
            }
        } catch (cloudinaryError) {
            console.error("Cloudinary delete error:", cloudinaryError);
            // Continue with database deletion even if Cloudinary fails
        }

        // Delete from database
        await prisma.media.delete({
            where: { id: mediaId },
        });

        return NextResponse.json({ message: "Media deleted successfully" });
    } catch (error) {
        console.error("Media DELETE error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
