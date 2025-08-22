import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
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
        });

        if (!user) {
            return NextResponse.json(
                { error: "User not found" },
                { status: 404 }
            );
        }

        // Verify trip belongs to user
        const trip = await prisma.trip.findFirst({
            where: {
                id: params.id,
                userId: user.id,
            },
        });

        if (!trip) {
            return NextResponse.json(
                { error: "Trip not found" },
                { status: 404 }
            );
        }

        // Get trip-specific suggestions
        const suggestions = await generateTripSpecificSuggestions(trip);

        return NextResponse.json({
            suggestions,
            tripDestination: trip.destination,
            tripDates: {
                startDate: trip.startDate,
                endDate: trip.endDate,
            },
        });
    } catch (error) {
        console.error("Trip suggestions GET error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

async function generateTripSpecificSuggestions(trip: any): Promise<any[]> {
    const suggestions = [];

    // 1. Get travel tips for the destination
    const travelTips = await prisma.travelTip.findMany({
        where: {
            destination: {
                contains: trip.destination,
                mode: "insensitive",
            },
        },
        orderBy: [{ isVerified: "desc" }, { createdAt: "desc" }],
        take: 10,
    });

    if (travelTips.length > 0) {
        suggestions.push({
            type: "travel_tips",
            title: "Travel Tips for " + trip.destination,
            description:
                "Essential advice and local insights for your destination",
            items: travelTips.map((tip) => ({
                id: tip.id,
                title: tip.title,
                content: tip.content,
                category: tip.category,
                isVerified: tip.isVerified,
            })),
        });
    }

    // 2. Get popular destinations in the same region/country
    const popularDestinations = await prisma.popularDestination.findMany({
        where: {
            OR: [
                {
                    country: {
                        contains: trip.destination,
                        mode: "insensitive",
                    },
                },
                {
                    name: {
                        contains: trip.destination,
                        mode: "insensitive",
                    },
                },
            ],
        },
        orderBy: { visitCount: "desc" },
        take: 5,
    });

    if (popularDestinations.length > 0) {
        suggestions.push({
            type: "nearby_destinations",
            title: "Nearby Destinations",
            description: "Other popular places to visit in the area",
            items: popularDestinations.map((dest) => ({
                id: dest.id,
                name: dest.name,
                country: dest.country,
                description: dest.description,
                imageUrl: dest.imageUrl,
                rating: dest.rating,
            })),
        });
    }

    // 3. Get packing suggestions based on destination and dates
    const packingSuggestions = generatePackingSuggestions(trip);
    if (packingSuggestions.length > 0) {
        suggestions.push({
            type: "packing_suggestions",
            title: "Packing Suggestions",
            description: "Recommended items for your trip",
            items: packingSuggestions,
        });
    }

    // 4. Get budget suggestions based on destination
    const budgetSuggestions = generateBudgetSuggestions(trip);
    if (budgetSuggestions.length > 0) {
        suggestions.push({
            type: "budget_suggestions",
            title: "Budget Planning",
            description: "Cost estimates and budget tips for your destination",
            items: budgetSuggestions,
        });
    }

    // 5. Get activity suggestions based on destination
    const activitySuggestions = generateActivitySuggestions(trip);
    if (activitySuggestions.length > 0) {
        suggestions.push({
            type: "activity_suggestions",
            title: "Recommended Activities",
            description: "Things to do and see in " + trip.destination,
            items: activitySuggestions,
        });
    }

    return suggestions;
}

function generatePackingSuggestions(trip: any): any[] {
    const suggestions = [];
    const destination = trip.destination.toLowerCase();
    const startDate = new Date(trip.startDate);
    const endDate = new Date(trip.endDate);
    const duration = Math.ceil(
        (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
    );
    const month = startDate.getMonth(); // 0-11

    // Weather-based suggestions
    if (
        destination.includes("tropical") ||
        destination.includes("beach") ||
        destination.includes("hawaii") ||
        destination.includes("bali") ||
        destination.includes("thailand") ||
        destination.includes("mexico")
    ) {
        suggestions.push(
            { item: "Swimsuit", category: "clothes", isEssential: true },
            {
                item: "Sunscreen (SPF 30+)",
                category: "toiletries",
                isEssential: true,
            },
            {
                item: "Beach towel",
                category: "accessories",
                isEssential: false,
            },
            { item: "Sunglasses", category: "accessories", isEssential: true },
            { item: "Light clothing", category: "clothes", isEssential: true }
        );
    }

    if (
        destination.includes("mountain") ||
        destination.includes("ski") ||
        destination.includes("switzerland") ||
        destination.includes("canada") ||
        destination.includes("alaska")
    ) {
        suggestions.push(
            { item: "Warm jacket", category: "clothes", isEssential: true },
            {
                item: "Thermal underwear",
                category: "clothes",
                isEssential: true,
            },
            { item: "Hiking boots", category: "shoes", isEssential: true },
            {
                item: "Gloves and hat",
                category: "accessories",
                isEssential: true,
            },
            { item: "Water bottle", category: "accessories", isEssential: true }
        );
    }

    // Season-based suggestions
    if (month >= 11 || month <= 2) {
        // Winter
        suggestions.push(
            { item: "Warm layers", category: "clothes", isEssential: true },
            { item: "Winter coat", category: "clothes", isEssential: true }
        );
    } else if (month >= 3 && month <= 5) {
        // Spring
        suggestions.push(
            { item: "Light jacket", category: "clothes", isEssential: true },
            { item: "Umbrella", category: "accessories", isEssential: false }
        );
    } else if (month >= 6 && month <= 8) {
        // Summer
        suggestions.push(
            { item: "Light clothing", category: "clothes", isEssential: true },
            { item: "Sunscreen", category: "toiletries", isEssential: true }
        );
    } else {
        // Fall
        suggestions.push(
            {
                item: "Medium-weight clothing",
                category: "clothes",
                isEssential: true,
            },
            { item: "Light jacket", category: "clothes", isEssential: true }
        );
    }

    // Duration-based suggestions
    if (duration > 7) {
        suggestions.push(
            {
                item: "Laundry supplies",
                category: "toiletries",
                isEssential: false,
            },
            { item: "Extra clothing", category: "clothes", isEssential: true }
        );
    }

    // Universal essentials
    suggestions.push(
        { item: "Passport/ID", category: "documents", isEssential: true },
        { item: "Phone charger", category: "electronics", isEssential: true },
        { item: "Travel adapter", category: "electronics", isEssential: false },
        { item: "First aid kit", category: "health", isEssential: true },
        { item: "Medications", category: "health", isEssential: true }
    );

    return suggestions;
}

function generateBudgetSuggestions(trip: any): any[] {
    const suggestions = [];
    const destination = trip.destination.toLowerCase();
    const duration = Math.ceil(
        (new Date(trip.endDate).getTime() -
            new Date(trip.startDate).getTime()) /
            (1000 * 60 * 60 * 24)
    );

    // Destination-based cost estimates
    let dailyBudget = 100; // Default
    if (
        destination.includes("japan") ||
        destination.includes("switzerland") ||
        destination.includes("norway")
    ) {
        dailyBudget = 200;
    } else if (
        destination.includes("thailand") ||
        destination.includes("vietnam") ||
        destination.includes("india")
    ) {
        dailyBudget = 50;
    } else if (
        destination.includes("france") ||
        destination.includes("italy") ||
        destination.includes("uk")
    ) {
        dailyBudget = 150;
    }

    const totalBudget = dailyBudget * duration;

    suggestions.push(
        {
            category: "Accommodation",
            estimatedCost: Math.round(totalBudget * 0.4),
            percentage: 40,
            tips: [
                "Book in advance for better rates",
                "Consider alternative accommodations like hostels or vacation rentals",
            ],
        },
        {
            category: "Food",
            estimatedCost: Math.round(totalBudget * 0.3),
            percentage: 30,
            tips: [
                "Try local street food for authentic and affordable meals",
                "Look for restaurants away from tourist areas",
            ],
        },
        {
            category: "Transportation",
            estimatedCost: Math.round(totalBudget * 0.2),
            percentage: 20,
            tips: [
                "Use public transportation when possible",
                "Consider walking tours for city exploration",
            ],
        },
        {
            category: "Activities",
            estimatedCost: Math.round(totalBudget * 0.1),
            percentage: 10,
            tips: [
                "Research free activities and attractions",
                "Book tours in advance for better prices",
            ],
        }
    );

    return suggestions;
}

function generateActivitySuggestions(trip: any): any[] {
    const suggestions = [];
    const destination = trip.destination.toLowerCase();

    // Destination-specific activities
    if (destination.includes("paris")) {
        suggestions.push(
            {
                activity: "Visit the Eiffel Tower",
                category: "landmarks",
                estimatedCost: 30,
            },
            {
                activity: "Explore the Louvre Museum",
                category: "culture",
                estimatedCost: 20,
            },
            {
                activity: "Walk along the Champs-Élysées",
                category: "sightseeing",
                estimatedCost: 0,
            },
            {
                activity: "Take a Seine River cruise",
                category: "tours",
                estimatedCost: 25,
            }
        );
    } else if (destination.includes("tokyo")) {
        suggestions.push(
            {
                activity: "Visit Senso-ji Temple",
                category: "culture",
                estimatedCost: 0,
            },
            {
                activity: "Explore Shibuya Crossing",
                category: "sightseeing",
                estimatedCost: 0,
            },
            {
                activity: "Try authentic sushi",
                category: "food",
                estimatedCost: 50,
            },
            {
                activity: "Visit Tokyo Skytree",
                category: "landmarks",
                estimatedCost: 25,
            }
        );
    } else if (destination.includes("new york")) {
        suggestions.push(
            {
                activity: "Visit Times Square",
                category: "sightseeing",
                estimatedCost: 0,
            },
            {
                activity: "Explore Central Park",
                category: "nature",
                estimatedCost: 0,
            },
            {
                activity: "Visit the Statue of Liberty",
                category: "landmarks",
                estimatedCost: 25,
            },
            {
                activity: "See a Broadway show",
                category: "entertainment",
                estimatedCost: 100,
            }
        );
    } else {
        // Generic suggestions
        suggestions.push(
            {
                activity: "Take a walking tour",
                category: "tours",
                estimatedCost: 20,
            },
            {
                activity: "Visit local museums",
                category: "culture",
                estimatedCost: 15,
            },
            {
                activity: "Try local cuisine",
                category: "food",
                estimatedCost: 30,
            },
            {
                activity: "Explore the city center",
                category: "sightseeing",
                estimatedCost: 0,
            },
            {
                activity: "Visit historical sites",
                category: "culture",
                estimatedCost: 10,
            }
        );
    }

    return suggestions;
}
