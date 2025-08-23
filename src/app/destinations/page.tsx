"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
    ArrowLeft,
    MapPin,
    Globe,
    TrendingUp,
    Search,
    Filter,
    Star,
    Heart,
    Calendar,
    Users,
    User,
    Sparkles,
} from "lucide-react";
import PopularDestinations from "@/components/PopularDestinations";

export default function DestinationsPage() {
    const { data: session, status } = useSession();
    const router = useRouter();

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
        router.push("/");
        return null;
    }

    const handleDestinationSelect = (destination: string) => {
        router.push(`/?destination=${encodeURIComponent(destination)}`);
    };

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
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center space-x-6">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => router.push("/")}
                                className="text-white hover:bg-white/20 transition-all duration-300 flex items-center gap-2"
                            >
                                <ArrowLeft className="w-4 h-4" />
                                Back to Dashboard
                            </Button>
                            <div className="flex items-center space-x-3">
                                <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl">
                                    <Globe className="w-6 h-6 text-white" />
                                </div>
                                <div>
                                    <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">
                                        Popular Destinations
                                    </h1>
                                    <p className="text-sm text-white/70">
                                        Discover trending travel destinations
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center space-x-3">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => router.push("/profile")}
                                className="text-white hover:bg-white/20 transition-all duration-300 flex items-center gap-2"
                            >
                                <User className="w-4 h-4" />
                                Profile
                            </Button>
                            <div className="flex items-center space-x-2 px-3 py-1 bg-white/10 backdrop-blur-sm rounded-full border border-white/20">
                                <TrendingUp className="w-4 h-4 text-yellow-400" />
                                <span className="text-sm text-white/90 font-medium">
                                    Trending Now
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            {/* Hero Section */}
            <section className="relative py-16 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-12">
                        <div className="inline-flex items-center px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full border border-white/20 mb-6">
                            <Sparkles className="w-4 h-4 text-yellow-400 mr-2" />
                            <span className="text-white/90 text-sm font-medium">
                                Curated by travel experts
                            </span>
                        </div>
                        <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
                            Explore Amazing
                            <span className="block bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                                Destinations
                            </span>
                        </h2>
                        <p className="text-xl text-white/80 max-w-3xl mx-auto leading-relaxed">
                            Discover the world's most popular and trending
                            destinations. From bustling cities to serene
                            beaches, find your next adventure with our curated
                            collection of must-visit places.
                        </p>
                    </div>

                    {/* Stats Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
                        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 text-center group hover:bg-white/20 transition-all duration-300">
                            <div className="p-3 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl w-fit mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                                <Globe className="w-6 h-6 text-white" />
                            </div>
                            <div className="text-3xl font-bold text-white mb-2">
                                156
                            </div>
                            <div className="text-white/70">Countries</div>
                        </div>
                        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 text-center group hover:bg-white/20 transition-all duration-300">
                            <div className="p-3 bg-gradient-to-r from-purple-500 to-pink-600 rounded-xl w-fit mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                                <MapPin className="w-6 h-6 text-white" />
                            </div>
                            <div className="text-3xl font-bold text-white mb-2">
                                2,847
                            </div>
                            <div className="text-white/70">Destinations</div>
                        </div>
                        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 text-center group hover:bg-white/20 transition-all duration-300">
                            <div className="p-3 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl w-fit mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                                <Users className="w-6 h-6 text-white" />
                            </div>
                            <div className="text-3xl font-bold text-white mb-2">
                                50K+
                            </div>
                            <div className="text-white/70">Travelers</div>
                        </div>
                        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 text-center group hover:bg-white/20 transition-all duration-300">
                            <div className="p-3 bg-gradient-to-r from-pink-500 to-red-600 rounded-xl w-fit mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                                <Heart className="w-6 h-6 text-white" />
                            </div>
                            <div className="text-3xl font-bold text-white mb-2">
                                98%
                            </div>
                            <div className="text-white/70">Satisfaction</div>
                        </div>
                    </div>

                    {/* Search and Filter Bar */}
                    <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 mb-8">
                        <div className="flex flex-col md:flex-row gap-4">
                            <div className="flex-1 relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-white/50" />
                                <input
                                    type="text"
                                    placeholder="Search destinations, countries, or activities..."
                                    className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent backdrop-blur-sm"
                                />
                            </div>
                            <div className="flex gap-3">
                                <Button
                                    variant="outline"
                                    className="text-white border-white/30 hover:bg-white/10 bg-transparent"
                                >
                                    <Filter className="w-4 h-4 mr-2" />
                                    Filter
                                </Button>
                                <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white">
                                    <Calendar className="w-4 h-4 mr-2" />
                                    Best Time
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Main Content */}
            <main className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
                <div className="bg-white/5 backdrop-blur-sm rounded-3xl border border-white/10 p-8">
                    <PopularDestinations
                        onDestinationSelect={handleDestinationSelect}
                    />
                </div>
            </main>

            {/* Floating Action Button */}
            <div className="fixed bottom-8 right-8 z-50">
                <Button
                    size="lg"
                    className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-full p-4 shadow-2xl transition-all duration-300 transform hover:scale-110"
                >
                    <Star className="w-6 h-6" />
                </Button>
            </div>
        </div>
    );
}
