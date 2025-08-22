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
        const userDestinations = user.trips.map((trip) => trip.destination);
        const userTravelStyle = user.profile?.travelStyle || "general";

        // Find potential tripmates
        const tripmates = await findPotentialTripmates(
            user.id,
            userInterests,
            userDestinations,
            userTravelStyle
        );

        return NextResponse.json({
            tripmates,
            userInterests,
            userDestinations,
            userTravelStyle,
        });
    } catch (error) {
        console.error("Tripmates GET error:", error);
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
        const { suggestedToId, message } = body;

        if (!suggestedToId) {
            return NextResponse.json(
                { error: "Suggested user ID is required" },
                { status: 400 }
            );
        }

        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
        });

        if (!user) {
            return NextResponse.json(
                { error: "User not found" },
                { status: 404 }
            );
        }

        // Check if suggestion already exists
        const existingSuggestion = await prisma.tripmateSuggestion.findUnique({
            where: {
                suggestedBy_suggestedTo: {
                    suggestedBy: user.id,
                    suggestedTo: suggestedToId,
                },
            },
        });

        if (existingSuggestion) {
            return NextResponse.json(
                { error: "Suggestion already exists" },
                { status: 400 }
            );
        }

        // Create tripmate suggestion
        const suggestion = await prisma.tripmateSuggestion.create({
            data: {
                suggestedBy: user.id,
                suggestedTo: suggestedToId,
                message: message || null,
                status: "PENDING",
            },
            include: {
                suggestor: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        image: true,
                    },
                },
                suggested: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        image: true,
                    },
                },
            },
        });

        return NextResponse.json({ suggestion }, { status: 201 });
    } catch (error) {
        console.error("Tripmates POST error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

async function findPotentialTripmates(
    userId: string,
    userInterests: string[],
    userDestinations: string[],
    userTravelStyle: string
): Promise<any[]> {
    // Find users with similar interests and travel history
    const potentialTripmates = await prisma.user.findMany({
        where: {
            id: { not: userId },
            profile: {
                profileVisibility: "public",
            },
        },
        include: {
            profile: true,
            trips: {
                where: { status: "COMPLETED" },
                select: { destination: true, title: true },
            },
        },
        take: 20,
    });

    // Calculate compatibility scores and filter results
    const scoredTripmates = potentialTripmates
        .map((tripmate) => {
            const tripmateInterests = tripmate.profile?.travelInterests
                ? JSON.parse(tripmate.profile.travelInterests)
                : [];
            const tripmateDestinations = tripmate.trips.map(
                (trip) => trip.destination
            );
            const tripmateTravelStyle =
                tripmate.profile?.travelStyle || "general";

            const compatibilityScore = calculateCompatibilityScore(
                userInterests,
                userDestinations,
                userTravelStyle,
                tripmateInterests,
                tripmateDestinations,
                tripmateTravelStyle
            );

            const commonInterests = userInterests.filter((interest) =>
                tripmateInterests.includes(interest)
            );
            const sharedDestinations = userDestinations.filter((destination) =>
                tripmateDestinations.includes(destination)
            );

            return {
                id: tripmate.id,
                name: tripmate.name,
                email: tripmate.email,
                image: tripmate.image,
                bio: tripmate.bio,
                travelInterests: tripmateInterests,
                travelStyle: tripmateTravelStyle,
                tripsCompleted: tripmate.trips.length,
                compatibilityScore,
                commonInterests,
                sharedDestinations,
                matchReason: generateMatchReason(
                    commonInterests,
                    sharedDestinations,
                    compatibilityScore
                ),
            };
        })
        .filter((tripmate) => tripmate.compatibilityScore > 0.3) // Only show good matches
        .sort((a, b) => b.compatibilityScore - a.compatibilityScore)
        .slice(0, 10); // Top 10 matches

    return scoredTripmates;
}

function calculateCompatibilityScore(
    userInterests: string[],
    userDestinations: string[],
    userTravelStyle: string,
    tripmateInterests: string[],
    tripmateDestinations: string[],
    tripmateTravelStyle: string
): number {
    let score = 0;

    // Interest compatibility (40% weight)
    const commonInterests = userInterests.filter((interest) =>
        tripmateInterests.includes(interest)
    );
    const interestScore =
        commonInterests.length / Math.max(userInterests.length, 1);
    score += interestScore * 0.4;

    // Destination compatibility (30% weight)
    const commonDestinations = userDestinations.filter((destination) =>
        tripmateDestinations.includes(destination)
    );
    const destinationScore =
        commonDestinations.length / Math.max(userDestinations.length, 1);
    score += destinationScore * 0.3;

    // Travel style compatibility (20% weight)
    const styleScore = userTravelStyle === tripmateTravelStyle ? 1 : 0.3;
    score += styleScore * 0.2;

    // Experience level compatibility (10% weight)
    const userExperience = userDestinations.length;
    const tripmateExperience = tripmateDestinations.length;
    const experienceDiff = Math.abs(userExperience - tripmateExperience);
    const experienceScore = Math.max(0, 1 - experienceDiff / 10);
    score += experienceScore * 0.1;

    return Math.min(1, score);
}

function generateMatchReason(
    commonInterests: string[],
    sharedDestinations: string[],
    compatibilityScore: number
): string {
    if (compatibilityScore > 0.8) {
        return "Excellent match! You share many interests and travel experiences.";
    }

    if (commonInterests.length > 0 && sharedDestinations.length > 0) {
        return `Great match! You both enjoy ${commonInterests.join(
            ", "
        )} and have visited ${sharedDestinations.join(", ")}.`;
    }

    if (commonInterests.length > 0) {
        return `Good match! You share interests in ${commonInterests.join(
            ", "
        )}.`;
    }

    if (sharedDestinations.length > 0) {
        return `Good match! You've both visited ${sharedDestinations.join(
            ", "
        )}.`;
    }

    return "Potential match based on travel style compatibility.";
}
