"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Plus,
    DollarSign,
    TrendingUp,
    TrendingDown,
    PieChart,
    Trash2,
    Edit,
} from "lucide-react";
import {
    calculateBudgetStats,
    formatCurrency,
    getExpenseCategoryIcon,
} from "@/lib/travel-utils";

interface Expense {
    id: string;
    category: string;
    amount: number;
    currency: string;
    description: string | null;
    date: string;
    receipt: string | null;
}

interface BudgetTrackerProps {
    tripId: string;
    expenses: Expense[];
    totalBudget: number | null;
    onExpenseAdd: (expense: Omit<Expense, "id">) => void;
    onExpenseUpdate: (expenseId: string, updates: Partial<Expense>) => void;
    onExpenseDelete: (expenseId: string) => void;
}

const expenseCategories = [
    "ACCOMMODATION",
    "TRANSPORT",
    "FOOD",
    "ACTIVITIES",
    "SHOPPING",
    "EMERGENCY",
    "OTHER",
];

const categoryLabels: Record<string, string> = {
    ACCOMMODATION: "Accommodation",
    TRANSPORT: "Transport",
    FOOD: "Food & Dining",
    ACTIVITIES: "Activities",
    SHOPPING: "Shopping",
    EMERGENCY: "Emergency",
    OTHER: "Other",
};

