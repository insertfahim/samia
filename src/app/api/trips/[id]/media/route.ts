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

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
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

        // Verify trip belongs to user
        const trip = await prisma.trip.findFirst({
            where: {
                id: params.id,
                userId: user.id,
            },
        });

        if (!trip) {
            return NextResponse.json(
                { error: "Trip not found" },
                { status: 404 }
            );
        }

        // Get trip media
        const media = await prisma.media.findMany({
            where: { tripId: params.id },
            orderBy: { uploadedAt: "desc" },
        });

        // Group media by type
        const mediaByType = {
            photos: media.filter((m) => m.type === "PHOTO"),
            documents: media.filter((m) => m.type === "DOCUMENT"),
            videos: media.filter((m) => m.type === "VIDEO"),
        };

        return NextResponse.json({
            media,
            mediaByType,
            tripId: params.id,
        });
    } catch (error) {
        console.error("Trip media GET error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

export async function POST(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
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

        // Verify trip belongs to user
        const trip = await prisma.trip.findFirst({
            where: {
                id: params.id,
                userId: user.id,
            },
        });

        if (!trip) {
            return NextResponse.json(
                { error: "Trip not found" },
                { status: 404 }
            );
        }

        const formData = await request.formData();
        const file = formData.get("file") as File;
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
            "video/mp4",
            "video/mov",
        ];
        if (!allowedTypes.includes(file.type)) {
            return NextResponse.json(
                {
                    error: "Invalid file type. Only images, PDFs, and videos are allowed.",
                },
                { status: 400 }
            );
        }

        // Validate file size (20MB limit for videos, 10MB for others)
        const maxSize = file.type.startsWith("video/")
            ? 20 * 1024 * 1024
            : 10 * 1024 * 1024;
        if (file.size > maxSize) {
            return NextResponse.json(
                {
                    error: `File size too large. Maximum size is ${
                        maxSize / (1024 * 1024)
                    }MB.`,
                },
                { status: 400 }
            );
        }

        // Convert file to buffer
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // Determine media type
        let mediaType = "PHOTO";
        if (file.type.startsWith("video/")) {
            mediaType = "VIDEO";
        } else if (file.type === "application/pdf") {
            mediaType = "DOCUMENT";
        }

        // Upload to Cloudinary
        const uploadResult = await new Promise((resolve, reject) => {
            const uploadStream = cloudinary.uploader.upload_stream(
                {
                    resource_type: mediaType === "VIDEO" ? "video" : "image",
                    folder: `travelplan/trips/${params.id}`,
                    public_id: `${user.id}_${Date.now()}`,
                    transformation:
                        mediaType === "PHOTO"
                            ? [{ quality: "auto" }, { fetch_format: "auto" }]
                            : undefined,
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
                tripId: params.id,
                type: mediaType,
                url: uploadData.secure_url,
                thumbnailUrl:
                    mediaType === "VIDEO"
                        ? uploadData.thumbnail_url
                        : uploadData.secure_url,
                filename: file.name,
                size: file.size,
                mimeType: file.type,
                description: description || null,
                isPublic,
            },
        });

        // Create activity log
        await prisma.activityLog.create({
            data: {
                userId: user.id,
                tripId: params.id,
                action: "CREATE",
                entity: "media",
                entityId: media.id,
                newValue: { filename: file.name, type: mediaType },
            },
        });

        return NextResponse.json({ media }, { status: 201 });
    } catch (error) {
        console.error("Trip media POST error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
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

        // Verify trip belongs to user
        const trip = await prisma.trip.findFirst({
            where: {
                id: params.id,
                userId: user.id,
            },
        });

        if (!trip) {
            return NextResponse.json(
                { error: "Trip not found" },
                { status: 404 }
            );
        }

        const body = await request.json();
        const { mediaId, description, isPublic } = body;

        if (!mediaId) {
            return NextResponse.json(
                { error: "Media ID is required" },
                { status: 400 }
            );
        }

        // Get media record
        const media = await prisma.media.findUnique({
            where: { id: mediaId },
        });

        if (!media || media.tripId !== params.id) {
            return NextResponse.json(
                { error: "Media not found" },
                { status: 404 }
            );
        }

        // Update media
        const updatedMedia = await prisma.media.update({
            where: { id: mediaId },
            data: {
                description:
                    description !== undefined ? description : media.description,
                isPublic: isPublic !== undefined ? isPublic : media.isPublic,
            },
        });

        // Create activity log
        await prisma.activityLog.create({
            data: {
                userId: user.id,
                tripId: params.id,
                action: "UPDATE",
                entity: "media",
                entityId: mediaId,
                oldValue: {
                    description: media.description,
                    isPublic: media.isPublic,
                },
                newValue: {
                    description: updatedMedia.description,
                    isPublic: updatedMedia.isPublic,
                },
            },
        });

        return NextResponse.json({ media: updatedMedia });
    } catch (error) {
        console.error("Trip media PUT error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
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

        // Verify trip belongs to user
        const trip = await prisma.trip.findFirst({
            where: {
                id: params.id,
                userId: user.id,
            },
        });

        if (!trip) {
            return NextResponse.json(
                { error: "Trip not found" },
                { status: 404 }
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

        // Get media record
        const media = await prisma.media.findUnique({
            where: { id: mediaId },
        });

        if (!media || media.tripId !== params.id) {
            return NextResponse.json(
                { error: "Media not found" },
                { status: 404 }
            );
        }

        // Delete from Cloudinary
        try {
            const publicId = media.url.split("/").pop()?.split(".")[0];
            if (publicId) {
                await cloudinary.uploader.destroy(publicId, {
                    resource_type: media.type === "VIDEO" ? "video" : "image",
                });
            }
        } catch (cloudinaryError) {
            console.error("Cloudinary delete error:", cloudinaryError);
            // Continue with database deletion even if Cloudinary fails
        }

        // Delete from database
        await prisma.media.delete({
            where: { id: mediaId },
        });

        // Create activity log
        await prisma.activityLog.create({
            data: {
                userId: user.id,
                tripId: params.id,
                action: "DELETE",
                entity: "media",
                entityId: mediaId,
                oldValue: { filename: media.filename, type: media.type },
            },
        });

        return NextResponse.json({ message: "Media deleted successfully" });
    } catch (error) {
        console.error("Trip media DELETE error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
