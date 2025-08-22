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

        const packingItems = await prisma.packingItem.findMany({
            where: { tripId: params.id },
            orderBy: [
                { isEssential: "desc" },
                { category: "asc" },
                { item: "asc" },
            ],
        });

        // Group items by category
        const groupedItems = packingItems.reduce((acc, item) => {
            const category = item.category || "Other";
            if (!acc[category]) {
                acc[category] = [];
            }
            acc[category].push(item);
            return acc;
        }, {} as Record<string, typeof packingItems>);

        const stats = {
            total: packingItems.length,
            packed: packingItems.filter((item) => item.isPacked).length,
            essential: packingItems.filter((item) => item.isEssential).length,
            essentialPacked: packingItems.filter(
                (item) => item.isEssential && item.isPacked
            ).length,
        };

        return NextResponse.json({
            items: packingItems,
            groupedItems,
            stats,
        });
    } catch (error) {
        console.error("Packing GET error:", error);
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
        const { item, category, isEssential, notes } = body;

        if (!item) {
            return NextResponse.json(
                { error: "Item name is required" },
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

        const packingItem = await prisma.packingItem.create({
            data: {
                tripId: params.id,
                item,
                category: category || "Other",
                isEssential: isEssential || false,
                notes: notes || null,
            },
        });

        return NextResponse.json({ item: packingItem }, { status: 201 });
    } catch (error) {
        console.error("Packing POST error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
