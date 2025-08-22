import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string; expenseId: string } }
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

        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
        });

        if (!user) {
            return NextResponse.json(
                { error: "User not found" },
                { status: 404 }
            );
        }

        // Verify expense belongs to user's trip
        const expense = await prisma.expense.findFirst({
            where: {
                id: params.expenseId,
                tripId: params.id,
                userId: user.id,
            },
        });

        if (!expense) {
            return NextResponse.json(
                { error: "Expense not found" },
                { status: 404 }
            );
        }

        const updatedExpense = await prisma.expense.update({
            where: { id: params.expenseId },
            data: {
                category: category || expense.category,
                amount:
                    amount !== undefined ? parseFloat(amount) : expense.amount,
                currency: currency || expense.currency,
                description:
                    description !== undefined
                        ? description
                        : expense.description,
                date: date ? new Date(date) : expense.date,
                receipt: receipt !== undefined ? receipt : expense.receipt,
            },
        });

        return NextResponse.json({ expense: updatedExpense });
    } catch (error) {
        console.error("Expense PUT error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string; expenseId: string } }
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

        // Verify expense belongs to user's trip
        const expense = await prisma.expense.findFirst({
            where: {
                id: params.expenseId,
                tripId: params.id,
                userId: user.id,
            },
        });

        if (!expense) {
            return NextResponse.json(
                { error: "Expense not found" },
                { status: 404 }
            );
        }

        await prisma.expense.delete({
            where: { id: params.expenseId },
        });

        return NextResponse.json({ message: "Expense deleted successfully" });
    } catch (error) {
        console.error("Expense DELETE error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
