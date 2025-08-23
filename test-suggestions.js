// Test script to check suggestions API
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function testSuggestions() {
    try {
        console.log("🔍 Checking popular destinations in database...");

        const destinations = await prisma.popularDestination.findMany({
            where: {
                name: {
                    in: ["Bangkok", "Amsterdam", "Paris"],
                },
            },
            select: {
                id: true,
                name: true,
                country: true,
                imageUrl: true,
                rating: true,
                tags: true,
                visitCount: true,
            },
        });

        console.log("\n📊 Found destinations:");
        destinations.forEach((dest) => {
            console.log(`\n🏙️  ${dest.name}, ${dest.country}`);
            console.log(`   📷 Image URL: ${dest.imageUrl || "NO IMAGE URL"}`);
            console.log(`   ⭐ Rating: ${dest.rating}`);
            console.log(`   👥 Visit Count: ${dest.visitCount}`);
            console.log(`   🏷️  Tags: ${dest.tags}`);
        });

        console.log(`\n✅ Total destinations found: ${destinations.length}`);

        if (destinations.length === 0) {
            console.log(
                "\n❌ No destinations found! The database might not be seeded."
            );
        }
    } catch (error) {
        console.error("❌ Error:", error);
    } finally {
        await prisma.$disconnect();
    }
}

testSuggestions();
