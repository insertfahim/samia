const { PrismaClient } = require("@prisma/client");
const fs = require("fs");

async function syncAllUsers() {
    const prisma = new PrismaClient();

    try {
        console.log("🔄 Starting user sync...");

        // Read users from JSON file
        const usersData = fs.readFileSync("./users.json", "utf-8");
        const users = JSON.parse(usersData);

        console.log(`📄 Found ${users.length} users in JSON file`);

        // Sync each user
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
            await prisma.profile.upsert({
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

            console.log(`✅ Synced user: ${user.email} (ID: ${user.id})`);
        }

        // Verify sync
        const allUsers = await prisma.user.findMany({
            include: { profile: true },
        });

        console.log(
            `🎉 Database sync complete! Total users: ${allUsers.length}`
        );
        console.log("Users in database:");
        allUsers.forEach((user) => {
            console.log(
                `- ${user.email} (${user.id}) - Profile: ${!!user.profile}`
            );
        });
    } catch (error) {
        console.error("❌ Sync failed:", error);
    } finally {
        await prisma.$disconnect();
    }
}

syncAllUsers();
