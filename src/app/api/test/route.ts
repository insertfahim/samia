import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
    try {
        console.log("🔍 Testing database connection...");

        // Test database connection
        const users = await prisma.user.findMany({
            include: {
                profile: true,
            },
        });

        console.log(`📊 Found ${users.length} users in database`);

        return NextResponse.json({
            success: true,
            usersCount: users.length,
            users: users.map((u) => ({
                id: u.id,
                email: u.email,
                name: u.name,
                hasProfile: !!u.profile,
            })),
        });
    } catch (error) {
        console.error("❌ Database test error:", error);
        return NextResponse.json(
            {
                success: false,
                error: "Database connection failed",
                message:
                    error instanceof Error ? error.message : "Unknown error",
            },
            { status: 500 }
        );
    }
}
