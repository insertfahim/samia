import { PrismaClient } from "@prisma/client";
import fs from "fs";
import path from "path";

const prisma = new PrismaClient();

// Read users from JSON file
function readUsersFromFile() {
    try {
        const usersFilePath = path.join(process.cwd(), "users.json");
        const data = fs.readFileSync(usersFilePath, "utf-8");
        return JSON.parse(data);
    } catch (error) {
        console.log("No users.json file found, using default demo user");
        return [];
    }
}

async function syncUsers() {
    console.log("🔄 Syncing users from JSON file to database...");
    const fileUsers = readUsersFromFile();

    // Sync users from file to database
    for (const fileUser of fileUsers) {
        await prisma.user.upsert({
            where: { email: fileUser.email },
            update: {
                name: fileUser.name,
            },
            create: {
                id: fileUser.id,
                email: fileUser.email,
                name: fileUser.name,
                bio: fileUser.isDemo
                    ? "I love exploring new destinations and sharing travel experiences!"
                    : null,
                createdAt: new Date(fileUser.createdAt),
            },
        });
        console.log(`✅ Synced user: ${fileUser.email}`);

        // Create default profile for each user if it doesn't exist
        await prisma.profile.upsert({
            where: { userId: fileUser.id },
            update: {},
            create: {
                userId: fileUser.id,
                travelInterests: fileUser.isDemo
                    ? JSON.stringify(["Adventure", "Cultural", "Food"])
                    : null,
                travelStyle: fileUser.isDemo ? "Backpacker" : null,
                languages: fileUser.isDemo ? JSON.stringify(["English"]) : null,
                profileVisibility: "public",
            },
        });
    }

    console.log(`✅ Successfully synced ${fileUsers.length} users to database`);
}

syncUsers()
    .then(async () => {
        await prisma.$disconnect();
        console.log("✅ User sync completed!");
    })
    .catch(async (e) => {
        console.error("❌ Error syncing users:", e);
        await prisma.$disconnect();
        process.exit(1);
    });
