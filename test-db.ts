import { PrismaClient } from "@prisma/client";
import fs from "fs";

const prisma = new PrismaClient();

async function testAndFixDatabase() {
    console.log("🔍 Checking database connection...");

    try {
        // Test database connection
        await prisma.$connect();
        console.log("✅ Database connection successful");

        // Read users from JSON file
        const usersData = fs.readFileSync("./users.json", "utf-8");
        const fileUsers = JSON.parse(usersData);
        console.log(`📄 Found ${fileUsers.length} users in JSON file`);

        // Check current users in database
        const dbUsers = await prisma.user.findMany();
        console.log(`🗄️ Found ${dbUsers.length} users in database`);

        // Sync missing users
        for (const fileUser of fileUsers) {
            const existingUser = await prisma.user.findUnique({
                where: { email: fileUser.email },
            });

            if (!existingUser) {
                console.log(`➕ Creating user: ${fileUser.email}`);
                await prisma.user.create({
                    data: {
                        id: fileUser.id,
                        email: fileUser.email,
                        name: fileUser.name,
                        bio: fileUser.isDemo
                            ? "I love exploring new destinations and sharing travel experiences!"
                            : null,
                        createdAt: new Date(fileUser.createdAt),
                    },
                });

                // Create profile
                await prisma.profile.create({
                    data: {
                        userId: fileUser.id,
                        travelInterests: fileUser.isDemo
                            ? JSON.stringify(["Adventure", "Cultural", "Food"])
                            : null,
                        travelStyle: fileUser.isDemo ? "Backpacker" : null,
                        languages: fileUser.isDemo
                            ? JSON.stringify(["English"])
                            : null,
                        profileVisibility: "public",
                    },
                });
                console.log(`✅ Created user and profile: ${fileUser.email}`);
            } else {
                console.log(`ℹ️ User already exists: ${fileUser.email}`);
            }
        }

        // Final count
        const finalDbUsers = await prisma.user.findMany();
        console.log(`🎉 Final database user count: ${finalDbUsers.length}`);

        // Test API data structure
        const testUser = await prisma.user.findFirst({
            include: {
                profile: true,
                trips: {
                    where: { status: "COMPLETED" },
                    select: { id: true },
                },
            },
        });

        if (testUser) {
            console.log("📊 Test user data structure:");
            console.log("- User ID:", testUser.id);
            console.log("- User Email:", testUser.email);
            console.log("- Has Profile:", !!testUser.profile);
            console.log("- Completed Trips:", testUser.trips.length);
        }
    } catch (error) {
        console.error("❌ Error:", error);
    } finally {
        await prisma.$disconnect();
    }
}

testAndFixDatabase();
