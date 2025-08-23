import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
    console.log("🌱 Starting database seeding...");

    // Clear existing data
    await prisma.popularDestination.deleteMany();
    await prisma.travelTip.deleteMany();
    await prisma.tripmateSuggestion.deleteMany();

    // Seed Popular Destinations
    console.log("📍 Seeding popular destinations...");
    const destinations = [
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
        {
            name: "Tokyo",
            country: "Japan",
            description:
                "A fascinating blend of ultramodern and traditional, offering unique cultural experiences.",
            imageUrl:
                "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800",
            rating: 4.7,
            tags: JSON.stringify([
                "culture",
                "technology",
                "food",
                "anime",
                "traditional",
            ]),
            visitCount: 2200,
        },
        {
            name: "New York",
            country: "United States",
            description:
                "The Big Apple offers world-famous attractions, diverse neighborhoods, and endless entertainment.",
            imageUrl:
                "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=800",
            rating: 4.6,
            tags: JSON.stringify([
                "culture",
                "shopping",
                "food",
                "entertainment",
                "business",
            ]),
            visitCount: 3000,
        },
        {
            name: "London",
            country: "United Kingdom",
            description:
                "Historic landmarks, world-class museums, and diverse cultural experiences await.",
            imageUrl:
                "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800",
            rating: 4.5,
            tags: JSON.stringify([
                "culture",
                "history",
                "museums",
                "shopping",
                "royal",
            ]),
            visitCount: 2800,
        },
        {
            name: "Rome",
            country: "Italy",
            description:
                "The Eternal City offers ancient ruins, stunning architecture, and incredible Italian cuisine.",
            imageUrl:
                "https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=800",
            rating: 4.7,
            tags: JSON.stringify([
                "culture",
                "history",
                "food",
                "architecture",
                "religion",
            ]),
            visitCount: 2400,
        },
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
            name: "Sydney",
            country: "Australia",
            description:
                "Beautiful beaches, iconic landmarks, and a laid-back lifestyle in the harbor city.",
            imageUrl:
                "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?w=800",
            rating: 4.6,
            tags: JSON.stringify([
                "beach",
                "nature",
                "outdoor",
                "food",
                "relaxation",
            ]),
            visitCount: 1600,
        },
        {
            name: "Barcelona",
            country: "Spain",
            description:
                "Gaudí's architectural masterpieces, beautiful beaches, and vibrant Catalan culture.",
            imageUrl:
                "https://images.unsplash.com/photo-1539037116277-4db20889f2d4?w=800",
            rating: 4.5,
            tags: JSON.stringify([
                "culture",
                "architecture",
                "beach",
                "food",
                "art",
            ]),
            visitCount: 2000,
        },
        {
            name: "Amsterdam",
            country: "Netherlands",
            description:
                "Charming canals, world-class museums, and a unique blend of history and modernity.",
            imageUrl:
                "https://images.unsplash.com/photo-1534351590666-13e3e96b5017?w=800&h=600&fit=crop",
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
            name: "Prague",
            country: "Czech Republic",
            description:
                "Medieval architecture, rich history, and affordable European charm.",
            imageUrl:
                "https://images.unsplash.com/photo-1519677100203-a0e668c92439?w=800",
            rating: 4.6,
            tags: JSON.stringify([
                "culture",
                "history",
                "architecture",
                "budget",
                "beer",
            ]),
            visitCount: 1400,
        },
    ];

    for (const destination of destinations) {
        await prisma.popularDestination.create({
            data: destination,
        });
    }

    // Seed Travel Tips
    console.log("💡 Seeding travel tips...");
    const travelTips = [
        {
            destination: "Paris",
            category: "culture",
            title: "Visit Museums on Free Days",
            content:
                "Many Paris museums offer free admission on the first Sunday of each month. Plan your visit accordingly to save money.",
            tags: JSON.stringify(["budget", "museums", "culture"]),
            isVerified: true,
        },
        {
            destination: "Paris",
            category: "food",
            title: "Try Local Bakeries",
            content:
                "Skip the touristy cafes and visit local boulangeries for authentic French pastries and bread.",
            tags: JSON.stringify(["food", "local", "authentic"]),
            isVerified: true,
        },
        {
            destination: "Tokyo",
            category: "transportation",
            title: "Get a JR Pass",
            content:
                "If you're planning to travel between cities, the Japan Rail Pass can save you significant money on train travel.",
            tags: JSON.stringify(["transportation", "budget", "trains"]),
            isVerified: true,
        },
        {
            destination: "Tokyo",
            category: "culture",
            title: "Respect Local Customs",
            content:
                "Remember to bow when greeting people, remove shoes when entering traditional places, and be quiet on public transport.",
            tags: JSON.stringify(["culture", "etiquette", "respect"]),
            isVerified: true,
        },
        {
            destination: "New York",
            category: "transportation",
            title: "Use the Subway",
            content:
                "The NYC subway is the most efficient and cost-effective way to get around the city. Get a MetroCard for multiple rides.",
            tags: JSON.stringify(["transportation", "budget", "efficient"]),
            isVerified: true,
        },
        {
            destination: "New York",
            category: "food",
            title: "Try Street Food",
            content:
                "New York's street food scene is incredible. Don't miss hot dogs, pretzels, and food trucks for authentic NYC flavors.",
            tags: JSON.stringify(["food", "street food", "local"]),
            isVerified: true,
        },
        {
            destination: "London",
            category: "transportation",
            title: "Get an Oyster Card",
            content:
                "An Oyster card is essential for using London's public transport. It's cheaper than buying individual tickets.",
            tags: JSON.stringify(["transportation", "budget", "convenient"]),
            isVerified: true,
        },
        {
            destination: "London",
            category: "culture",
            title: "Visit Free Museums",
            content:
                "Many of London's best museums, including the British Museum and National Gallery, offer free admission.",
            tags: JSON.stringify(["culture", "museums", "budget"]),
            isVerified: true,
        },
        {
            destination: "Rome",
            category: "culture",
            title: "Book Vatican Tickets in Advance",
            content:
                "The Vatican Museums have long lines. Book tickets online in advance to skip the queue and save time.",
            tags: JSON.stringify(["culture", "planning", "time-saving"]),
            isVerified: true,
        },
        {
            destination: "Rome",
            category: "food",
            title: "Avoid Tourist Trap Restaurants",
            content:
                "Stay away from restaurants with menus in multiple languages and pictures. Look for places filled with locals.",
            tags: JSON.stringify(["food", "authentic", "local"]),
            isVerified: true,
        },
        {
            destination: "Bangkok",
            category: "food",
            title: "Try Street Food Safely",
            content:
                "Bangkok's street food is amazing, but choose vendors with high turnover and clean preparation areas.",
            tags: JSON.stringify(["food", "street food", "safety"]),
            isVerified: true,
        },
        {
            destination: "Bangkok",
            category: "culture",
            title: "Dress Respectfully at Temples",
            content:
                "Cover your shoulders and knees when visiting temples. Many temples provide sarongs for rent if needed.",
            tags: JSON.stringify(["culture", "etiquette", "temples"]),
            isVerified: true,
        },
        {
            destination: "Sydney",
            category: "nature",
            title: "Visit Bondi Beach Early",
            content:
                "Bondi Beach gets crowded. Visit early morning for the best experience and to avoid crowds.",
            tags: JSON.stringify(["nature", "beach", "timing"]),
            isVerified: true,
        },
        {
            destination: "Sydney",
            category: "transportation",
            title: "Use Opal Card",
            content:
                "The Opal card is Sydney's public transport card. It works on trains, buses, and ferries throughout the city.",
            tags: JSON.stringify(["transportation", "convenient", "budget"]),
            isVerified: true,
        },
        {
            destination: "Barcelona",
            category: "culture",
            title: "Book Sagrada Familia in Advance",
            content:
                "The Sagrada Familia is extremely popular. Book tickets online at least a few days in advance.",
            tags: JSON.stringify(["culture", "architecture", "planning"]),
            isVerified: true,
        },
        {
            destination: "Barcelona",
            category: "food",
            title: "Try Tapas Culture",
            content:
                "Experience Barcelona's tapas culture by ordering small plates to share. It's a great way to try many dishes.",
            tags: JSON.stringify(["food", "culture", "sharing"]),
            isVerified: true,
        },
        {
            destination: "Amsterdam",
            category: "transportation",
            title: "Rent a Bike",
            content:
                "Amsterdam is a bike-friendly city. Renting a bike is the best way to explore and experience the city like a local.",
            tags: JSON.stringify([
                "transportation",
                "local experience",
                "eco-friendly",
            ]),
            isVerified: true,
        },
        {
            destination: "Amsterdam",
            category: "culture",
            title: "Visit Museums Early",
            content:
                "Popular museums like the Van Gogh Museum get very crowded. Visit early morning or late afternoon for fewer crowds.",
            tags: JSON.stringify(["culture", "museums", "timing"]),
            isVerified: true,
        },
        {
            destination: "Prague",
            category: "culture",
            title: "Visit Charles Bridge at Sunrise",
            content:
                "Charles Bridge is magical at sunrise with fewer crowds. It's the perfect time for photos and peaceful exploration.",
            tags: JSON.stringify(["culture", "photography", "timing"]),
            isVerified: true,
        },
        {
            destination: "Prague",
            category: "food",
            title: "Try Traditional Czech Food",
            content:
                "Don't miss traditional Czech dishes like goulash, schnitzel, and trdelník (sweet pastry).",
            tags: JSON.stringify(["food", "traditional", "local"]),
            isVerified: true,
        },
    ];

    for (const tip of travelTips) {
        await prisma.travelTip.create({
            data: tip,
        });
    }

    console.log("✅ Database seeding completed successfully!");
    console.log(`📍 Created ${destinations.length} popular destinations`);
    console.log(`💡 Created ${travelTips.length} travel tips`);
}

main()
    .catch((e) => {
        console.error("❌ Error during seeding:", e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
