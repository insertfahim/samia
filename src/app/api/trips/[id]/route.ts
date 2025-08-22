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

        const trip = await prisma.trip.findFirst({
            where: {
                id: params.id,
                userId: user.id,
            },
            include: {
                expenses: {
                    orderBy: { date: "desc" },
                },
                packingItems: {
                    orderBy: { createdAt: "asc" },
                },
                hotelBookings: {
                    orderBy: { checkInDate: "asc" },
                },
                transportBookings: {
                    orderBy: { departureDate: "asc" },
                },
                media: {
                    orderBy: { uploadedAt: "desc" },
                },
            },
        });

        if (!trip) {
            return NextResponse.json(
                { error: "Trip not found" },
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
        const totalItems = trip.packingItems.length;
        const confirmedBookings = [
            ...trip.hotelBookings.filter(
                (booking) => booking.bookingStatus === "CONFIRMED"
            ),
            ...trip.transportBookings.filter(
                (booking) => booking.bookingStatus === "CONFIRMED"
            ),
        ].length;

        const tripWithStats = {
            ...trip,
            stats: {
                totalExpenses,
                packedItems,
                totalItems,
                confirmedBookings,
                budgetRemaining: trip.budget
                    ? trip.budget - totalExpenses
                    : null,
            },
        };

        return NextResponse.json({ trip: tripWithStats });
    } catch (error) {
        console.error("Trip GET error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

export async function PUT(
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
            title,
            description,
            destination,
            startDate,
            endDate,
            budget,
            notes,
            status,
        } = body;

        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
        });

        if (!user) {
            return NextResponse.json(
                { error: "User not found" },
                { status: 404 }
            );
        }

        // Check if trip exists and belongs to user
        const existingTrip = await prisma.trip.findFirst({
            where: {
                id: params.id,
                userId: user.id,
            },
        });

        if (!existingTrip) {
            return NextResponse.json(
                { error: "Trip not found" },
                { status: 404 }
            );
        }

        const updatedTrip = await prisma.trip.update({
            where: { id: params.id },
            data: {
                title: title || existingTrip.title,
                description:
                    description !== undefined
                        ? description
                        : existingTrip.description,
                destination: destination || existingTrip.destination,
                startDate: startDate
                    ? new Date(startDate)
                    : existingTrip.startDate,
                endDate: endDate ? new Date(endDate) : existingTrip.endDate,
                budget:
                    budget !== undefined
                        ? parseFloat(budget)
                        : existingTrip.budget,
                notes: notes !== undefined ? notes : existingTrip.notes,
                status: status || existingTrip.status,
            },
            include: {
                expenses: true,
                packingItems: true,
                hotelBookings: true,
                transportBookings: true,
                media: true,
            },
        });

        return NextResponse.json({ trip: updatedTrip });
    } catch (error) {
        console.error("Trip PUT error:", error);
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

        // Check if trip exists and belongs to user
        const existingTrip = await prisma.trip.findFirst({
            where: {
                id: params.id,
                userId: user.id,
            },
        });

        if (!existingTrip) {
            return NextResponse.json(
                { error: "Trip not found" },
                { status: 404 }
            );
        }

        // Delete trip (cascade will handle related records)
        await prisma.trip.delete({
            where: { id: params.id },
        });

        return NextResponse.json({ message: "Trip deleted successfully" });
    } catch (error) {
        console.error("Trip DELETE error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