export default function BudgetTracker({
    tripId,
    expenses,
    totalBudget,
    onExpenseAdd,
    onExpenseUpdate,
    onExpenseDelete,
}: BudgetTrackerProps) {
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingExpense, setEditingExpense] = useState<string | null>(null);
    const [newExpense, setNewExpense] = useState({
        category: "OTHER",
        amount: "",
        currency: "USD",
        description: "",
        date: new Date().toISOString().split("T")[0],
        receipt: "",
    });

    const stats = calculateBudgetStats(expenses, totalBudget);

    const handleAddExpense = () => {
        if (!newExpense.amount || !newExpense.category) return;

        onExpenseAdd({
            category: newExpense.category,
            amount: parseFloat(newExpense.amount),
            currency: newExpense.currency,
            description: newExpense.description.trim() || null,
            date: newExpense.date,
            receipt: newExpense.receipt.trim() || null,
        });

        setNewExpense({
            category: "OTHER",
            amount: "",
            currency: "USD",
            description: "",
            date: new Date().toISOString().split("T")[0],
            receipt: "",
        });
        setShowAddForm(false);
    };

    const handleEditExpense = (expenseId: string) => {
        onExpenseUpdate(expenseId, {
            category: newExpense.category,
            amount: parseFloat(newExpense.amount),
            currency: newExpense.currency,
            description: newExpense.description.trim() || null,
            date: newExpense.date,
            receipt: newExpense.receipt.trim() || null,
        });

        setEditingExpense(null);
        setNewExpense({
            category: "OTHER",
            amount: "",
            currency: "USD",
            description: "",
            date: new Date().toISOString().split("T")[0],
            receipt: "",
        });
    };

    const startEditing = (expense: Expense) => {
        setEditingExpense(expense.id);
        setNewExpense({
            category: expense.category,
            amount: expense.amount.toString(),
            currency: expense.currency,
            description: expense.description || "",
            date: expense.date,
            receipt: expense.receipt || "",
        });
    };

    const getBudgetStatusColor = () => {
        if (!stats.budgetPercentage) return "text-gray-500";
        if (stats.budgetPercentage >= 90) return "text-red-500";
        if (stats.budgetPercentage >= 75) return "text-yellow-500";
        return "text-green-500";
    };

    const getBudgetStatusIcon = () => {
        if (!stats.budgetPercentage) return null;
        if (stats.budgetPercentage >= 75)
            return <TrendingUp className="w-4 h-4" />;
        return <TrendingDown className="w-4 h-4" />;
    };

    return (
        <div className="bg-white rounded-lg shadow-sm border p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="text-lg font-medium text-gray-900">
                        Budget Tracker
                    </h3>
                    <p className="text-sm text-gray-500">
                        Track your expenses and stay within budget
                    </p>
                </div>
                <Button
                    size="sm"
                    onClick={() => setShowAddForm(!showAddForm)}
                    className="flex items-center gap-2"
                >
                    <Plus className="w-4 h-4" />
                    Add Expense
                </Button>
            </div>

            {/* Budget Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-blue-50 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                        <DollarSign className="w-5 h-5 text-blue-600" />
                        <h4 className="font-medium text-blue-900">
                            Total Spent
                        </h4>
                    </div>
                    <p className="text-2xl font-bold text-blue-900">
                        {formatCurrency(stats.totalExpenses)}
                    </p>
                </div>

                {totalBudget && (
                    <div className="bg-green-50 rounded-lg p-4">
                        <div className="flex items-center gap-2 mb-2">
                            {getBudgetStatusIcon()}
                            <h4 className="font-medium text-green-900">
                                Budget Remaining
                            </h4>
                        </div>
                        <p
                            className={`text-2xl font-bold ${getBudgetStatusColor()}`}
                        >
                            {formatCurrency(stats.budgetRemaining || 0)}
                        </p>
                        {stats.budgetPercentage && (
                            <p className="text-sm text-gray-600">
                                {stats.budgetPercentage.toFixed(1)}% used
                            </p>
                        )}
                    </div>
                )}

                <div className="bg-purple-50 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                        <PieChart className="w-5 h-5 text-purple-600" />
                        <h4 className="font-medium text-purple-900">
                            Total Budget
                        </h4>
                    </div>
                    <p className="text-2xl font-bold text-purple-900">
                        {totalBudget ? formatCurrency(totalBudget) : "Not set"}
                    </p>
                </div>
            </div>

            {/* Budget Progress Bar */}
            {totalBudget && (
                <div className="mb-6">
                    <div className="flex justify-between text-sm text-gray-600 mb-2">
                        <span>Budget Usage</span>
                        <span>{stats.budgetPercentage?.toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                        <div
                            className={`h-3 rounded-full transition-all duration-300 ${
                                (stats.budgetPercentage || 0) >= 90
                                    ? "bg-red-500"
                                    : (stats.budgetPercentage || 0) >= 75
                                    ? "bg-yellow-500"
                                    : "bg-green-500"
                            }`}
                            style={{
                                width: `${Math.min(
                                    stats.budgetPercentage || 0,
                                    100
                                )}%`,
                            }}
                        ></div>
                    </div>
                </div>
            )}

            {/* Add Expense Form */}
            {showAddForm && (
                <div className="bg-gray-50 rounded-lg p-4 mb-6">
                    <h4 className="font-medium text-gray-900 mb-3">
                        Add New Expense
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <select
                            value={newExpense.category}
                            onChange={(e) =>
                                setNewExpense((prev) => ({
                                    ...prev,
                                    category: e.target.value,
                                }))
                            }
                            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            {expenseCategories.map((category) => (
                                <option key={category} value={category}>
                                    {categoryLabels[category]}
                                </option>
                            ))}
                        </select>
                        <div className="relative">
                            <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                            <input
                                type="number"
                                placeholder="Amount"
                                value={newExpense.amount}
                                onChange={(e) =>
                                    setNewExpense((prev) => ({
                                        ...prev,
                                        amount: e.target.value,
                                    }))
                                }
                                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                min="0"
                                step="0.01"
                            />
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                        <input
                            type="text"
                            placeholder="Description (optional)"
                            value={newExpense.description}
                            onChange={(e) =>
                                setNewExpense((prev) => ({
                                    ...prev,
                                    description: e.target.value,
                                }))
                            }
                            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <input
                            type="date"
                            value={newExpense.date}
                            onChange={(e) =>
                                setNewExpense((prev) => ({
                                    ...prev,
                                    date: e.target.value,
                                }))
                            }
                            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <input
                        type="text"
                        placeholder="Receipt URL (optional)"
                        value={newExpense.receipt}
                        onChange={(e) =>
                            setNewExpense((prev) => ({
                                ...prev,
                                receipt: e.target.value,
                            }))
                        }
                        className="w-full mt-3 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <div className="flex justify-end space-x-2 mt-3">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setShowAddForm(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            size="sm"
                            onClick={handleAddExpense}
                            disabled={
                                !newExpense.amount || !newExpense.category
                            }
                        >
                            Add Expense
                        </Button>
                    </div>
                </div>
            )}

            {/* Category Breakdown */}
            {stats.categoryTotals.length > 0 && (
                <div className="mb-6">
                    <h4 className="font-medium text-gray-900 mb-3">
                        Expenses by Category
                    </h4>
                    <div className="space-y-2">
                        {stats.categoryTotals.map(
                            ({ category, total, count }) => (
                                <div
                                    key={category}
                                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                                >
                                    <div className="flex items-center gap-3">
                                        <span className="text-lg">
                                            {getExpenseCategoryIcon(category)}
                                        </span>
                                        <div>
                                            <p className="font-medium text-gray-900">
                                                {categoryLabels[category]}
                                            </p>
                                            <p className="text-sm text-gray-500">
                                                {count} expense
                                                {count !== 1 ? "s" : ""}
                                            </p>
                                        </div>
                                    </div>
                                    <p className="font-semibold text-gray-900">
                                        {formatCurrency(total)}
                                    </p>
                                </div>
                            )
                        )}
                    </div>
                </div>
            )}

            {/* Expenses List */}
            <div>
                <h4 className="font-medium text-gray-900 mb-3">
                    Recent Expenses
                </h4>
                {expenses.length === 0 ? (
                    <div className="text-center py-8">
                        <p className="text-gray-500">
                            No expenses recorded yet.
                        </p>
                        <p className="text-sm text-gray-400 mt-1">
                            Start by adding your first expense!
                        </p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {expenses.slice(0, 10).map((expense) => (
                            <div
                                key={expense.id}
                                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
                            >
                                {editingExpense === expense.id ? (
                                    <div className="flex-1 space-y-2">
                                        <div className="grid grid-cols-2 gap-2">
                                            <select
                                                value={newExpense.category}
                                                onChange={(e) =>
                                                    setNewExpense((prev) => ({
                                                        ...prev,
                                                        category:
                                                            e.target.value,
                                                    }))
                                                }
                                                className="px-2 py-1 border border-gray-300 rounded text-sm"
                                            >
                                                {expenseCategories.map(
                                                    (category) => (
                                                        <option
                                                            key={category}
                                                            value={category}
                                                        >
                                                            {
                                                                categoryLabels[
                                                                    category
                                                                ]
                                                            }
                                                        </option>
                                                    )
                                                )}
                                            </select>
                                            <input
                                                type="number"
                                                value={newExpense.amount}
                                                onChange={(e) =>
                                                    setNewExpense((prev) => ({
                                                        ...prev,
                                                        amount: e.target.value,
                                                    }))
                                                }
                                                className="px-2 py-1 border border-gray-300 rounded text-sm"
                                                min="0"
                                                step="0.01"
                                            />
                                        </div>
                                        <input
                                            type="text"
                                            placeholder="Description"
                                            value={newExpense.description}
                                            onChange={(e) =>
                                                setNewExpense((prev) => ({
                                                    ...prev,
                                                    description: e.target.value,
                                                }))
                                            }
                                            className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                                        />
                                        <div className="flex gap-2">
                                            <Button
                                                size="sm"
                                                onClick={() =>
                                                    handleEditExpense(
                                                        expense.id
                                                    )
                                                }
                                                disabled={
                                                    !newExpense.amount ||
                                                    !newExpense.category
                                                }
                                            >
                                                Save
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() =>
                                                    setEditingExpense(null)
                                                }
                                            >
                                                Cancel
                                            </Button>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <div className="flex items-center gap-3">
                                            <span className="text-lg">
                                                {getExpenseCategoryIcon(
                                                    expense.category
                                                )}
                                            </span>
                                            <div>
                                                <p className="font-medium text-gray-900">
                                                    {
                                                        categoryLabels[
                                                            expense.category
                                                        ]
                                                    }
                                                </p>
                                                {expense.description && (
                                                    <p className="text-sm text-gray-500">
                                                        {expense.description}
                                                    </p>
                                                )}
                                                <p className="text-xs text-gray-400">
                                                    {new Date(
                                                        expense.date
                                                    ).toLocaleDateString()}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <p className="font-semibold text-gray-900">
                                                {formatCurrency(expense.amount)}
                                            </p>
                                            <button
                                                onClick={() =>
                                                    startEditing(expense)
                                                }
                                                className="p-1 text-gray-400 hover:text-gray-600"
                                            >
                                                <Edit className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() =>
                                                    onExpenseDelete(expense.id)
                                                }
                                                className="p-1 text-gray-400 hover:text-red-600"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
