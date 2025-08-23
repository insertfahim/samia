import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function checkData() {
    console.log("🔍 Checking database data...\n");

    try {
        // Check popular destinations
        const destinations = await prisma.popularDestination.findMany({
            where: {
                name: {
                    in: ["Bangkok", "Amsterdam", "Paris"],
                },
            },
        });

        console.log("📊 Popular Destinations:");
        destinations.forEach((dest) => {
            console.log(`  ${dest.name}: ${dest.imageUrl}`);
        });

        console.log(`\nTotal destinations: ${destinations.length}`);

        // Check if any users exist
        const userCount = await prisma.user.count();
        console.log(`\nUsers in database: ${userCount}`);
    } catch (error) {
        console.error("Error:", error);
    } finally {
        await prisma.$disconnect();
    }
}

checkData();
