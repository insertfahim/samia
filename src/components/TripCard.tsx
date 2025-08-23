"use client";

import React, { useState } from "react";
import {
    MapPin,
    Calendar,
    DollarSign,
    Users,
    Eye,
    Edit,
    Trash2,
    Share2,
    Clock,
    TrendingUp,
    CheckCircle,
    AlertCircle,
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
    const [isHovered, setIsHovered] = useState(false);
    const [showActions, setShowActions] = useState(false);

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
        if (percentage >= 90)
            return {
                color: "text-red-600",
                bg: "bg-red-50",
                icon: AlertCircle,
            };
        if (percentage >= 75)
            return {
                color: "text-yellow-600",
                bg: "bg-yellow-50",
                icon: Clock,
            };
        return {
            color: "text-green-600",
            bg: "bg-green-50",
            icon: CheckCircle,
        };
    };

    const getStatusIcon = () => {
        switch (trip.status) {
            case "PLANNING":
                return <Clock className="w-4 h-4" />;
            case "BOOKED":
                return <CheckCircle className="w-4 h-4" />;
            case "IN_PROGRESS":
                return <TrendingUp className="w-4 h-4" />;
            case "COMPLETED":
                return <CheckCircle className="w-4 h-4" />;
            default:
                return <Clock className="w-4 h-4" />;
        }
    };

    return (
        <div
            className="group relative bg-white rounded-2xl shadow-soft border border-gray-100 overflow-hidden transition-all duration-500 hover:shadow-strong hover:-translate-y-2"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            {/* Gradient Overlay on Hover */}
            <div
                className={`absolute inset-0 bg-gradient-to-br from-blue-50/50 to-purple-50/50 opacity-0 transition-opacity duration-500 ${
                    isHovered ? "opacity-100" : ""
                }`}
            />

            {/* Header with Status */}
            <div className="relative p-6 border-b border-gray-100">
                <div className="flex items-start justify-between mb-4">
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                            {getStatusIcon()}
                            <span
                                className={`px-3 py-1 text-xs font-semibold rounded-full transition-all duration-300 ${getTripStatusColor(
                                    trip.status
                                )}`}
                            >
                                {getTripStatusText(trip.status)}
                            </span>
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 truncate mb-2 group-hover:text-blue-600 transition-colors duration-300">
                            {trip.title}
                        </h3>
                        {trip.description && (
                            <p className="text-sm text-gray-600 line-clamp-2 leading-relaxed">
                                {trip.description}
                            </p>
                        )}
                    </div>
                </div>

                {/* Trip Details with Icons */}
                <div className="space-y-3">
                    <div className="flex items-center gap-3 text-sm text-gray-600 group-hover:text-gray-700 transition-colors duration-300">
                        <div className="p-2 bg-blue-50 rounded-lg group-hover:bg-blue-100 transition-colors duration-300">
                            <MapPin className="w-4 h-4 text-blue-600" />
                        </div>
                        <span className="font-medium">{trip.destination}</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-gray-600 group-hover:text-gray-700 transition-colors duration-300">
                        <div className="p-2 bg-purple-50 rounded-lg group-hover:bg-purple-100 transition-colors duration-300">
                            <Calendar className="w-4 h-4 text-purple-600" />
                        </div>
                        <span className="font-medium">
                            {formatDateRange(trip.startDate, trip.endDate)}
                        </span>
                    </div>
                    {trip.budget && (
                        <div className="flex items-center gap-3 text-sm text-gray-600 group-hover:text-gray-700 transition-colors duration-300">
                            <div className="p-2 bg-green-50 rounded-lg group-hover:bg-green-100 transition-colors duration-300">
                                <DollarSign className="w-4 h-4 text-green-600" />
                            </div>
                            <span className="font-medium">
                                Budget: {formatCurrency(trip.budget)}
                            </span>
                        </div>
                    )}
                </div>
            </div>

            {/* Stats Section */}
            {trip.stats && (
                <div className="px-6 py-4 bg-gradient-to-r from-gray-50 to-blue-50/30">
                    <div className="grid grid-cols-2 gap-4 mb-4">
                        <div className="bg-white rounded-xl p-4 shadow-soft">
                            <div className="flex items-center gap-2 mb-2">
                                <div className="p-1.5 bg-blue-100 rounded-lg">
                                    <CheckCircle className="w-3 h-3 text-blue-600" />
                                </div>
                                <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold">
                                    Packing
                                </p>
                            </div>
                            <p className="text-lg font-bold text-gray-900 mb-2">
                                {trip.stats.packedItems}/{trip.stats.totalItems}
                            </p>
                            {trip.stats.totalItems > 0 && (
                                <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                                    <div
                                        className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full transition-all duration-1000 ease-out"
                                        style={{
                                            width: `${getProgressPercentage()}%`,
                                        }}
                                    />
                                </div>
                            )}
                        </div>
                        <div className="bg-white rounded-xl p-4 shadow-soft">
                            <div className="flex items-center gap-2 mb-2">
                                <div className="p-1.5 bg-green-100 rounded-lg">
                                    <Users className="w-3 h-3 text-green-600" />
                                </div>
                                <p className="text-xs text-gray-500 uppercase tracking-wide font-semibold">
                                    Bookings
                                </p>
                            </div>
                            <p className="text-lg font-bold text-gray-900">
                                {trip.stats.confirmedBookings} confirmed
                            </p>
                        </div>
                    </div>

                    {/* Budget Status */}
                    {trip.budget && trip.stats && (
                        <div className="bg-white rounded-xl p-4 shadow-soft">
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-sm font-semibold text-gray-700">
                                    Budget Progress
                                </span>
                                <span className="text-sm font-bold text-gray-900">
                                    {formatCurrency(trip.stats.totalExpenses)} /{" "}
                                    {formatCurrency(trip.budget)}
                                </span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden mb-2">
                                <div
                                    className={`h-3 rounded-full transition-all duration-1000 ease-out ${
                                        (trip.stats.totalExpenses /
                                            trip.budget) *
                                            100 >=
                                        90
                                            ? "bg-gradient-to-r from-red-500 to-red-600"
                                            : (trip.stats.totalExpenses /
                                                  trip.budget) *
                                                  100 >=
                                              75
                                            ? "bg-gradient-to-r from-yellow-500 to-orange-500"
                                            : "bg-gradient-to-r from-green-500 to-emerald-500"
                                    }`}
                                    style={{
                                        width: `${Math.min(
                                            (trip.stats.totalExpenses /
                                                trip.budget) *
                                                100,
                                            100
                                        )}%`,
                                    }}
                                />
                            </div>
                            <div className="flex items-center gap-2">
                                {getBudgetStatus()?.icon &&
                                    React.createElement(
                                        getBudgetStatus()!.icon,
                                        { className: "w-4 h-4 text-gray-500" }
                                    )}
                                <span className="text-xs text-gray-600">
                                    {Math.round(
                                        (trip.stats.totalExpenses /
                                            trip.budget) *
                                            100
                                    )}
                                    % of budget used
                                </span>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Countdown Section */}
            <div className="px-6 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                        <Clock className="w-4 h-4" />
                    </div>
                    <div>
                        <p className="text-sm font-semibold">
                            {getDaysUntilText()}
                        </p>
                        {daysUntilTrip() > 0 && (
                            <p className="text-xs opacity-90">
                                {daysUntilTrip()} days remaining
                            </p>
                        )}
                    </div>
                </div>
            </div>

            {/* Actions Section */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-100">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Button
                            size="sm"
                            onClick={() => onView(trip.id)}
                            className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-4 py-2 rounded-lg transition-all duration-300 transform hover:scale-105 shadow-medium"
                        >
                            <Eye className="w-4 h-4 mr-1" />
                            View
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onEdit(trip.id)}
                            className="border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-lg transition-all duration-300 transform hover:scale-105"
                        >
                            <Edit className="w-4 h-4 mr-1" />
                            Edit
                        </Button>
                    </div>
                    <div className="flex items-center gap-2">
                        {onShare && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => onShare(trip.id)}
                                className="border-gray-300 hover:bg-gray-50 text-gray-700 px-3 py-2 rounded-lg transition-all duration-300 transform hover:scale-105"
                            >
                                <Share2 className="w-4 h-4" />
                            </Button>
                        )}
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onDelete(trip.id)}
                            className="border-red-200 hover:bg-red-50 text-red-600 hover:text-red-700 px-3 py-2 rounded-lg transition-all duration-300 transform hover:scale-105"
                        >
                            <Trash2 className="w-4 h-4" />
                        </Button>
                    </div>
                </div>
            </div>

            {/* Hover Effect Overlay */}
            <div
                className={`absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 opacity-0 transition-opacity duration-500 pointer-events-none ${
                    isHovered ? "opacity-100" : ""
                }`}
            />
        </div>
    );
}
