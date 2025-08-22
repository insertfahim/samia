import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const country = searchParams.get("country");
        const category = searchParams.get("category");
        const limit = parseInt(searchParams.get("limit") || "20");
        const offset = parseInt(searchParams.get("offset") || "0");

        // Build where clause for filtering
        const whereClause: any = {};

        if (country) {
            whereClause.country = {
                contains: country,
                mode: "insensitive",
            };
        }

        if (category) {
            whereClause.tags = {
                contains: category,
                mode: "insensitive",
            };
        }

        // Get popular destinations with optional filtering
        const destinations = await prisma.popularDestination.findMany({
            where: whereClause,
            orderBy: [{ visitCount: "desc" }, { rating: "desc" }],
            take: limit,
            skip: offset,
        });

        // Get travel tips for these destinations
        const destinationNames = destinations.map((d) => d.name);
        const travelTips = await prisma.travelTip.findMany({
            where: {
                destination: {
                    in: destinationNames,
                },
            },
            take: 50,
        });

        // Enhance destinations with tips and additional info
        const enhancedDestinations = destinations.map((destination) => {
            const destinationTips = travelTips.filter(
                (tip) => tip.destination === destination.name
            );

            return {
                ...destination,
                tags: destination.tags ? JSON.parse(destination.tags) : [],
                tips: destinationTips.slice(0, 3), // Top 3 tips
                bestTimeToVisit: getBestTimeToVisit(destination.country),
                estimatedCost: getEstimatedCost(destination.country),
                highlights: getDestinationHighlights(
                    destination.name,
                    destination.country
                ),
            };
        });

        // Get statistics
        const totalCount = await prisma.popularDestination.count({
            where: whereClause,
        });

        const topCountries = await prisma.popularDestination.groupBy({
            by: ["country"],
            _count: {
                country: true,
            },
            orderBy: {
                _count: {
                    country: "desc",
                },
            },
            take: 10,
        });

        return NextResponse.json({
            destinations: enhancedDestinations,
            pagination: {
                total: totalCount,
                limit,
                offset,
                hasMore: offset + limit < totalCount,
            },
            statistics: {
                totalDestinations: totalCount,
                topCountries: topCountries.map((country) => ({
                    country: country.country,
                    count: country._count.country,
                })),
            },
        });
    } catch (error) {
        console.error("Destinations GET error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.email) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const body = await request.json();
        const { name, country, description, imageUrl, rating, tags } = body;

        if (!name || !country) {
            return NextResponse.json(
                { error: "Name and country are required" },
                { status: 400 }
            );
        }

        // Check if destination already exists
        const existingDestination = await prisma.popularDestination.findUnique({
            where: { name },
        });

        if (existingDestination) {
            return NextResponse.json(
                { error: "Destination already exists" },
                { status: 400 }
            );
        }

        // Create new destination
        const destination = await prisma.popularDestination.create({
            data: {
                name,
                country,
                description: description || null,
                imageUrl: imageUrl || null,
                rating: rating ? parseFloat(rating) : null,
                tags: tags ? JSON.stringify(tags) : null,
                visitCount: 0,
            },
        });

        return NextResponse.json({ destination }, { status: 201 });
    } catch (error) {
        console.error("Destinations POST error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

function getBestTimeToVisit(country: string): string {
    const seasons = {
        "United States": "Spring (March-May) or Fall (September-November)",
        Japan: "Spring (March-May) for cherry blossoms or Fall (October-November)",
        Italy: "Spring (April-June) or Fall (September-October)",
        France: "Spring (April-June) or Fall (September-October)",
        Thailand: "November to March (dry season)",
        Australia: "March to May or September to November",
        Canada: "June to August (summer) or September to October (fall)",
        "United Kingdom": "May to September",
        Germany: "May to September",
        Spain: "March to May or September to November",
        Mexico: "November to April (dry season)",
        Brazil: "March to May or September to November",
        India: "October to March (dry season)",
        China: "March to May or September to November",
        "South Korea": "March to May or September to November",
    };

    return seasons[country as keyof typeof seasons] || "Year-round destination";
}

function getEstimatedCost(country: string): string {
    const costRanges = {
        "United States": "$150-300 per day",
        Japan: "$100-250 per day",
        Italy: "$120-280 per day",
        France: "$130-300 per day",
        Thailand: "$30-80 per day",
        Australia: "$120-250 per day",
        Canada: "$100-200 per day",
        "United Kingdom": "$120-250 per day",
        Germany: "$100-200 per day",
        Spain: "$80-180 per day",
        Mexico: "$50-120 per day",
        Brazil: "$60-150 per day",
        India: "$25-60 per day",
        China: "$60-150 per day",
        "South Korea": "$80-180 per day",
    };

    return costRanges[country as keyof typeof costRanges] || "$80-200 per day";
}

function getDestinationHighlights(
    destination: string,
    country: string
): string[] {
    const highlights: { [key: string]: string[] } = {
        Paris: [
            "Eiffel Tower",
            "Louvre Museum",
            "Notre-Dame Cathedral",
            "Champs-Élysées",
        ],
        Tokyo: [
            "Shibuya Crossing",
            "Senso-ji Temple",
            "Tokyo Skytree",
            "Tsukiji Market",
        ],
        "New York": [
            "Times Square",
            "Central Park",
            "Statue of Liberty",
            "Broadway",
        ],
        London: [
            "Big Ben",
            "Buckingham Palace",
            "Tower Bridge",
            "British Museum",
        ],
        Rome: ["Colosseum", "Vatican City", "Trevi Fountain", "Pantheon"],
        Bangkok: [
            "Grand Palace",
            "Wat Phra Kaew",
            "Chatuchak Market",
            "Khao San Road",
        ],
        Sydney: [
            "Sydney Opera House",
            "Bondi Beach",
            "Harbour Bridge",
            "Royal Botanic Garden",
        ],
        Barcelona: [
            "Sagrada Familia",
            "Park Güell",
            "La Rambla",
            "Gothic Quarter",
        ],
        Amsterdam: [
            "Anne Frank House",
            "Van Gogh Museum",
            "Canal Cruises",
            "Rijksmuseum",
        ],
        Prague: [
            "Charles Bridge",
            "Prague Castle",
            "Old Town Square",
            "Astronomical Clock",
        ],
    };

    return (
        highlights[destination] || [
            "Local cuisine",
            "Historical sites",
            "Cultural experiences",
            "Natural attractions",
        ]
    );
}
