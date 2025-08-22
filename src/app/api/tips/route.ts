import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const destination = searchParams.get("destination");
        const category = searchParams.get("category");
        const limit = parseInt(searchParams.get("limit") || "20");
        const offset = parseInt(searchParams.get("offset") || "0");

        // Build where clause for filtering
        const whereClause: any = {};

        if (destination) {
            whereClause.destination = {
                contains: destination,
                mode: "insensitive",
            };
        }

        if (category) {
            whereClause.category = {
                contains: category,
                mode: "insensitive",
            };
        }

        // Get travel tips with optional filtering
        const tips = await prisma.travelTip.findMany({
            where: whereClause,
            orderBy: [{ isVerified: "desc" }, { createdAt: "desc" }],
            take: limit,
            skip: offset,
        });

        // Get statistics
        const totalCount = await prisma.travelTip.count({
            where: whereClause,
        });

        const categories = await prisma.travelTip.groupBy({
            by: ["category"],
            _count: {
                category: true,
            },
            orderBy: {
                _count: {
                    category: "desc",
                },
            },
        });

        const destinations = await prisma.travelTip.groupBy({
            by: ["destination"],
            _count: {
                destination: true,
            },
            orderBy: {
                _count: {
                    destination: "desc",
                },
            },
            take: 20,
        });

        return NextResponse.json({
            tips: tips.map((tip) => ({
                ...tip,
                tags: tip.tags ? JSON.parse(tip.tags) : [],
            })),
            pagination: {
                total: totalCount,
                limit,
                offset,
                hasMore: offset + limit < totalCount,
            },
            statistics: {
                totalTips: totalCount,
                categories: categories.map((cat) => ({
                    category: cat.category,
                    count: cat._count.category,
                })),
                topDestinations: destinations.map((dest) => ({
                    destination: dest.destination,
                    count: dest._count.destination,
                })),
            },
        });
    } catch (error) {
        console.error("Tips GET error:", error);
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
        const { destination, category, title, content, tags } = body;

        if (!destination || !category || !title || !content) {
            return NextResponse.json(
                {
                    error: "Destination, category, title, and content are required",
                },
                { status: 400 }
            );
        }

        // Create new travel tip
        const tip = await prisma.travelTip.create({
            data: {
                destination,
                category,
                title,
                content,
                tags: tags ? JSON.stringify(tags) : null,
                isVerified: false, // New tips start as unverified
            },
        });

        return NextResponse.json({ tip }, { status: 201 });
    } catch (error) {
        console.error("Tips POST error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

export async function PUT(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.email) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const body = await request.json();
        const { tipId, isVerified } = body;

        if (!tipId) {
            return NextResponse.json(
                { error: "Tip ID is required" },
                { status: 400 }
            );
        }

        // Update tip verification status (admin function)
        const tip = await prisma.travelTip.update({
            where: { id: tipId },
            data: {
                isVerified: isVerified !== undefined ? isVerified : undefined,
            },
        });

        return NextResponse.json({ tip });
    } catch (error) {
        console.error("Tips PUT error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
