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

        const expenses = await prisma.expense.findMany({
            where: { tripId: params.id },
            orderBy: { date: "desc" },
        });

        // Calculate budget statistics
        const totalExpenses = expenses.reduce(
            (sum, expense) => sum + expense.amount,
            0
        );
        const budgetRemaining = trip.budget
            ? trip.budget - totalExpenses
            : null;
        const budgetPercentage = trip.budget
            ? (totalExpenses / trip.budget) * 100
            : null;

        // Group expenses by category
        const expensesByCategory = expenses.reduce((acc, expense) => {
            if (!acc[expense.category]) {
                acc[expense.category] = [];
            }
            acc[expense.category].push(expense);
            return acc;
        }, {} as Record<string, typeof expenses>);

        // Calculate category totals
        const categoryTotals = Object.entries(expensesByCategory).map(
            ([category, categoryExpenses]) => ({
                category,
                total: categoryExpenses.reduce(
                    (sum, expense) => sum + expense.amount,
                    0
                ),
                count: categoryExpenses.length,
            })
        );

        const stats = {
            totalExpenses,
            budgetRemaining,
            budgetPercentage,
            totalBudget: trip.budget,
            categoryTotals,
        };

        return NextResponse.json({
            expenses,
            expensesByCategory,
            stats,
        });
    } catch (error) {
        console.error("Expenses GET error:", error);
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
        const { category, amount, currency, description, date, receipt } = body;

        if (!category || !amount) {
            return NextResponse.json(
                {
                    error: "Category and amount are required",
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

        const expense = await prisma.expense.create({
            data: {
                userId: user.id,
                tripId: params.id,
                category,
                amount: parseFloat(amount),
                currency: currency || "USD",
                description: description || null,
                date: date ? new Date(date) : new Date(),
                receipt: receipt || null,
            },
        });

        return NextResponse.json({ expense }, { status: 201 });
    } catch (error) {
        console.error("Expenses POST error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
