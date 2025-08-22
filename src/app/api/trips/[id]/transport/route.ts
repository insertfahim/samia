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

        const transportBookings = await prisma.transportBooking.findMany({
            where: { tripId: params.id },
            orderBy: { departureDate: "asc" },
        });

        const stats = {
            total: transportBookings.length,
            confirmed: transportBookings.filter(
                (booking) => booking.bookingStatus === "CONFIRMED"
            ).length,
            pending: transportBookings.filter(
                (booking) => booking.bookingStatus === "PENDING"
            ).length,
            totalCost: transportBookings.reduce(
                (sum, booking) => sum + (booking.price || 0),
                0
            ),
            byType: transportBookings.reduce((acc, booking) => {
                acc[booking.type] = (acc[booking.type] || 0) + 1;
                return acc;
            }, {} as Record<string, number>),
        };

        return NextResponse.json({
            bookings: transportBookings,
            stats,
        });
    } catch (error) {
        console.error("Transport bookings GET error:", error);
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

        const body = await request.json();
        const {
            type,
            provider,
            departureLocation,
            arrivalLocation,
            departureDate,
            arrivalDate,
            seatNumber,
            price,
            currency,
            confirmationCode,
            notes,
        } = body;

        if (!type || !departureLocation || !arrivalLocation || !departureDate) {
            return NextResponse.json(
                {
                    error: "Transport type, departure location, arrival location, and departure date are required",
                },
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

        const transportBooking = await prisma.transportBooking.create({
            data: {
                tripId: params.id,
                type,
                provider: provider || null,
                departureLocation,
                arrivalLocation,
                departureDate: new Date(departureDate),
                arrivalDate: arrivalDate ? new Date(arrivalDate) : null,
                seatNumber: seatNumber || null,
                price: price ? parseFloat(price) : null,
                currency: currency || "USD",
                confirmationCode: confirmationCode || null,
                notes: notes || null,
            },
        });

        return NextResponse.json(
            { booking: transportBooking },
            { status: 201 }
        );
    } catch (error) {
        console.error("Transport bookings POST error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
