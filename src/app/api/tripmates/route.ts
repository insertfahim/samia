import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { sampleTripmates, userProfile } from "@/data/sample-tripmates";

export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.email) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        // Return sample data for demonstration
        return NextResponse.json({
            tripmates: sampleTripmates,
            userInterests: userProfile.travelInterests,
            userDestinations: userProfile.visitedDestinations,
            userTravelStyle: userProfile.travelStyle,
            userProfile: userProfile,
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

        // Simulate creating a tripmate suggestion
        const suggestion = {
            id: `suggestion-${Date.now()}`,
            suggestedBy: userProfile.id,
            suggestedTo: suggestedToId,
            message: message || null,
            status: "PENDING",
            createdAt: new Date().toISOString(),
            suggestor: {
                id: userProfile.id,
                name: userProfile.name,
                email: userProfile.email,
                image: userProfile.image,
            },
            suggested: sampleTripmates.find((t) => t.id === suggestedToId) || {
                id: suggestedToId,
                name: "Unknown User",
                email: "unknown@example.com",
                image: null,
            },
        };

        return NextResponse.json({ suggestion }, { status: 201 });
    } catch (error) {
        console.error("Tripmates POST error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
