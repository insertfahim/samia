import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
    try {
        console.log("🔧 Testing database connection...");

        // Simple test query
        const destCount = await prisma.popularDestination.count();
        const destinations = await prisma.popularDestination.findMany({
            where: {
                name: {
                    in: ["Bangkok", "Amsterdam", "Paris"],
                },
            },
            select: {
                name: true,
                country: true,
                imageUrl: true,
                rating: true,
            },
        });

        console.log(`Found ${destinations.length} destinations`);
        destinations.forEach((d) => {
            console.log(
                `- ${d.name}: ${d.imageUrl ? "HAS IMAGE" : "NO IMAGE"}`
            );
        });

        return NextResponse.json({
            success: true,
            totalDestinations: destCount,
            targetDestinations: destinations,
            timestamp: new Date().toISOString(),
        });
    } catch (error) {
        console.error("Database test error:", error);
        return NextResponse.json(
            {
                success: false,
                error: error instanceof Error ? error.message : "Unknown error",
                timestamp: new Date().toISOString(),
            },
            { status: 500 }
        );
    }
}
