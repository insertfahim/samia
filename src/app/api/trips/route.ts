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

        const { searchParams } = new URL(request.url);
        const status = searchParams.get("status");
        const limit = parseInt(searchParams.get("limit") || "10");
        const offset = parseInt(searchParams.get("offset") || "0");

        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
        });

        if (!user) {
            return NextResponse.json(
                { error: "User not found" },
                { status: 404 }
            );
        }

        const whereClause: any = { userId: user.id };
        if (status) {
            whereClause.status = status;
        }

        const trips = await prisma.trip.findMany({
            where: whereClause,
            include: {
                expenses: {
                    select: { amount: true, currency: true },
                },
                packingItems: {
                    select: { id: true, isPacked: true },
                },
                hotelBookings: {
                    select: { id: true, bookingStatus: true },
                },
                transportBookings: {
                    select: { id: true, bookingStatus: true },
                },
            },
            orderBy: { startDate: "desc" },
            take: limit,
            skip: offset,
        });

        const totalTrips = await prisma.trip.count({ where: whereClause });

        const tripsWithStats = trips.map((trip) => {
            const totalExpenses = trip.expenses.reduce(
                (sum, expense) => sum + expense.amount,
                0
            );
            const packedItems = trip.packingItems.filter(
                (item) => item.isPacked
            ).length;
            const totalItems = trip.packingItems.length;
            const confirmedBookings = [
                ...trip.hotelBookings.filter(
                    (booking) => booking.bookingStatus === "CONFIRMED"
                ),
                ...trip.transportBookings.filter(
                    (booking) => booking.bookingStatus === "CONFIRMED"
                ),
            ].length;

            return {
                ...trip,
                stats: {
                    totalExpenses,
                    packedItems,
                    totalItems,
                    confirmedBookings,
                },
            };
        });

        return NextResponse.json({
            trips: tripsWithStats,
            pagination: {
                total: totalTrips,
                limit,
                offset,
                hasMore: offset + limit < totalTrips,
            },
        });
    } catch (error) {
        console.error("Trips GET error:", error);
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
        const {
            title,
            description,
            destination,
            startDate,
            endDate,
            budget,
            notes,
        } = body;

        if (!title || !destination || !startDate || !endDate) {
            return NextResponse.json(
                {
                    error: "Missing required fields: title, destination, startDate, endDate",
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

        const trip = await prisma.trip.create({
            data: {
                userId: user.id,
                title,
                description: description || null,
                destination,
                startDate: new Date(startDate),
                endDate: new Date(endDate),
                budget: budget ? parseFloat(budget) : null,
                notes: notes || null,
            },
            include: {
                expenses: true,
                packingItems: true,
                hotelBookings: true,
                transportBookings: true,
            },
        });

        return NextResponse.json({ trip }, { status: 201 });
    } catch (error) {
        console.error("Trips POST error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
