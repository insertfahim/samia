import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { randomBytes } from "crypto";

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const { searchParams } = new URL(request.url);
        const shareToken = searchParams.get("token");

        if (!shareToken) {
            return NextResponse.json(
                { error: "Share token is required" },
                { status: 400 }
            );
        }

        // Find trip by share token
        const trip = await prisma.trip.findUnique({
            where: { shareToken },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        image: true,
                    },
                },
                expenses: {
                    select: {
                        category: true,
                        amount: true,
                        currency: true,
                    },
                },
                packingItems: {
                    select: {
                        item: true,
                        category: true,
                        isPacked: true,
                    },
                },
                hotelBookings: {
                    select: {
                        hotelName: true,
                        address: true,
                        checkInDate: true,
                        checkOutDate: true,
                        roomType: true,
                        price: true,
                        currency: true,
                        bookingStatus: true,
                    },
                },
                transportBookings: {
                    select: {
                        type: true,
                        provider: true,
                        departureLocation: true,
                        arrivalLocation: true,
                        departureDate: true,
                        arrivalDate: true,
                        price: true,
                        currency: true,
                        bookingStatus: true,
                    },
                },
                media: {
                    where: { isPublic: true },
                    select: {
                        id: true,
                        type: true,
                        url: true,
                        thumbnailUrl: true,
                        description: true,
                    },
                },
            },
        });

        if (!trip) {
            return NextResponse.json(
                { error: "Trip not found or sharing is disabled" },
                { status: 404 }
            );
        }

        // Calculate trip statistics
        const totalExpenses = trip.expenses.reduce(
            (sum, expense) => sum + expense.amount,
            0
        );
        const packedItems = trip.packingItems.filter(
            (item) => item.isPacked
        ).length;
        const confirmedBookings = [
            ...trip.hotelBookings,
            ...trip.transportBookings,
        ].filter((booking) => booking.bookingStatus === "CONFIRMED").length;

        const tripStats = {
            totalExpenses,
            packedItems,
            totalItems: trip.packingItems.length,
            confirmedBookings,
            budgetRemaining: trip.budget ? trip.budget - totalExpenses : null,
        };

        return NextResponse.json({
            trip: {
                ...trip,
                stats: tripStats,
            },
        });
    } catch (error) {
        console.error("Trip share GET error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

export async function POST(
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

        // Generate unique share token
        const shareToken = randomBytes(32).toString("hex");

        // Update trip with share token and make it public
        const updatedTrip = await prisma.trip.update({
            where: { id: params.id },
            data: {
                shareToken,
                isPublic: true,
            },
        });

        // Create activity log
        await prisma.activityLog.create({
            data: {
                userId: user.id,
                tripId: params.id,
                action: "SHARE",
                entity: "trip",
                entityId: params.id,
                newValue: { shareToken, isPublic: true },
            },
        });

        const shareUrl = `${process.env.NEXTAUTH_URL}/trips/${params.id}/share?token=${shareToken}`;

        return NextResponse.json({
            trip: updatedTrip,
            shareUrl,
            message: "Trip shared successfully",
        });
    } catch (error) {
        console.error("Trip share POST error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

export async function DELETE(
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

        // Remove sharing (set isPublic to false and clear share token)
        const updatedTrip = await prisma.trip.update({
            where: { id: params.id },
            data: {
                shareToken: null,
                isPublic: false,
            },
        });

        // Create activity log
        await prisma.activityLog.create({
            data: {
                userId: user.id,
                tripId: params.id,
                action: "SHARE",
                entity: "trip",
                entityId: params.id,
                oldValue: {
                    shareToken: trip.shareToken,
                    isPublic: trip.isPublic,
                },
                newValue: { shareToken: null, isPublic: false },
            },
        });

        return NextResponse.json({
            trip: updatedTrip,
            message: "Trip sharing disabled",
        });
    } catch (error) {
        console.error("Trip share DELETE error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
