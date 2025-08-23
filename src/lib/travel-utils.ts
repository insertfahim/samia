// Travel utility functions for the travel app

export interface TripSuggestion {
    destination: string;
    reason: string;
    description?: string;
    imageUrl?: string;
    rating?: number;
    tags?: string[];
}

export interface BudgetStats {
    totalExpenses: number;
    budgetRemaining: number | null;
    budgetPercentage: number | null;
    totalBudget: number | null;
    categoryTotals: Array<{
        category: string;
        total: number;
        count: number;
    }>;
}

export interface PackingStats {
    total: number;
    packed: number;
    essential: number;
    essentialPacked: number;
}

// Budget calculation utilities
export function calculateBudgetStats(
    expenses: Array<{ amount: number; category: string }>,
    totalBudget: number | null
): BudgetStats {
    const totalExpenses = expenses.reduce(
        (sum, expense) => sum + expense.amount,
        0
    );
    const budgetRemaining = totalBudget ? totalBudget - totalExpenses : null;
    const budgetPercentage = totalBudget
        ? (totalExpenses / totalBudget) * 100
        : null;

    // Group expenses by category
    const categoryMap = expenses.reduce((acc, expense) => {
        if (!acc[expense.category]) {
            acc[expense.category] = { total: 0, count: 0 };
        }
        acc[expense.category].total += expense.amount;
        acc[expense.category].count += 1;
        return acc;
    }, {} as Record<string, { total: number; count: number }>);

    const categoryTotals = Object.entries(categoryMap).map(
        ([category, data]) => ({
            category,
            total: data.total,
            count: data.count,
        })
    );

    return {
        totalExpenses,
        budgetRemaining,
        budgetPercentage,
        totalBudget,
        categoryTotals,
    };
}

// Packing checklist utilities
export function calculatePackingStats(
    items: Array<{ isPacked: boolean; isEssential: boolean }>
): PackingStats {
    const total = items.length;
    const packed = items.filter((item) => item.isPacked).length;
    const essential = items.filter((item) => item.isEssential).length;
    const essentialPacked = items.filter(
        (item) => item.isEssential && item.isPacked
    ).length;

    return {
        total,
        packed,
        essential,
        essentialPacked,
    };
}

// Trip suggestion algorithm
export function generateTripSuggestions(
    userInterests: string[],
    previousDestinations: string[],
    popularDestinations: Array<{ name: string; tags: string[]; rating: number }>
): TripSuggestion[] {
    const suggestions: TripSuggestion[] = [];

    // Based on user interests
    userInterests.forEach((interest) => {
        const matchingDestinations = popularDestinations.filter((dest) =>
            dest.tags.some((tag) =>
                tag.toLowerCase().includes(interest.toLowerCase())
            )
        );

        matchingDestinations.forEach((dest) => {
            suggestions.push({
                destination: dest.name,
                reason: `Based on your interest in ${interest}`,
                description: `Perfect destination for ${interest} enthusiasts`,
                rating: dest.rating,
                tags: dest.tags,
            });
        });
    });

    // Based on previous destinations (suggest similar places)
    previousDestinations.forEach((destination) => {
        const similarDestinations = popularDestinations.filter(
            (dest) =>
                dest.name !== destination &&
                dest.tags.some((tag) =>
                    popularDestinations
                        .find((pd) => pd.name === destination)
                        ?.tags.includes(tag)
                )
        );

        similarDestinations.forEach((dest) => {
            suggestions.push({
                destination: dest.name,
                reason: `Similar to ${destination}`,
                description: `If you enjoyed ${destination}, you might love this place too`,
                rating: dest.rating,
                tags: dest.tags,
            });
        });
    });

    // Remove duplicates and sort by rating
    const uniqueSuggestions = suggestions.filter(
        (suggestion, index, self) =>
            index ===
            self.findIndex((s) => s.destination === suggestion.destination)
    );

    return uniqueSuggestions
        .sort((a, b) => (b.rating || 0) - (a.rating || 0))
        .slice(0, 10); // Return top 10 suggestions
}

// Date formatting utilities
export function formatDate(date: Date | string): string {
    const d = new Date(date);
    return d.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
}

export function formatDateRange(
    startDate: Date | string,
    endDate: Date | string
): string {
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (start.getFullYear() === end.getFullYear()) {
        if (start.getMonth() === end.getMonth()) {
            return `${start.getDate()} - ${end.getDate()} ${start.toLocaleDateString(
                "en-US",
                { month: "short", year: "numeric" }
            )}`;
        } else {
            return `${start.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
            })} - ${end.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
            })}`;
        }
    } else {
        return `${start.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        })} - ${end.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        })}`;
    }
}

// Currency formatting
export function formatCurrency(
    amount: number,
    currency: string = "USD"
): string {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: currency,
    }).format(amount);
}

// Trip status utilities
export function getTripStatusColor(status: string): string {
    switch (status) {
        case "PLANNING":
            return "bg-blue-100 text-blue-800";
        case "BOOKED":
            return "bg-green-100 text-green-800";
        case "IN_PROGRESS":
            return "bg-yellow-100 text-yellow-800";
        case "COMPLETED":
            return "bg-gray-100 text-gray-800";
        case "CANCELLED":
            return "bg-red-100 text-red-800";
        default:
            return "bg-gray-100 text-gray-800";
    }
}

export function getTripStatusText(status: string): string {
    switch (status) {
        case "PLANNING":
            return "Planning";
        case "BOOKED":
            return "Booked";
        case "IN_PROGRESS":
            return "In Progress";
        case "COMPLETED":
            return "Completed";
        case "CANCELLED":
            return "Cancelled";
        default:
            return status;
    }
}

// Booking status utilities
export function getBookingStatusColor(status: string): string {
    switch (status) {
        case "PENDING":
            return "bg-yellow-100 text-yellow-800";
        case "CONFIRMED":
            return "bg-green-100 text-green-800";
        case "CANCELLED":
            return "bg-red-100 text-red-800";
        case "COMPLETED":
            return "bg-gray-100 text-gray-800";
        default:
            return "bg-gray-100 text-gray-800";
    }
}

// Transport type utilities
export function getTransportTypeIcon(type: string): string {
    switch (type) {
        case "FLIGHT":
            return "✈️";
        case "TRAIN":
            return "🚂";
        case "BUS":
            return "🚌";
        case "CAR_RENTAL":
            return "🚗";
        case "TAXI":
            return "🚕";
        default:
            return "🚗";
    }
}

// Expense category utilities
export function getExpenseCategoryIcon(category: string): string {
    switch (category) {
        case "ACCOMMODATION":
            return "🏨";
        case "TRANSPORT":
            return "🚗";
        case "FOOD":
            return "🍽️";
        case "ACTIVITIES":
            return "🎯";
        case "SHOPPING":
            return "🛍️";
        case "EMERGENCY":
            return "🚨";
        case "OTHER":
            return "📝";
        default:
            return "💰";
    }
}

// Validation utilities
export function validateTripDates(
    startDate: string,
    endDate: string
): string | null {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const now = new Date();
    now.setHours(0, 0, 0, 0);

    if (start < now) {
        return "Start date cannot be in the past";
    }

    if (end <= start) {
        return "End date must be after start date";
    }

    return null;
}

export function validateBudget(budget: string): string | null {
    const amount = parseFloat(budget);

    if (isNaN(amount)) {
        return "Budget must be a valid number";
    }

    if (amount < 0) {
        return "Budget cannot be negative";
    }

    return null;
}
