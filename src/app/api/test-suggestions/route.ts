import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Temporary test version without auth
export async function GET(request: NextRequest) {
    try {
        console.log("🔧 Testing suggestions API without auth...");

        // Mock user interests for testing
        const userInterests = ["culture", "food", "adventure"];
        const previousDestinations = [];
        const travelStyle = "general";

        // Generate personalized suggestions based on interests and history
        const suggestions = await generateTripSuggestions(
            userInterests,
            previousDestinations,
            travelStyle
        );

        console.log(`Generated ${suggestions.length} suggestions`);
        suggestions.forEach((s) => {
            console.log(
                `- ${s.destination}: ${s.imageUrl ? "HAS IMAGE" : "NO IMAGE"}`
            );
        });

        return NextResponse.json({
            suggestions,
            userInterests,
            previousDestinations,
            travelStyle,
            debug: true,
            timestamp: new Date().toISOString(),
        });
    } catch (error) {
        console.error("Test suggestions error:", error);
        return NextResponse.json(
            {
                error:
                    error instanceof Error
                        ? error.message
                        : "Internal server error",
                timestamp: new Date().toISOString(),
            },
            { status: 500 }
        );
    }
}

async function generateTripSuggestions(
    interests: string[],
    previousDestinations: string[],
    travelStyle: string
): Promise<any[]> {
    console.log("Generating suggestions with interests:", interests);

    // Get popular destinations that match user interests
    const popularDestinations = await prisma.popularDestination.findMany({
        orderBy: { visitCount: "desc" },
        take: 10,
    });

    console.log(`Found ${popularDestinations.length} popular destinations`);

    // Get travel tips for suggested destinations
    const destinationNames = popularDestinations.map((d) => d.name);
    const travelTips = await prisma.travelTip.findMany({
        where: {
            destination: {
                in: destinationNames,
            },
        },
        take: 20,
    });

    console.log(`Found ${travelTips.length} travel tips`);

    // Create personalized suggestions
    const suggestions = popularDestinations.map((destination) => {
        const destinationTips = travelTips.filter(
            (tip) => tip.destination === destination.name
        );

        return {
            id: destination.id,
            destination: destination.name,
            country: destination.country,
            description: destination.description,
            imageUrl: destination.imageUrl,
            rating: destination.rating,
            tags: destination.tags ? JSON.parse(destination.tags) : [],
            reason: generateSuggestionReason(
                interests,
                previousDestinations,
                destination
            ),
            tips: destinationTips.slice(0, 3), // Top 3 tips
            estimatedCost: generateEstimatedCost(
                travelStyle,
                destination.country
            ),
            bestTimeToVisit: generateBestTimeToVisit(destination.country),
        };
    });

    return suggestions;
}

function generateSuggestionReason(
    interests: string[],
    previousDestinations: string[],
    destination: any
): string {
    const tags = destination.tags ? JSON.parse(destination.tags) : [];
    const matchingInterests = interests.filter((interest) =>
        tags.some((tag: string) =>
            tag.toLowerCase().includes(interest.toLowerCase())
        )
    );

    if (matchingInterests.length > 0) {
        return `Based on your interest in ${matchingInterests.join(", ")}`;
    }

    if (destination.rating && destination.rating >= 4.5) {
        return "Highly rated destination with excellent reviews";
    }

    if (destination.visitCount > 1000) {
        return "Popular destination with many travelers";
    }

    return "Great destination for your travel style";
}

function generateEstimatedCost(travelStyle: string, country: string): string {
    const costRanges = {
        budget: { low: 50, high: 150 },
        luxury: { low: 300, high: 800 },
        backpacker: { low: 30, high: 100 },
        general: { low: 100, high: 300 },
    };

    const range =
        costRanges[travelStyle as keyof typeof costRanges] ||
        costRanges.general;
    return `$${range.low}-${range.high} per day`;
}

function generateBestTimeToVisit(country: string): string {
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
    };

    return seasons[country as keyof typeof seasons] || "Year-round destination";
}
