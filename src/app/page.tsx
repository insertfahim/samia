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
    Settings,
    LogOut,
    Lightbulb,
    Users,
    User,
    MapPin,
    BookOpen,
    Plane,
    Hotel,
    Briefcase,
    Globe,
    Shield,
    Zap,
    ArrowRight,
    Star,
    CheckCircle,
} from "lucide-react";
import TripCard from "@/components/TripCard";
import TripForm from "@/components/TripForm";
import ProfileForm from "@/components/ProfileForm";
import { formatCurrency } from "@/lib/travel-utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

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
    media: { url: string }[];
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

type TripFormData = Omit<Trip, "id" | "stats" | "media">;

export default function HomePage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [trips, setTrips] = useState<Trip[]>([]);
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [showTripForm, setShowTripForm] = useState(false);
    const [showProfileForm, setShowProfileForm] = useState(false);
    const [editingTrip, setEditingTrip] = useState<Trip | null>(null);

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

    const handleSaveTrip = async (tripData: TripFormData) => {
        try {
            const url = editingTrip
                ? `/api/trips/${editingTrip.id}`
                : "/api/trips";
            const method = editingTrip ? "PUT" : "POST";

            const response = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(tripData),
            });

            if (response.ok) {
                const result = await response.json();
                if (editingTrip) {
                    setTrips((prev) =>
                        prev.map((trip) =>
                            trip.id === editingTrip.id ? result.trip : trip
                        )
                    );
                } else {
                    setTrips((prev) => [result.trip, ...prev]);
                }
                setShowTripForm(false);
                setEditingTrip(null);
            }
        } catch (error) {
            console.error(`Error saving trip:`, error);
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

    const handleUpdateProfile = async (profileData: Partial<UserProfile>) => {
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
        }
    };

    const handleViewTrip = (tripId: string) => {
        router.push(`/trips/${tripId}`);
    };

    const handleEditTrip = (tripId: string) => {
        const trip = trips.find((t) => t.id === tripId);
        if (trip) {
            setEditingTrip(trip);
            setShowTripForm(true);
        }
    };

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
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
                <div className="text-lg font-semibold animate-pulse">
                    Loading...
                </div>
            </div>
        );
    }

    if (!session) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
                {/* Animated Background Elements */}
                <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
                    <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
                    <div className="absolute top-40 left-40 w-80 h-80 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
                </div>

                {/* Header */}
                <header className="relative bg-white/10 backdrop-blur-md border-b border-white/20 sticky top-0 z-40">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex justify-between items-center h-16">
                            <div className="flex items-center space-x-3">
                                <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl">
                                    <Globe className="w-6 h-6 text-white" />
                                </div>
                                <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">
                                    TravelPlan
                                </h1>
                            </div>
                            <div className="flex items-center space-x-4">
                                <Button
                                    variant="ghost"
                                    onClick={() => router.push("/auth/signin")}
                                    className="text-white hover:bg-white/20 transition-all duration-300"
                                >
                                    Sign In
                                </Button>
                                <Button
                                    onClick={() => router.push("/auth/signup")}
                                    className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-2 rounded-full transition-all duration-300 transform hover:scale-105 shadow-lg"
                                >
                                    Get Started
                                </Button>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Hero Section */}
                <main className="relative">
                    <section className="relative py-32 px-4 sm:px-6 lg:px-8">
                        <div className="max-w-7xl mx-auto text-center">
                            <div className="mb-8">
                                <div className="inline-flex items-center px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full border border-white/20 mb-6">
                                    <Star className="w-4 h-4 text-yellow-400 mr-2" />
                                    <span className="text-white/90 text-sm font-medium">
                                        Trusted by 10,000+ travelers worldwide
                                    </span>
                                </div>
                            </div>
                            <h1 className="text-6xl md:text-7xl font-bold text-white mb-8 leading-tight">
                                Plan Your Perfect
                                <span className="block bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                                    Adventure
                                </span>
                            </h1>
                            <p className="text-xl md:text-2xl text-white/80 mb-12 max-w-4xl mx-auto leading-relaxed">
                                The ultimate travel planning companion. Create
                                stunning itineraries, track expenses, find
                                travel companions, and discover amazing
                                destinations all in one beautiful platform.
                            </p>
                            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
                                <Button
                                    size="lg"
                                    onClick={() => router.push("/auth/signup")}
                                    className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white text-lg px-8 py-4 rounded-full transition-all duration-300 transform hover:scale-105 shadow-2xl group"
                                >
                                    Start Planning Free
                                    <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                                </Button>
                                <Button
                                    variant="outline"
                                    size="lg"
                                    onClick={() => router.push("/auth/signin")}
                                    className="text-white border-white/30 hover:bg-white/10 text-lg px-8 py-4 rounded-full transition-all duration-300 backdrop-blur-sm bg-transparent"
                                >
                                    Sign In
                                </Button>
                            </div>
                        </div>
                    </section>

                    {/* Features Section */}
                    <section className="relative py-32 px-4 sm:px-6 lg:px-8 bg-white/5 backdrop-blur-sm">
                        <div className="max-w-7xl mx-auto">
                            <div className="text-center mb-20">
                                <h2 className="text-5xl font-bold text-white mb-6">
                                    Everything You Need
                                </h2>
                                <p className="text-xl text-white/70 max-w-3xl mx-auto">
                                    From initial inspiration to final booking,
                                    we've got you covered with powerful features
                                </p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                {/* Trip Management */}
                                <Card className="p-8 bg-white/10 backdrop-blur-md border-white/20 hover:bg-white/20 transition-all duration-300 transform hover:-translate-y-2 group">
                                    <div className="flex items-center mb-6">
                                        <div className="p-4 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl group-hover:scale-110 transition-transform duration-300">
                                            <MapPin className="w-8 h-8 text-white" />
                                        </div>
                                        <h3 className="text-2xl font-bold text-white ml-4">
                                            Trip Management
                                        </h3>
                                    </div>
                                    <p className="text-white/70 text-lg leading-relaxed">
                                        Create detailed itineraries, organize
                                        activities, and keep all your travel
                                        plans in one place with our intuitive
                                        interface.
                                    </p>
                                </Card>

                                {/* Budget Tracking */}
                                <Card className="p-8 bg-white/10 backdrop-blur-md border-white/20 hover:bg-white/20 transition-all duration-300 transform hover:-translate-y-2 group">
                                    <div className="flex items-center mb-6">
                                        <div className="p-4 bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl group-hover:scale-110 transition-transform duration-300">
                                            <CreditCardIcon className="w-8 h-8 text-white" />
                                        </div>
                                        <h3 className="text-2xl font-bold text-white ml-4">
                                            Budget Tracking
                                        </h3>
                                    </div>
                                    <p className="text-white/70 text-lg leading-relaxed">
                                        Monitor expenses, set budgets, and track
                                        spending with real-time analytics to
                                        keep your travel costs under control.
                                    </p>
                                </Card>

                                {/* Packing Lists */}
                                <Card className="p-8 bg-white/10 backdrop-blur-md border-white/20 hover:bg-white/20 transition-all duration-300 transform hover:-translate-y-2 group">
                                    <div className="flex items-center mb-6">
                                        <div className="p-4 bg-gradient-to-r from-purple-500 to-pink-600 rounded-2xl group-hover:scale-110 transition-transform duration-300">
                                            <Briefcase className="w-8 h-8 text-white" />
                                        </div>
                                        <h3 className="text-2xl font-bold text-white ml-4">
                                            Packing Lists
                                        </h3>
                                    </div>
                                    <p className="text-white/70 text-lg leading-relaxed">
                                        Create customizable packing checklists
                                        with smart suggestions and never forget
                                        essential items again.
                                    </p>
                                </Card>

                                {/* Booking Management */}
                                <Card className="p-8 bg-white/10 backdrop-blur-md border-white/20 hover:bg-white/20 transition-all duration-300 transform hover:-translate-y-2 group">
                                    <div className="flex items-center mb-6">
                                        <div className="p-4 bg-gradient-to-r from-orange-500 to-red-600 rounded-2xl group-hover:scale-110 transition-transform duration-300">
                                            <Hotel className="w-8 h-8 text-white" />
                                        </div>
                                        <h3 className="text-2xl font-bold text-white ml-4">
                                            Booking Management
                                        </h3>
                                    </div>
                                    <p className="text-white/70 text-lg leading-relaxed">
                                        Store and organize all your hotel,
                                        flight, and transport booking
                                        information in one centralized location.
                                    </p>
                                </Card>

                                {/* Trip Sharing */}
                                <Card className="p-8 bg-white/10 backdrop-blur-md border-white/20 hover:bg-white/20 transition-all duration-300 transform hover:-translate-y-2 group">
                                    <div className="flex items-center mb-6">
                                        <div className="p-4 bg-gradient-to-r from-red-500 to-pink-600 rounded-2xl group-hover:scale-110 transition-transform duration-300">
                                            <Users className="w-8 h-8 text-white" />
                                        </div>
                                        <h3 className="text-2xl font-bold text-white ml-4">
                                            Trip Sharing
                                        </h3>
                                    </div>
                                    <p className="text-white/70 text-lg leading-relaxed">
                                        Share your trip details with friends and
                                        family using beautiful public links with
                                        real-time updates.
                                    </p>
                                </Card>

                                {/* AI Suggestions */}
                                <Card className="p-8 bg-white/10 backdrop-blur-md border-white/20 hover:bg-white/20 transition-all duration-300 transform hover:-translate-y-2 group">
                                    <div className="flex items-center mb-6">
                                        <div className="p-4 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl group-hover:scale-110 transition-transform duration-300">
                                            <Lightbulb className="w-8 h-8 text-white" />
                                        </div>
                                        <h3 className="text-2xl font-bold text-white ml-4">
                                            AI Suggestions
                                        </h3>
                                    </div>
                                    <p className="text-white/70 text-lg leading-relaxed">
                                        Get personalized destination
                                        recommendations and travel tips powered
                                        by advanced AI technology.
                                    </p>
                                </Card>
                            </div>
                        </div>
                    </section>

                    {/* Advanced Features */}
                    <section className="relative py-32 px-4 sm:px-6 lg:px-8">
                        <div className="max-w-7xl mx-auto">
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                                <div>
                                    <h2 className="text-5xl font-bold text-white mb-8">
                                        Advanced Features for Serious Travelers
                                    </h2>
                                    <div className="space-y-8">
                                        <div className="flex items-start group">
                                            <div className="p-3 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl mr-6 group-hover:scale-110 transition-transform duration-300">
                                                <Zap className="w-6 h-6 text-white" />
                                            </div>
                                            <div>
                                                <h3 className="text-2xl font-bold text-white mb-3">
                                                    Tripmate Matching
                                                </h3>
                                                <p className="text-white/70 text-lg leading-relaxed">
                                                    Find travel companions with
                                                    similar interests and travel
                                                    styles using our intelligent
                                                    matching algorithm.
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-start group">
                                            <div className="p-3 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl mr-6 group-hover:scale-110 transition-transform duration-300">
                                                <Globe className="w-6 h-6 text-white" />
                                            </div>
                                            <div>
                                                <h3 className="text-2xl font-bold text-white mb-3">
                                                    Popular Destinations
                                                </h3>
                                                <p className="text-white/70 text-lg leading-relaxed">
                                                    Discover trending travel
                                                    spots and get inspired for
                                                    your next adventure with
                                                    curated recommendations.
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-start group">
                                            <div className="p-3 bg-gradient-to-r from-purple-500 to-pink-600 rounded-xl mr-6 group-hover:scale-110 transition-transform duration-300">
                                                <BookOpen className="w-6 h-6 text-white" />
                                            </div>
                                            <div>
                                                <h3 className="text-2xl font-bold text-white mb-3">
                                                    Travel Tips
                                                </h3>
                                                <p className="text-white/70 text-lg leading-relaxed">
                                                    Access location-specific
                                                    guidance and expert travel
                                                    advice from seasoned
                                                    travelers and locals.
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-start group">
                                            <div className="p-3 bg-gradient-to-r from-orange-500 to-red-600 rounded-xl mr-6 group-hover:scale-110 transition-transform duration-300">
                                                <Shield className="w-6 h-6 text-white" />
                                            </div>
                                            <div>
                                                <h3 className="text-2xl font-bold text-white mb-3">
                                                    Secure & Private
                                                </h3>
                                                <p className="text-white/70 text-lg leading-relaxed">
                                                    Your travel data is
                                                    protected with
                                                    enterprise-grade security
                                                    and privacy controls.
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="relative">
                                    <div className="bg-white/10 backdrop-blur-md rounded-3xl shadow-2xl p-8 border border-white/20">
                                        <div className="space-y-6">
                                            <div className="flex items-center space-x-3">
                                                <div className="w-4 h-4 bg-red-500 rounded-full animate-pulse"></div>
                                                <div
                                                    className="w-4 h-4 bg-yellow-500 rounded-full animate-pulse"
                                                    style={{
                                                        animationDelay: "0.5s",
                                                    }}
                                                ></div>
                                                <div
                                                    className="w-4 h-4 bg-green-500 rounded-full animate-pulse"
                                                    style={{
                                                        animationDelay: "1s",
                                                    }}
                                                ></div>
                                            </div>
                                            <div className="space-y-4">
                                                <div className="h-6 bg-white/20 rounded-lg w-3/4 animate-pulse"></div>
                                                <div
                                                    className="h-6 bg-white/20 rounded-lg w-1/2 animate-pulse"
                                                    style={{
                                                        animationDelay: "0.3s",
                                                    }}
                                                ></div>
                                                <div
                                                    className="h-6 bg-white/20 rounded-lg w-5/6 animate-pulse"
                                                    style={{
                                                        animationDelay: "0.6s",
                                                    }}
                                                ></div>
                                            </div>
                                            <div className="grid grid-cols-2 gap-6 mt-8">
                                                <div className="bg-gradient-to-br from-blue-500/20 to-purple-500/20 p-6 rounded-2xl border border-white/10">
                                                    <div className="h-4 bg-white/30 rounded w-1/2 mb-3 animate-pulse"></div>
                                                    <div
                                                        className="h-3 bg-white/20 rounded w-3/4 animate-pulse"
                                                        style={{
                                                            animationDelay:
                                                                "0.2s",
                                                        }}
                                                    ></div>
                                                </div>
                                                <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 p-6 rounded-2xl border border-white/10">
                                                    <div className="h-4 bg-white/30 rounded w-1/2 mb-3 animate-pulse"></div>
                                                    <div
                                                        className="h-3 bg-white/20 rounded w-3/4 animate-pulse"
                                                        style={{
                                                            animationDelay:
                                                                "0.4s",
                                                        }}
                                                    ></div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Stats Section */}
                    <section className="relative py-20 px-4 sm:px-6 lg:px-8 bg-white/5 backdrop-blur-sm">
                        <div className="max-w-7xl mx-auto">
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
                                <div className="group">
                                    <div className="text-4xl font-bold text-white mb-2 group-hover:scale-110 transition-transform duration-300">
                                        10K+
                                    </div>
                                    <div className="text-white/70">
                                        Happy Travelers
                                    </div>
                                </div>
                                <div className="group">
                                    <div className="text-4xl font-bold text-white mb-2 group-hover:scale-110 transition-transform duration-300">
                                        50K+
                                    </div>
                                    <div className="text-white/70">
                                        Trips Planned
                                    </div>
                                </div>
                                <div className="group">
                                    <div className="text-4xl font-bold text-white mb-2 group-hover:scale-110 transition-transform duration-300">
                                        150+
                                    </div>
                                    <div className="text-white/70">
                                        Countries
                                    </div>
                                </div>
                                <div className="group">
                                    <div className="text-4xl font-bold text-white mb-2 group-hover:scale-110 transition-transform duration-300">
                                        99.9%
                                    </div>
                                    <div className="text-white/70">Uptime</div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* CTA Section */}
                    <section className="relative py-32 px-4 sm:px-6 lg:px-8">
                        <div className="max-w-4xl mx-auto text-center">
                            <div className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 backdrop-blur-md rounded-3xl p-12 border border-white/20">
                                <h2 className="text-5xl font-bold text-white mb-6">
                                    Ready to Start Your Next Adventure?
                                </h2>
                                <p className="text-xl text-white/80 mb-10 leading-relaxed">
                                    Join thousands of travelers who trust
                                    TravelPlan for their journey planning. Start
                                    creating your perfect trip today.
                                </p>
                                <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
                                    <Button
                                        size="lg"
                                        onClick={() =>
                                            router.push("/auth/signup")
                                        }
                                        className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white text-lg px-10 py-4 rounded-full transition-all duration-300 transform hover:scale-105 shadow-2xl group"
                                    >
                                        Create Free Account
                                        <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                                    </Button>
                                    <Button
                                        size="lg"
                                        variant="outline"
                                        onClick={() =>
                                            router.push("/auth/signin")
                                        }
                                        className="text-white border-white/30 hover:bg-white/10 text-lg px-10 py-4 rounded-full transition-all duration-300 backdrop-blur-sm bg-transparent"
                                    >
                                        Sign In
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </section>
                </main>

                {/* Footer */}
                <footer className="relative bg-black/20 backdrop-blur-md border-t border-white/10 py-16 px-4 sm:px-6 lg:px-8">
                    <div className="max-w-7xl mx-auto">
                        <div className="text-center">
                            <div className="flex items-center justify-center space-x-3 mb-6">
                                <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl">
                                    <Globe className="w-6 h-6 text-white" />
                                </div>
                                <span className="text-2xl font-bold bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">
                                    TravelPlan
                                </span>
                            </div>
                            <p className="text-white/60 mb-8 text-lg">
                                Your ultimate travel planning companion
                            </p>
                            <div className="flex justify-center space-x-8 text-sm text-white/60">
                                <a
                                    href="#"
                                    className="hover:text-white transition-colors duration-300"
                                >
                                    Privacy Policy
                                </a>
                                <a
                                    href="#"
                                    className="hover:text-white transition-colors duration-300"
                                >
                                    Terms of Service
                                </a>
                                <a
                                    href="#"
                                    className="hover:text-white transition-colors duration-300"
                                >
                                    Support
                                </a>
                                <a
                                    href="#"
                                    className="hover:text-white transition-colors duration-300"
                                >
                                    Contact
                                </a>
                            </div>
                        </div>
                    </div>
                </footer>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
            {/* Modern Header */}
            <header className="bg-white/80 backdrop-blur-md border-b border-white/20 sticky top-0 z-40 shadow-soft">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <div className="flex items-center space-x-3">
                            <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl">
                                <Globe className="w-6 h-6 text-white" />
                            </div>
                            <h1 className="text-2xl font-bold text-gradient-primary">
                                TravelPlan
                            </h1>
                        </div>

                        <div className="flex items-center space-x-4">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => router.push("/profile")}
                                className="flex items-center gap-2 text-gray-700 hover:text-blue-600 transition-colors duration-300"
                            >
                                <User className="w-4 h-4" />
                                Profile
                            </Button>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setShowProfileForm(true)}
                                className="flex items-center gap-2 text-gray-700 hover:text-blue-600 transition-colors duration-300"
                            >
                                <Settings className="w-4 h-4" />
                                Settings
                            </Button>
                            <Button
                                onClick={() => signOut()}
                                variant="outline"
                                size="sm"
                                className="flex items-center gap-2 border-gray-300 hover:bg-red-50 hover:border-red-300 hover:text-red-600 transition-all duration-300"
                            >
                                <LogOut className="w-4 h-4" />
                                Sign Out
                            </Button>
                            <Avatar className="border-2 border-white shadow-medium">
                                <AvatarImage
                                    src={userProfile?.image || undefined}
                                />
                                <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold">
                                    {userProfile?.name
                                        ? userProfile.name.charAt(0)
                                        : "U"}
                                </AvatarFallback>
                            </Avatar>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
                {/* Welcome Section */}
                <div className="mb-8 animate-fade-in-up">
                    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-8 border border-white/50">
                        <div className="flex justify-between items-center">
                            <div>
                                <h2 className="text-3xl font-bold text-gray-900 mb-2">
                                    Welcome back,{" "}
                                    {userProfile?.name || session.user?.name}!
                                    👋
                                </h2>
                                <p className="text-gray-600 text-lg">
                                    Here&apos;s your travel dashboard.
                                </p>
                            </div>
                            <Button
                                onClick={() => {
                                    setEditingTrip(null);
                                    setShowTripForm(true);
                                }}
                                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-3 rounded-full transition-all duration-300 transform hover:scale-105 shadow-medium flex items-center gap-2"
                            >
                                <PlusIcon className="w-5 h-5" />
                                <span>Create New Trip</span>
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <Card className="bg-white/80 backdrop-blur-sm border-white/50 shadow-soft hover:shadow-medium transition-all duration-300 hover:-translate-y-1 animate-fade-in-up stagger-1">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-gray-600">
                                Active Trips
                            </CardTitle>
                            <div className="p-2 bg-blue-100 rounded-lg">
                                <MapPinIcon className="w-4 h-4 text-blue-600" />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-gray-900">
                                {activeTrips}
                            </div>
                            <p className="text-xs text-gray-500 mt-1">
                                Currently planning
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="bg-white/80 backdrop-blur-sm border-white/50 shadow-soft hover:shadow-medium transition-all duration-300 hover:-translate-y-1 animate-fade-in-up stagger-2">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-gray-600">
                                Total Budget
                            </CardTitle>
                            <div className="p-2 bg-green-100 rounded-lg">
                                <CreditCardIcon className="w-4 h-4 text-green-600" />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-gray-900">
                                {formatCurrency(totalBudget)}
                            </div>
                            <p className="text-xs text-gray-500 mt-1">
                                Across all trips
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="bg-white/80 backdrop-blur-sm border-white/50 shadow-soft hover:shadow-medium transition-all duration-300 hover:-translate-y-1 animate-fade-in-up stagger-3">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-gray-600">
                                Total Spent
                            </CardTitle>
                            <div className="p-2 bg-red-100 rounded-lg">
                                <CreditCardIcon className="w-4 h-4 text-red-600" />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-red-600">
                                {formatCurrency(totalExpenses)}
                            </div>
                            <p className="text-xs text-gray-500 mt-1">
                                Expenses tracked
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="bg-white/80 backdrop-blur-sm border-white/50 shadow-soft hover:shadow-medium transition-all duration-300 hover:-translate-y-1 animate-fade-in-up stagger-4">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-gray-600">
                                Upcoming Trips
                            </CardTitle>
                            <div className="p-2 bg-purple-100 rounded-lg">
                                <CalendarIcon className="w-4 h-4 text-purple-600" />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-gray-900">
                                {upcomingTrips}
                            </div>
                            <p className="text-xs text-gray-500 mt-1">
                                On the horizon
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Quick Actions */}
                <div className="mb-8">
                    <h3 className="text-xl font-bold text-gray-900 mb-6 animate-fade-in-up">
                        Quick Actions
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <Card
                            className="group bg-white/80 backdrop-blur-sm border-white/50 shadow-soft hover:shadow-medium transition-all duration-300 hover:-translate-y-2 cursor-pointer animate-fade-in-up interactive-card stagger-1"
                            onClick={() => router.push("/suggestions")}
                        >
                            <CardContent className="p-6 text-center">
                                <div className="p-3 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl w-fit mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                                    <Lightbulb className="w-6 h-6 text-white" />
                                </div>
                                <h4 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors duration-300">
                                    Trip Suggestions
                                </h4>
                                <p className="text-sm text-gray-600">
                                    AI-powered ideas
                                </p>
                            </CardContent>
                        </Card>
                        <Card
                            className="group bg-white/80 backdrop-blur-sm border-white/50 shadow-soft hover:shadow-medium transition-all duration-300 hover:-translate-y-2 cursor-pointer animate-fade-in-up interactive-card stagger-2"
                            onClick={() => router.push("/tripmates")}
                        >
                            <CardContent className="p-6 text-center">
                                <div className="p-3 bg-gradient-to-r from-green-500 to-green-600 rounded-xl w-fit mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                                    <Users className="w-6 h-6 text-white" />
                                </div>
                                <h4 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-green-600 transition-colors duration-300">
                                    Find Tripmates
                                </h4>
                                <p className="text-sm text-gray-600">
                                    Connect with travelers
                                </p>
                            </CardContent>
                        </Card>
                        <Card
                            className="group bg-white/80 backdrop-blur-sm border-white/50 shadow-soft hover:shadow-medium transition-all duration-300 hover:-translate-y-2 cursor-pointer animate-fade-in-up interactive-card stagger-3"
                            onClick={() => router.push("/destinations")}
                        >
                            <CardContent className="p-6 text-center">
                                <div className="p-3 bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl w-fit mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                                    <MapPin className="w-6 h-6 text-white" />
                                </div>
                                <h4 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-purple-600 transition-colors duration-300">
                                    Popular Destinations
                                </h4>
                                <p className="text-sm text-gray-600">
                                    Explore top places
                                </p>
                            </CardContent>
                        </Card>
                        <Card
                            className="group bg-white/80 backdrop-blur-sm border-white/50 shadow-soft hover:shadow-medium transition-all duration-300 hover:-translate-y-2 cursor-pointer animate-fade-in-up interactive-card stagger-4"
                            onClick={() => router.push("/tips")}
                        >
                            <CardContent className="p-6 text-center">
                                <div className="p-3 bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl w-fit mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                                    <BookOpen className="w-6 h-6 text-white" />
                                </div>
                                <h4 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-orange-600 transition-colors duration-300">
                                    Travel Tips
                                </h4>
                                <p className="text-sm text-gray-600">
                                    Expert advice
                                </p>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* Modals */}
                {showTripForm && (
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in-up">
                        <TripForm
                            trip={editingTrip || undefined}
                            onSave={handleSaveTrip}
                            onCancel={() => {
                                setShowTripForm(false);
                                setEditingTrip(null);
                            }}
                        />
                    </div>
                )}

                {showProfileForm && userProfile && (
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in-up">
                        <ProfileForm
                            user={userProfile}
                            onSave={handleUpdateProfile}
                            onCancel={() => setShowProfileForm(false)}
                        />
                    </div>
                )}

                {/* Trips Section */}
                <div
                    className="animate-fade-in-up"
                    style={{ animationDelay: "0.4s" }}
                >
                    <h3 className="text-2xl font-bold text-gray-900 mb-6">
                        Your Trips
                    </h3>
                    {trips.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {trips.map((trip, index) => (
                                <div
                                    key={trip.id}
                                    className="animate-fade-in-up"
                                    style={{
                                        animationDelay: `${0.5 + index * 0.1}s`,
                                    }}
                                >
                                    <TripCard
                                        trip={trip}
                                        onView={() => handleViewTrip(trip.id)}
                                        onEdit={() => handleEditTrip(trip.id)}
                                        onDelete={() =>
                                            handleDeleteTrip(trip.id)
                                        }
                                    />
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-16 bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft border border-white/50 animate-fade-in-up">
                            <div className="p-4 bg-gradient-to-r from-blue-100 to-purple-100 rounded-full w-fit mx-auto mb-6">
                                <MapPinIcon className="w-12 h-12 text-blue-600" />
                            </div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">
                                No trips planned yet
                            </h3>
                            <p className="text-gray-600 mb-6 max-w-md mx-auto">
                                Start your next adventure by creating a new
                                trip. Plan your dream vacation with our
                                comprehensive tools.
                            </p>
                            <Button
                                onClick={() => setShowTripForm(true)}
                                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-3 rounded-full transition-all duration-300 transform hover:scale-105 shadow-medium flex items-center gap-2 mx-auto"
                            >
                                <PlusIcon className="w-4 h-4" />
                                Create Your First Trip
                            </Button>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
