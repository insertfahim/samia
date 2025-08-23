// Simple test to create demo user and seed data
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function setupDemo() {
    console.log("🔧 Setting up demo data...");

    try {
        // Create demo user
        const demoUser = await prisma.user.upsert({
            where: { email: "demo@example.com" },
            update: {},
            create: {
                email: "demo@example.com",
                name: "Demo User",
                password: bcrypt.hashSync("demo123", 12),
                profile: {
                    create: {
                        travelInterests: JSON.stringify([
                            "culture",
                            "food",
                            "adventure",
                        ]),
                        travelStyle: "general",
                    },
                },
            },
        });

        console.log("✅ Demo user created:", demoUser.email);

        // Check destinations
        const destCount = await prisma.popularDestination.count();
        console.log(`📍 Popular destinations in DB: ${destCount}`);

        if (destCount === 0) {
            console.log("❌ No destinations found, running seed...");

            const destinations = [
                {
                    name: "Bangkok",
                    country: "Thailand",
                    description:
                        "A vibrant city with stunning temples, bustling markets, and delicious street food.",
                    imageUrl:
                        "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop",
                    rating: 4.4,
                    tags: JSON.stringify([
                        "culture",
                        "food",
                        "budget",
                        "temples",
                        "shopping",
                    ]),
                    visitCount: 1800,
                },
                {
                    name: "Amsterdam",
                    country: "Netherlands",
                    description:
                        "Charming canals, world-class museums, and a unique blend of history and modernity.",
                    imageUrl:
                        "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop",
                    rating: 4.4,
                    tags: JSON.stringify([
                        "culture",
                        "museums",
                        "canals",
                        "biking",
                        "art",
                    ]),
                    visitCount: 1700,
                },
                {
                    name: "Paris",
                    country: "France",
                    description:
                        "The City of Light offers iconic landmarks, world-class museums, and unparalleled cuisine.",
                    imageUrl:
                        "https://images.unsplash.com/photo-1549144511-f099e773c147?w=800&h=600&fit=crop",
                    rating: 4.8,
                    tags: JSON.stringify([
                        "culture",
                        "romance",
                        "food",
                        "art",
                        "architecture",
                    ]),
                    visitCount: 2500,
                },
            ];

            for (const dest of destinations) {
                await prisma.popularDestination.upsert({
                    where: { name: dest.name },
                    update: dest,
                    create: dest,
                });
            }

            console.log("✅ Destinations created");
        }

        console.log("🎉 Setup complete!");
    } catch (error) {
        console.error("❌ Setup failed:", error);
    } finally {
        await prisma.$disconnect();
    }
}

setupDemo();
