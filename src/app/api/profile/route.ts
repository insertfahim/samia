import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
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
            include: {
                profile: true,
                trips: {
                    where: { status: "COMPLETED" },
                    select: { id: true },
                },
            },
        });

        if (!user) {
            return NextResponse.json(
                { error: "User not found" },
                { status: 404 }
            );
        }

        return NextResponse.json({
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                image: user.image,
                bio: user.bio,
                createdAt: user.createdAt,
                profile: user.profile,
                tripsCompleted: user.trips.length,
            },
        });
    } catch (error) {
        console.error("Profile GET error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

export async function PUT(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.email) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const body = await request.json();
        const {
            name,
            bio,
            travelInterests,
            travelStyle,
            languages,
            profileVisibility,
        } = body;

        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
            include: { profile: true },
        });

        if (!user) {
            return NextResponse.json(
                { error: "User not found" },
                { status: 404 }
            );
        }

        // Update user basic info
        const updatedUser = await prisma.user.update({
            where: { id: user.id },
            data: {
                name: name || user.name,
                bio: bio || user.bio,
            },
        });

        // Update or create profile
        const updatedProfile = await prisma.profile.upsert({
            where: { userId: user.id },
            update: {
                travelInterests: travelInterests
                    ? JSON.stringify(travelInterests)
                    : user.profile?.travelInterests,
                travelStyle: travelStyle || user.profile?.travelStyle,
                languages: languages
                    ? JSON.stringify(languages)
                    : user.profile?.languages,
                profileVisibility:
                    profileVisibility ||
                    user.profile?.profileVisibility ||
                    "public",
            },
            create: {
                userId: user.id,
                travelInterests: travelInterests
                    ? JSON.stringify(travelInterests)
                    : null,
                travelStyle: travelStyle || null,
                languages: languages ? JSON.stringify(languages) : null,
                profileVisibility: profileVisibility || "public",
            },
        });

        return NextResponse.json({
            user: {
                id: updatedUser.id,
                name: updatedUser.name,
                email: updatedUser.email,
                image: updatedUser.image,
                bio: updatedUser.bio,
                profile: {
                    ...updatedProfile,
                    travelInterests: updatedProfile.travelInterests
                        ? JSON.parse(updatedProfile.travelInterests)
                        : null,
                    languages: updatedProfile.languages
                        ? JSON.parse(updatedProfile.languages)
                        : null,
                },
            },
        });
    } catch (error) {
        console.error("Profile PUT error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
