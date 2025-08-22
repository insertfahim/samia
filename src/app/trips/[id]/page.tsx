"use client";

import { useSession } from "next-auth/react";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
    ArrowLeft,
    Edit,
    Trash2,
    Share,
    MapPin,
    Calendar,
    DollarSign,
    Users,
} from "lucide-react";
import PackingChecklist from "@/components/PackingChecklist";
import BudgetTracker from "@/components/BudgetTracker";
import TripForm from "@/components/TripForm";
import {
    formatDate,
    formatDateRange,
    formatCurrency,
    getTripStatusColor,
    getTripStatusText,
} from "@/lib/travel-utils";

interface Trip {
    id: string;
    title: string;
    description: string | null;
    destination: string;
    startDate: string;
    endDate: string;
    status: string;
    budget: number | null;
    notes: string | null;
    stats: {
        totalExpenses: number;
        packedItems: number;
        totalItems: number;
        confirmedBookings: number;
        budgetRemaining: number | null;
    };
    expenses: Array<{
        id: string;
        category: string;
        amount: number;
        currency: string;
        description: string | null;
        date: string;
        receipt: string | null;
    }>;
    packingItems: Array<{
        id: string;
        item: string;
        category: string;
        isPacked: boolean;
        isEssential: boolean;
        notes: string | null;
    }>;
    hotelBookings: Array<{
        id: string;
        hotelName: string;
        address: string | null;
        checkInDate: string;
        checkOutDate: string;
        roomType: string | null;
        price: number | null;
        currency: string;
        confirmationCode: string | null;
        bookingStatus: string;
        contactInfo: string | null;
        notes: string | null;
    }>;
    transportBookings: Array<{
        id: string;
        type: string;
        provider: string | null;
        departureLocation: string;
        arrivalLocation: string;
        departureDate: string;
        arrivalDate: string | null;
        seatNumber: string | null;
        price: number | null;
        currency: string;
        confirmationCode: string | null;
        bookingStatus: string;
        notes: string | null;
    }>;
}

