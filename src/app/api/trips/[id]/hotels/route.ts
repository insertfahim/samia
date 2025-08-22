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

        const hotelBookings = await prisma.hotelBooking.findMany({
            where: { tripId: params.id },
            orderBy: { checkInDate: "asc" },
        });

        const stats = {
            total: hotelBookings.length,
            confirmed: hotelBookings.filter(
                (booking) => booking.bookingStatus === "CONFIRMED"
            ).length,
            pending: hotelBookings.filter(
                (booking) => booking.bookingStatus === "PENDING"
            ).length,
            totalCost: hotelBookings.reduce(
                (sum, booking) => sum + (booking.price || 0),
                0
            ),
        };

        return NextResponse.json({
            bookings: hotelBookings,
            stats,
        });
    } catch (error) {
        console.error("Hotel bookings GET error:", error);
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
            hotelName,
            address,
            checkInDate,
            checkOutDate,
            roomType,
            price,
            currency,
            confirmationCode,
            contactInfo,
            notes,
        } = body;

        if (!hotelName || !checkInDate || !checkOutDate) {
            return NextResponse.json(
                {
                    error: "Hotel name, check-in date, and check-out date are required",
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

        const hotelBooking = await prisma.hotelBooking.create({
            data: {
                tripId: params.id,
                hotelName,
                address: address || null,
                checkInDate: new Date(checkInDate),
                checkOutDate: new Date(checkOutDate),
                roomType: roomType || null,
                price: price ? parseFloat(price) : null,
                currency: currency || "USD",
                confirmationCode: confirmationCode || null,
                contactInfo: contactInfo || null,
                notes: notes || null,
            },
        });

        return NextResponse.json({ booking: hotelBooking }, { status: 201 });
    } catch (error) {
        console.error("Hotel bookings POST error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
