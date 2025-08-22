"use client";

import { useSession, signIn, signOut } from "next-auth/react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
    PlusIcon,
    MapPinIcon,
    CalendarIcon,
    CreditCardIcon,
    User,
    Settings,
    LogOut,
    Lightbulb,
    Users,
    MapPin,
    BookOpen,
} from "lucide-react";
import TripCard from "@/components/TripCard";
import TripForm from "@/components/TripForm";
import ProfileForm from "@/components/ProfileForm";
import PackingChecklist from "@/components/PackingChecklist";
import BudgetTracker from "@/components/BudgetTracker";
import { formatCurrency, formatDate } from "@/lib/travel-utils";

interface Trip {
    id: string;
    title: string;
    description: string | null;
    destination: string;
    startDate: string;
    endDate: string;
    status: string;
    budget: number | null;
    stats: {
        totalExpenses: number;
        packedItems: number;
        totalItems: number;
        confirmedBookings: number;
    };
}

interface UserProfile {
    id: string;
    name: string | null;
    email: string;
    image: string | null;
    bio: string | null;
    profile?: {
        travelInterests: string[] | null;
        travelStyle: string | null;
        languages: string[] | null;
        profileVisibility: string;
    } | null;
    tripsCompleted: number;
}

export default function HomePage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [trips, setTrips] = useState<Trip[]>([]);
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [showTripForm, setShowTripForm] = useState(false);
    const [showProfileForm, setShowProfileForm] = useState(false);
    const [editingTrip, setEditingTrip] = useState<Trip | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    // Fetch user profile and trips on component mount
    useEffect(() => {
        if (session?.user?.email) {
            fetchUserProfile();
            fetchTrips();
        }
    }, [session]);

    const fetchUserProfile = async () => {
        try {
            const response = await fetch("/api/profile");
            if (response.ok) {
                const data = await response.json();
                setUserProfile(data.user);
            }
        } catch (error) {
            console.error("Error fetching user profile:", error);
        }
    };

    const fetchTrips = async () => {
        try {
            const response = await fetch("/api/trips");
            if (response.ok) {
                const data = await response.json();
                setTrips(data.trips);
            }
        } catch (error) {
            console.error("Error fetching trips:", error);
        }
    };

    const handleCreateTrip = async (tripData: any) => {
        setIsLoading(true);
        try {
            const response = await fetch("/api/trips", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(tripData),
            });

            if (response.ok) {
                const newTrip = await response.json();
                setTrips((prev) => [newTrip.trip, ...prev]);
                setShowTripForm(false);
            }
        } catch (error) {
            console.error("Error creating trip:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleUpdateTrip = async (tripData: any) => {
        if (!editingTrip) return;

        setIsLoading(true);
        try {
            const response = await fetch(`/api/trips/${editingTrip.id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(tripData),
            });

            if (response.ok) {
                const updatedTrip = await response.json();
                setTrips((prev) =>
                    prev.map((trip) =>
                        trip.id === editingTrip.id ? updatedTrip.trip : trip
                    )
                );
                setEditingTrip(null);
            }
        } catch (error) {
            console.error("Error updating trip:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleDeleteTrip = async (tripId: string) => {
        if (!confirm("Are you sure you want to delete this trip?")) return;

        try {
            const response = await fetch(`/api/trips/${tripId}`, {
                method: "DELETE",
            });

            if (response.ok) {
                setTrips((prev) => prev.filter((trip) => trip.id !== tripId));
            }
        } catch (error) {
            console.error("Error deleting trip:", error);
        }
    };

    const handleUpdateProfile = async (profileData: any) => {
        setIsLoading(true);
        try {
            const response = await fetch("/api/profile", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(profileData),
            });

            if (response.ok) {
                const data = await response.json();
                setUserProfile(data.user);
                setShowProfileForm(false);
            }
        } catch (error) {
            console.error("Error updating profile:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleViewTrip = (tripId: string) => {
        router.push(`/trips/${tripId}`);
    };

    const handleEditTrip = (tripId: string) => {
        const trip = trips.find((t) => t.id === tripId);
        if (trip) {
            setEditingTrip(trip);
        }
    };

    // Calculate dashboard stats
    const activeTrips = trips.filter((trip) =>
        ["PLANNING", "BOOKED", "IN_PROGRESS"].includes(trip.status)
    ).length;

    const totalBudget = trips.reduce(
        (sum, trip) => sum + (trip.budget || 0),
        0
    );
    const totalExpenses = trips.reduce(
        (sum, trip) => sum + trip.stats.totalExpenses,
        0
    );

    const upcomingTrips = trips.filter((trip) => {
        const startDate = new Date(trip.startDate);
        const today = new Date();
        return (
            startDate > today && ["PLANNING", "BOOKED"].includes(trip.status)
        );
    }).length;

    if (status === "loading") {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-lg">Loading...</div>
            </div>
        );
    }

    if (!session) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="max-w-md w-full space-y-8 p-6 bg-white rounded-lg shadow-md">
                    <div className="text-center">
                        <h1 className="text-3xl font-bold text-gray-900 mb-4">
                            Welcome to TravelPlan
                        </h1>
                        <p className="text-gray-600 mb-6">
                            Your personal travel planning companion with
                            comprehensive trip management.
                        </p>

                        {/* Demo Account Info */}
                        <div className="bg-blue-50 border border-blue-200 rounded-md p-4 mb-6">
                            <h3 className="text-sm font-medium text-blue-800 mb-2">
                                🚀 Try the Demo Account
                            </h3>
                            <div className="text-sm text-blue-700 space-y-1">
                                <p>
                                    <strong>Email:</strong> demo@example.com
                                </p>
                                <p>
                                    <strong>Password:</strong> demo123
                                </p>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <Button onClick={() => signIn()} className="w-full">
                                Sign In
                            </Button>
                            <a
                                href="/auth/signup"
                                className="block w-full text-center py-2 px-4 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                            >
                                Create New Account
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Navigation */}
            <nav className="bg-white shadow-sm border-b">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex items-center">
                            <h1 className="text-xl font-bold text-gray-900">
                                TravelPlan
                            </h1>
                        </div>

                        <div className="flex items-center space-x-4">
                            <div className="flex items-center space-x-2">
                                {userProfile?.image ? (
                                    <img
                                        src={userProfile.image}
                                        alt="Profile"
                                        className="w-8 h-8 rounded-full"
                                    />
                                ) : (
                                    <User className="w-8 h-8 text-gray-400" />
                                )}
                                <span className="text-sm text-gray-700">
                                    Welcome,{" "}
                                    {userProfile?.name || session.user?.name}
                                </span>
                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setShowProfileForm(true)}
                                className="flex items-center gap-2"
                            >
                                <Settings className="w-4 h-4" />
                                Profile
                            </Button>
                            <Button
                                onClick={() => signOut()}
                                variant="outline"
                                size="sm"
                                className="flex items-center gap-2"
                            >
                                <LogOut className="w-4 h-4" />
                                Sign Out
                            </Button>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-2">
                                Dashboard
                            </h2>
                            <p className="text-gray-600">
                                Manage your trips and travel plans
                            </p>
                        </div>
                        <Button
                            onClick={() => setShowTripForm(true)}
                            className="flex items-center gap-2"
                        >
                            <PlusIcon className="w-4 h-4" />
                            Create New Trip
                        </Button>
                    </div>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white p-6 rounded-lg shadow-sm border">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">
                                    Active Trips
                                </p>
                                <p className="text-2xl font-bold text-gray-900">
                                    {activeTrips}
                                </p>
                            </div>
                            <MapPinIcon className="w-8 h-8 text-blue-500" />
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-lg shadow-sm border">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">
                                    Total Budget
                                </p>
                                <p className="text-2xl font-bold text-gray-900">
                                    {formatCurrency(totalBudget)}
                                </p>
                            </div>
                            <CreditCardIcon className="w-8 h-8 text-green-500" />
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-lg shadow-sm border">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">
                                    Total Spent
                                </p>
                                <p className="text-2xl font-bold text-gray-900">
                                    {formatCurrency(totalExpenses)}
                                </p>
                            </div>
                            <CreditCardIcon className="w-8 h-8 text-red-500" />
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-lg shadow-sm border">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">
                                    Upcoming
                                </p>
                                <p className="text-2xl font-bold text-gray-900">
                                    {upcomingTrips}
                                </p>
                            </div>
                            <CalendarIcon className="w-8 h-8 text-purple-500" />
                        </div>
                    </div>
                </div>

                {/* Feature Navigation */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    <Button
                        variant="outline"
                        className="h-24 flex flex-col items-center justify-center gap-2 hover:bg-blue-50"
                        onClick={() => router.push("/suggestions")}
                    >
                        <Lightbulb className="w-6 h-6 text-blue-500" />
                        <span className="font-medium">Trip Suggestions</span>
                        <span className="text-xs text-gray-500">
                            AI-powered recommendations
                        </span>
                    </Button>

                    <Button
                        variant="outline"
                        className="h-24 flex flex-col items-center justify-center gap-2 hover:bg-green-50"
                        onClick={() => router.push("/tripmates")}
                    >
                        <Users className="w-6 h-6 text-green-500" />
                        <span className="font-medium">Find Tripmates</span>
                        <span className="text-xs text-gray-500">
                            Connect with travelers
                        </span>
                    </Button>

                    <Button
                        variant="outline"
                        className="h-24 flex flex-col items-center justify-center gap-2 hover:bg-purple-50"
                        onClick={() => router.push("/destinations")}
                    >
                        <MapPin className="w-6 h-6 text-purple-500" />
                        <span className="font-medium">
                            Popular Destinations
                        </span>
                        <span className="text-xs text-gray-500">
                            Discover trending places
                        </span>
                    </Button>

                    <Button
                        variant="outline"
                        className="h-24 flex flex-col items-center justify-center gap-2 hover:bg-orange-50"
                        onClick={() => router.push("/tips")}
                    >
                        <BookOpen className="w-6 h-6 text-orange-500" />
                        <span className="font-medium">Travel Tips</span>
                        <span className="text-xs text-gray-500">
                            Expert advice & insights
                        </span>
                    </Button>
                </div>

                {/* Trip Management */}
                {showTripForm && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                        <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                            <TripForm
                                trip={editingTrip || undefined}
                                onSave={
                                    editingTrip
                                        ? handleUpdateTrip
                                        : handleCreateTrip
                                }
                                onCancel={() => {
                                    setShowTripForm(false);
                                    setEditingTrip(null);
                                }}
                            />
                        </div>
                    </div>
                )}

                {/* Profile Form */}
                {showProfileForm && userProfile && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                        <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                            <ProfileForm
                                user={userProfile}
                                onSave={handleUpdateProfile}
                                onCancel={() => setShowProfileForm(false)}
                            />
                        </div>
                    </div>
                )}

                {/* Trips Grid */}
                <div className="mb-8">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">
                        Your Trips
                    </h3>
                    {trips.length === 0 ? (
                        <div className="bg-white rounded-lg shadow-sm border p-8 text-center">
                            <MapPinIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-gray-900 mb-2">
                                No trips yet
                            </h3>
                            <p className="text-gray-500 mb-4">
                                Start planning your next adventure by creating
                                your first trip!
                            </p>
                            <Button
                                onClick={() => setShowTripForm(true)}
                                className="flex items-center gap-2"
                            >
                                <PlusIcon className="w-4 h-4" />
                                Create Your First Trip
                            </Button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {trips.map((trip) => (
                                <TripCard
                                    key={trip.id}
                                    trip={trip}
                                    onView={handleViewTrip}
                                    onEdit={handleEditTrip}
                                    onDelete={handleDeleteTrip}
                                />
                            ))}
                        </div>
                    )}
                </div>

                {/* Recent Activity */}
                <div className="bg-white rounded-lg shadow-sm border">
                    <div className="p-6">
                        <h3 className="text-lg font-medium text-gray-900 mb-4">
                            Recent Activity
                        </h3>
                        <div className="text-center py-8">
                            <p className="text-gray-500">No recent activity</p>
                            <p className="text-sm text-gray-400 mt-2">
                                Start by creating your first trip!
                            </p>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
