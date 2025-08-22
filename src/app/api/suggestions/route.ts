import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.email) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
            include: {
                profile: true,
                trips: {
                    where: { status: "COMPLETED" },
                    select: { destination: true, title: true },
                },
            },
        });

        if (!user) {
            return NextResponse.json(
                { error: "User not found" },
                { status: 404 }
            );
        }

        // Get user's travel interests and previous destinations
        const userInterests = user.profile?.travelInterests
            ? JSON.parse(user.profile.travelInterests)
            : [];
        const previousDestinations = user.trips.map((trip) => trip.destination);
        const travelStyle = user.profile?.travelStyle || "general";

        // Generate personalized suggestions based on interests and history
        const suggestions = await generateTripSuggestions(
            userInterests,
            previousDestinations,
            travelStyle
        );

        return NextResponse.json({
            suggestions,
            userInterests,
            previousDestinations,
            travelStyle,
        });
    } catch (error) {
        console.error("Suggestions GET error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

async function generateTripSuggestions(
    interests: string[],
    previousDestinations: string[],
    travelStyle: string
): Promise<any[]> {
    // Get popular destinations that match user interests
    const popularDestinations = await prisma.popularDestination.findMany({
        where: {
            OR: [
                {
                    tags: {
                        contains: interests.join("|"),
                    },
                },
                {
                    tags: {
                        contains: travelStyle,
                    },
                },
            ],
        },
        orderBy: { visitCount: "desc" },
        take: 10,
    });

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
