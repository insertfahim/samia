import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string; itemId: string } }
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
        const { item, category, isPacked, isEssential, notes } = body;

        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
        });

        if (!user) {
            return NextResponse.json(
                { error: "User not found" },
                { status: 404 }
            );
        }

        // Verify trip belongs to user and item belongs to trip
        const packingItem = await prisma.packingItem.findFirst({
            where: {
                id: params.itemId,
                tripId: params.id,
            },
            include: {
                trip: {
                    where: { userId: user.id },
                },
            },
        });

        if (!packingItem || !packingItem.trip) {
            return NextResponse.json(
                { error: "Packing item not found" },
                { status: 404 }
            );
        }

        const updatedItem = await prisma.packingItem.update({
            where: { id: params.itemId },
            data: {
                item: item !== undefined ? item : packingItem.item,
                category:
                    category !== undefined ? category : packingItem.category,
                isPacked:
                    isPacked !== undefined ? isPacked : packingItem.isPacked,
                isEssential:
                    isEssential !== undefined
                        ? isEssential
                        : packingItem.isEssential,
                notes: notes !== undefined ? notes : packingItem.notes,
            },
        });

        return NextResponse.json({ item: updatedItem });
    } catch (error) {
        console.error("Packing item PUT error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string; itemId: string } }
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

        // Verify trip belongs to user and item belongs to trip
        const packingItem = await prisma.packingItem.findFirst({
            where: {
                id: params.itemId,
                tripId: params.id,
            },
            include: {
                trip: {
                    where: { userId: user.id },
                },
            },
        });

        if (!packingItem || !packingItem.trip) {
            return NextResponse.json(
                { error: "Packing item not found" },
                { status: 404 }
            );
        }

        await prisma.packingItem.delete({
            where: { id: params.itemId },
        });

        return NextResponse.json({
            message: "Packing item deleted successfully",
        });
    } catch (error) {
        console.error("Packing item DELETE error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