export default function TripDetailPage() {
    const { data: session, status } = useSession();
    const params = useParams();
    const router = useRouter();
    const tripId = params.id as string;

    const [trip, setTrip] = useState<Trip | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [showEditForm, setShowEditForm] = useState(false);
    const [activeTab, setActiveTab] = useState("overview");

    useEffect(() => {
        if (session?.user?.email && tripId) {
            fetchTripDetails();
        }
    }, [session, tripId]);

    const fetchTripDetails = async () => {
        try {
            const response = await fetch(`/api/trips/${tripId}`);
            if (response.ok) {
                const data = await response.json();
                setTrip(data.trip);
            } else {
                router.push("/");
            }
        } catch (error) {
            console.error("Error fetching trip details:", error);
            router.push("/");
        } finally {
            setIsLoading(false);
        }
    };

    const handleUpdateTrip = async (tripData: any) => {
        try {
            const response = await fetch(`/api/trips/${tripId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(tripData),
            });

            if (response.ok) {
                const updatedTrip = await response.json();
                setTrip(updatedTrip.trip);
                setShowEditForm(false);
            }
        } catch (error) {
            console.error("Error updating trip:", error);
        }
    };

    const handleDeleteTrip = async () => {
        if (
            !confirm(
                "Are you sure you want to delete this trip? This action cannot be undone."
            )
        ) {
            return;
        }

        try {
            const response = await fetch(`/api/trips/${tripId}`, {
                method: "DELETE",
            });

            if (response.ok) {
                router.push("/");
            }
        } catch (error) {
            console.error("Error deleting trip:", error);
        }
    };

    const handlePackingItemToggle = async (
        itemId: string,
        isPacked: boolean
    ) => {
        try {
            const response = await fetch(
                `/api/trips/${tripId}/packing/${itemId}`,
                {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ isPacked }),
                }
            );

            if (response.ok) {
                await fetchTripDetails(); // Refresh trip data
            }
        } catch (error) {
            console.error("Error updating packing item:", error);
        }
    };

    const handlePackingItemUpdate = async (itemId: string, updates: any) => {
        try {
            const response = await fetch(
                `/api/trips/${tripId}/packing/${itemId}`,
                {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(updates),
                }
            );

            if (response.ok) {
                await fetchTripDetails(); // Refresh trip data
            }
        } catch (error) {
            console.error("Error updating packing item:", error);
        }
    };

    const handlePackingItemDelete = async (itemId: string) => {
        try {
            const response = await fetch(
                `/api/trips/${tripId}/packing/${itemId}`,
                {
                    method: "DELETE",
                }
            );

            if (response.ok) {
                await fetchTripDetails(); // Refresh trip data
            }
        } catch (error) {
            console.error("Error deleting packing item:", error);
        }
    };

    const handlePackingItemAdd = async (item: any) => {
        try {
            const response = await fetch(`/api/trips/${tripId}/packing`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(item),
            });

            if (response.ok) {
                await fetchTripDetails(); // Refresh trip data
            }
        } catch (error) {
            console.error("Error adding packing item:", error);
        }
    };

    const handleExpenseAdd = async (expense: any) => {
        try {
            const response = await fetch(`/api/trips/${tripId}/expenses`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(expense),
            });

            if (response.ok) {
                await fetchTripDetails(); // Refresh trip data
            }
        } catch (error) {
            console.error("Error adding expense:", error);
        }
    };

    const handleExpenseUpdate = async (expenseId: string, updates: any) => {
        try {
            const response = await fetch(
                `/api/trips/${tripId}/expenses/${expenseId}`,
                {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(updates),
                }
            );

            if (response.ok) {
                await fetchTripDetails(); // Refresh trip data
            }
        } catch (error) {
            console.error("Error updating expense:", error);
        }
    };

    const handleExpenseDelete = async (expenseId: string) => {
        try {
            const response = await fetch(
                `/api/trips/${tripId}/expenses/${expenseId}`,
                {
                    method: "DELETE",
                }
            );

            if (response.ok) {
                await fetchTripDetails(); // Refresh trip data
            }
        } catch (error) {
            console.error("Error deleting expense:", error);
        }
    };

    if (status === "loading" || isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-lg">Loading...</div>
            </div>
        );
    }

    if (!session) {
        router.push("/");
        return null;
    }

    if (!trip) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-xl font-semibold text-gray-900 mb-2">
                        Trip not found
                    </h2>
                    <p className="text-gray-600 mb-4">
                        The trip you're looking for doesn't exist or you don't
                        have access to it.
                    </p>
                    <Button onClick={() => router.push("/")}>
                        Back to Dashboard
                    </Button>
                </div>
            </div>
        );
    }

    const tabs = [
        { id: "overview", label: "Overview" },
        { id: "packing", label: "Packing" },
        { id: "budget", label: "Budget" },
        { id: "bookings", label: "Bookings" },
    ];

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white shadow-sm border-b">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center space-x-4">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => router.push("/")}
                                className="flex items-center gap-2"
                            >
                                <ArrowLeft className="w-4 h-4" />
                                Back
                            </Button>
                            <div>
                                <h1 className="text-xl font-bold text-gray-900">
                                    {trip.title}
                                </h1>
                                <p className="text-sm text-gray-500">
                                    {trip.destination}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center space-x-2">
                            <span
                                className={`px-2 py-1 text-xs font-medium rounded-full ${getTripStatusColor(
                                    trip.status
                                )}`}
                            >
                                {getTripStatusText(trip.status)}
                            </span>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setShowEditForm(true)}
                                className="flex items-center gap-2"
                            >
                                <Edit className="w-4 h-4" />
                                Edit
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                className="flex items-center gap-2"
                            >
                                <Share className="w-4 h-4" />
                                Share
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleDeleteTrip}
                                className="flex items-center gap-2 text-red-600 hover:text-red-700"
                            >
                                <Trash2 className="w-4 h-4" />
                                Delete
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Navigation Tabs */}
            <div className="bg-white border-b">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <nav className="flex space-x-8">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                                    activeTab === tab.id
                                        ? "border-blue-500 text-blue-600"
                                        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </nav>
                </div>
            </div>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
                {/* Trip Edit Form */}
                {showEditForm && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                        <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                            <TripForm
                                trip={trip}
                                onSave={handleUpdateTrip}
                                onCancel={() => setShowEditForm(false)}
                            />
                        </div>
                    </div>
                )}

                {/* Tab Content */}
                {activeTab === "overview" && (
                    <div className="space-y-6">
                        {/* Trip Overview */}
                        <div className="bg-white rounded-lg shadow-sm border p-6">
                            <h2 className="text-lg font-medium text-gray-900 mb-4">
                                Trip Overview
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <div>
                                        <h3 className="font-medium text-gray-900">
                                            Description
                                        </h3>
                                        <p className="text-gray-600 mt-1">
                                            {trip.description ||
                                                "No description provided"}
                                        </p>
                                    </div>
                                    <div>
                                        <h3 className="font-medium text-gray-900">
                                            Dates
                                        </h3>
                                        <p className="text-gray-600 mt-1">
                                            {formatDateRange(
                                                trip.startDate,
                                                trip.endDate
                                            )}
                                        </p>
                                    </div>
                                    <div>
                                        <h3 className="font-medium text-gray-900">
                                            Budget
                                        </h3>
                                        <p className="text-gray-600 mt-1">
                                            {trip.budget
                                                ? formatCurrency(trip.budget)
                                                : "Not set"}
                                        </p>
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <div>
                                        <h3 className="font-medium text-gray-900">
                                            Quick Stats
                                        </h3>
                                        <div className="mt-2 space-y-2">
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">
                                                    Packing Progress
                                                </span>
                                                <span className="font-medium">
                                                    {trip.stats.packedItems}/
                                                    {trip.stats.totalItems}{" "}
                                                    items
                                                </span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">
                                                    Total Spent
                                                </span>
                                                <span className="font-medium">
                                                    {formatCurrency(
                                                        trip.stats.totalExpenses
                                                    )}
                                                </span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">
                                                    Confirmed Bookings
                                                </span>
                                                <span className="font-medium">
                                                    {
                                                        trip.stats
                                                            .confirmedBookings
                                                    }
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    {trip.notes && (
                                        <div>
                                            <h3 className="font-medium text-gray-900">
                                                Notes
                                            </h3>
                                            <p className="text-gray-600 mt-1">
                                                {trip.notes}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Recent Activity */}
                        <div className="bg-white rounded-lg shadow-sm border p-6">
                            <h2 className="text-lg font-medium text-gray-900 mb-4">
                                Recent Activity
                            </h2>
                            <div className="text-center py-8">
                                <p className="text-gray-500">
                                    No recent activity
                                </p>
                                <p className="text-sm text-gray-400 mt-2">
                                    Start by adding items to your packing list
                                    or tracking expenses!
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === "packing" && (
                    <PackingChecklist
                        tripId={tripId}
                        items={trip.packingItems}
                        onItemToggle={handlePackingItemToggle}
                        onItemUpdate={handlePackingItemUpdate}
                        onItemDelete={handlePackingItemDelete}
                        onItemAdd={handlePackingItemAdd}
                    />
                )}

                {activeTab === "budget" && (
                    <BudgetTracker
                        tripId={tripId}
                        expenses={trip.expenses}
                        totalBudget={trip.budget}
                        onExpenseAdd={handleExpenseAdd}
                        onExpenseUpdate={handleExpenseUpdate}
                        onExpenseDelete={handleExpenseDelete}
                    />
                )}

                {activeTab === "bookings" && (
                    <div className="space-y-6">
                        {/* Hotel Bookings */}
                        <div className="bg-white rounded-lg shadow-sm border p-6">
                            <h2 className="text-lg font-medium text-gray-900 mb-4">
                                Hotel Bookings
                            </h2>
                            {trip.hotelBookings.length === 0 ? (
                                <div className="text-center py-8">
                                    <p className="text-gray-500">
                                        No hotel bookings yet
                                    </p>
                                    <p className="text-sm text-gray-400 mt-2">
                                        Add your hotel reservations to keep
                                        track of your accommodation
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {trip.hotelBookings.map((booking) => (
                                        <div
                                            key={booking.id}
                                            className="border border-gray-200 rounded-lg p-4"
                                        >
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <h3 className="font-medium text-gray-900">
                                                        {booking.hotelName}
                                                    </h3>
                                                    {booking.address && (
                                                        <p className="text-sm text-gray-600">
                                                            {booking.address}
                                                        </p>
                                                    )}
                                                    <p className="text-sm text-gray-500">
                                                        {formatDate(
                                                            booking.checkInDate
                                                        )}{" "}
                                                        -{" "}
                                                        {formatDate(
                                                            booking.checkOutDate
                                                        )}
                                                    </p>
                                                </div>
                                                <div className="text-right">
                                                    {booking.price && (
                                                        <p className="font-medium text-gray-900">
                                                            {formatCurrency(
                                                                booking.price,
                                                                booking.currency
                                                            )}
                                                        </p>
                                                    )}
                                                    <span
                                                        className={`px-2 py-1 text-xs font-medium rounded-full ${
                                                            booking.bookingStatus ===
                                                            "CONFIRMED"
                                                                ? "bg-green-100 text-green-800"
                                                                : "bg-yellow-100 text-yellow-800"
                                                        }`}
                                                    >
                                                        {booking.bookingStatus}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Transport Bookings */}
                        <div className="bg-white rounded-lg shadow-sm border p-6">
                            <h2 className="text-lg font-medium text-gray-900 mb-4">
                                Transport Bookings
                            </h2>
                            {trip.transportBookings.length === 0 ? (
                                <div className="text-center py-8">
                                    <p className="text-gray-500">
                                        No transport bookings yet
                                    </p>
                                    <p className="text-sm text-gray-400 mt-2">
                                        Add your flight, train, or other
                                        transport reservations
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {trip.transportBookings.map((booking) => (
                                        <div
                                            key={booking.id}
                                            className="border border-gray-200 rounded-lg p-4"
                                        >
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <h3 className="font-medium text-gray-900">
                                                        {booking.type} -{" "}
                                                        {booking.provider ||
                                                            "Unknown Provider"}
                                                    </h3>
                                                    <p className="text-sm text-gray-600">
                                                        {
                                                            booking.departureLocation
                                                        }{" "}
                                                        →{" "}
                                                        {
                                                            booking.arrivalLocation
                                                        }
                                                    </p>
                                                    <p className="text-sm text-gray-500">
                                                        {formatDate(
                                                            booking.departureDate
                                                        )}
                                                        {booking.arrivalDate &&
                                                            ` - ${formatDate(
                                                                booking.arrivalDate
                                                            )}`}
                                                    </p>
                                                </div>
                                                <div className="text-right">
                                                    {booking.price && (
                                                        <p className="font-medium text-gray-900">
                                                            {formatCurrency(
                                                                booking.price,
                                                                booking.currency
                                                            )}
                                                        </p>
                                                    )}
                                                    <span
                                                        className={`px-2 py-1 text-xs font-medium rounded-full ${
                                                            booking.bookingStatus ===
                                                            "CONFIRMED"
                                                                ? "bg-green-100 text-green-800"
                                                                : "bg-yellow-100 text-yellow-800"
                                                        }`}
                                                    >
                                                        {booking.bookingStatus}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
