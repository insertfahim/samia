import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import fs from "fs";
import path from "path";

export async function POST() {
    try {
        console.log("🔄 Starting manual user sync...");

        // Read users from JSON file
        const usersFilePath = path.join(process.cwd(), "users.json");
        const usersData = fs.readFileSync(usersFilePath, "utf-8");
        const users = JSON.parse(usersData);

        console.log(`📄 Found ${users.length} users in JSON file`);

        const results = [];

        for (const user of users) {
            // Upsert user
            const dbUser = await prisma.user.upsert({
                where: { email: user.email },
                update: {
                    name: user.name,
                },
                create: {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    bio: user.isDemo
                        ? "I love exploring new destinations and sharing travel experiences!"
                        : null,
                    createdAt: new Date(user.createdAt),
                },
            });

            // Upsert profile
            const profile = await prisma.profile.upsert({
                where: { userId: user.id },
                update: {},
                create: {
                    userId: user.id,
                    travelInterests: user.isDemo
                        ? JSON.stringify(["Adventure", "Cultural", "Food"])
                        : null,
                    travelStyle: user.isDemo ? "Backpacker" : null,
                    languages: user.isDemo ? JSON.stringify(["English"]) : null,
                    profileVisibility: "public",
                },
            });

            results.push({
                email: user.email,
                id: user.id,
                synced: true,
            });

            console.log(`✅ Synced user: ${user.email}`);
        }

        // Verify final count
        const allUsers = await prisma.user.findMany();
        console.log(
            `🎉 Sync complete! Database now has ${allUsers.length} users`
        );

        return NextResponse.json({
            success: true,
            message: `Successfully synced ${results.length} users`,
            syncedUsers: results,
            totalUsersInDatabase: allUsers.length,
        });
    } catch (error) {
        console.error("❌ Sync error:", error);
        return NextResponse.json(
            {
                success: false,
                error: "Sync failed",
                message:
                    error instanceof Error ? error.message : "Unknown error",
            },
            { status: 500 }
        );
    }
}
