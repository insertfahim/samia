"use client";

import {
    MapPin,
    Calendar,
    DollarSign,
    Users,
    Eye,
    Edit,
    Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    formatDate,
    formatDateRange,
    formatCurrency,
    getTripStatusColor,
    getTripStatusText,
} from "@/lib/travel-utils";

interface TripCardProps {
    trip: {
        id: string;
        title: string;
        description: string | null;
        destination: string;
        startDate: string;
        endDate: string;
        status: string;
        budget: number | null;
        stats?: {
            totalExpenses: number;
            packedItems: number;
            totalItems: number;
            confirmedBookings: number;
        };
    };
    onView: (tripId: string) => void;
    onEdit: (tripId: string) => void;
    onDelete: (tripId: string) => void;
    onShare?: (tripId: string) => void;
}

export default function TripCard({
    trip,
    onView,
    onEdit,
    onDelete,
    onShare,
}: TripCardProps) {
    const daysUntilTrip = () => {
        const today = new Date();
        const startDate = new Date(trip.startDate);
        const diffTime = startDate.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    };

    const getDaysUntilText = () => {
        const days = daysUntilTrip();
        if (days < 0) return "Trip completed";
        if (days === 0) return "Trip starts today!";
        if (days === 1) return "Trip starts tomorrow!";
        return `${days} days until trip`;
    };

    const getProgressPercentage = () => {
        if (!trip.stats) return 0;
        const totalItems = trip.stats.totalItems;
        if (totalItems === 0) return 0;
        return Math.round((trip.stats.packedItems / totalItems) * 100);
    };

    const getBudgetStatus = () => {
        if (!trip.budget || !trip.stats) return null;
        const percentage = (trip.stats.totalExpenses / trip.budget) * 100;
        if (percentage >= 90) return { color: "text-red-600", bg: "bg-red-50" };
        if (percentage >= 75)
            return { color: "text-yellow-600", bg: "bg-yellow-50" };
        return { color: "text-green-600", bg: "bg-green-50" };
    };

    return (
        <div className="bg-white rounded-lg shadow-sm border hover:shadow-md transition-shadow duration-200">
            {/* Header */}
            <div className="p-6 border-b border-gray-100">
                <div className="flex items-start justify-between mb-3">
                    <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-semibold text-gray-900 truncate">
                            {trip.title}
                        </h3>
                        {trip.description && (
                            <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                                {trip.description}
                            </p>
                        )}
                    </div>
                    <div className="flex items-center gap-2 ml-4">
                        <span
                            className={`px-2 py-1 text-xs font-medium rounded-full ${getTripStatusColor(
                                trip.status
                            )}`}
                        >
                            {getTripStatusText(trip.status)}
                        </span>
                    </div>
                </div>

                {/* Trip Details */}
                <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                        <MapPin className="w-4 h-4" />
                        <span>{trip.destination}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Calendar className="w-4 h-4" />
                        <span>
                            {formatDateRange(trip.startDate, trip.endDate)}
                        </span>
                    </div>
                    {trip.budget && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                            <DollarSign className="w-4 h-4" />
                            <span>Budget: {formatCurrency(trip.budget)}</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Stats */}
            {trip.stats && (
                <div className="px-6 py-4 bg-gray-50">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <p className="text-xs text-gray-500 uppercase tracking-wide">
                                Packing
                            </p>
                            <p className="text-sm font-medium text-gray-900">
                                {trip.stats.packedItems}/{trip.stats.totalItems}{" "}
                                items
                            </p>
                            {trip.stats.totalItems > 0 && (
                                <div className="w-full bg-gray-200 rounded-full h-1 mt-1">
                                    <div
                                        className="bg-blue-500 h-1 rounded-full transition-all duration-300"
                                        style={{
                                            width: `${getProgressPercentage()}%`,
                                        }}
                                    ></div>
                                </div>
                            )}
                        </div>
                        <div>
                            <p className="text-xs text-gray-500 uppercase tracking-wide">
                                Bookings
                            </p>
                            <p className="text-sm font-medium text-gray-900">
                                {trip.stats.confirmedBookings} confirmed
                            </p>
                        </div>
                    </div>

                    {/* Budget Status */}
                    {trip.budget && trip.stats && (
                        <div className="mt-3">
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-500">
                                    Budget used
                                </span>
                                <span className="font-medium">
                                    {formatCurrency(trip.stats.totalExpenses)} /{" "}
                                    {formatCurrency(trip.budget)}
                                </span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                                <div
                                    className={`h-2 rounded-full transition-all duration-300 ${
                                        (trip.stats.totalExpenses /
                                            trip.budget) *
                                            100 >=
                                        90
                                            ? "bg-red-500"
                                            : (trip.stats.totalExpenses /
                                                  trip.budget) *
                                                  100 >=
                                              75
                                            ? "bg-yellow-500"
                                            : "bg-green-500"
                                    }`}
                                    style={{
                                        width: `${Math.min(
                                            (trip.stats.totalExpenses /
                                                trip.budget) *
                                                100,
                                            100
                                        )}%`,
                                    }}
                                ></div>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Countdown */}
            <div className="px-6 py-3 bg-blue-50 border-t border-blue-100">
                <p className="text-sm font-medium text-blue-900">
                    {getDaysUntilText()}
                </p>
            </div>

            {/* Actions */}
            <div className="px-6 py-4 border-t border-gray-100">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Button
                            size="sm"
                            onClick={() => onView(trip.id)}
                            className="flex items-center gap-2"
                        >
                            <Eye className="w-4 h-4" />
                            View
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onEdit(trip.id)}
                            className="flex items-center gap-2"
                        >
                            <Edit className="w-4 h-4" />
                            Edit
                        </Button>
                    </div>
                    <div className="flex items-center gap-2">
                        {onShare && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => onShare(trip.id)}
                                className="flex items-center gap-2"
                            >
                                <Users className="w-4 h-4" />
                                Share
                            </Button>
                        )}
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onDelete(trip.id)}
                            className="flex items-center gap-2 text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                            <Trash2 className="w-4 h-4" />
                            Delete
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
