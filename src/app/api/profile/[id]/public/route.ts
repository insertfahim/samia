import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const userId = params.id;

        // Find user with public profile
        const user = await prisma.user.findUnique({
            where: { 
                id: userId,
                profile: {
                    profileVisibility: "PUBLIC"
                }
            },
            include: {
                profile: true,
                trips: {
                    where: { isPublic: true },
                    select: {
                        id: true,
                        title: true,
                        destination: true,
                        status: true,
                        startDate: true,
                        endDate: true,
                        isPublic: true,
                    },
                    orderBy: { startDate: "desc" }
                },
                _count: {
                    select: { trips: true }
                }
            }
        });

        if (!user) {
            return NextResponse.json(
                { error: "Profile not found or not public" },
                { status: 404 }
            );
        }

        // Return public profile data
        return NextResponse.json({
            id: user.id,
            name: user.name,
            email: user.email,
            image: user.image,
            profile: user.profile,
            trips: user.trips,
            _count: user._count
        });

    } catch (error) {
        console.error("Public profile GET error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
