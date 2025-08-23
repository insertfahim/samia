"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Lightbulb, Sparkles, Globe } from "lucide-react";
import TripSuggestions from "@/components/TripSuggestions";

export default function SuggestionsPage() {
    const { data: session, status } = useSession();
    const router = useRouter();

    if (status === "loading") {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-lg font-semibold text-gray-700 animate-pulse">
                        Loading suggestions...
                    </p>
                </div>
            </div>
        );
    }

    if (!session) {
        router.push("/");
        return null;
    }

    const handleDestinationSelect = (destination: string) => {
        // Navigate to trip creation with the selected destination
        router.push(`/?destination=${encodeURIComponent(destination)}`);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
            {/* Modern Header */}
            <header className="bg-white/80 backdrop-blur-md border-b border-white/20 sticky top-0 z-40 shadow-soft">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center space-x-4">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => router.push("/")}
                                className="flex items-center gap-2 border-gray-300 hover:bg-gray-50 text-gray-700 transition-all duration-300"
                            >
                                <ArrowLeft className="w-4 h-4" />
                                Back to Dashboard
                            </Button>
                            <div className="flex items-center space-x-3">
                                <div className="p-2 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-xl">
                                    <Lightbulb className="w-5 h-5 text-white" />
                                </div>
                                <div>
                                    <h1 className="text-xl font-bold text-gradient-primary">
                                        Trip Suggestions
                                    </h1>
                                    <p className="text-sm text-gray-600">
                                        AI-powered travel recommendations
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center space-x-2">
                            <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg">
                                <Sparkles className="w-4 h-4 text-white" />
                            </div>
                            <span className="text-sm font-medium text-gray-700">
                                AI-Powered
                            </span>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
                {/* Hero Section */}
                <div className="mb-8 animate-fade-in-up">
                    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-8 border border-white/50">
                        <div className="text-center">
                            <div className="flex items-center justify-center space-x-3 mb-4">
                                <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl">
                                    <Globe className="w-6 h-6 text-white" />
                                </div>
                                <h2 className="text-3xl font-bold text-gray-900">
                                    Discover Your Next Adventure
                                </h2>
                            </div>
                            <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-6">
                                Our AI analyzes your travel preferences and
                                history to suggest perfect destinations tailored
                                just for you. Explore new places and create
                                unforgettable memories.
                            </p>
                            <div className="flex items-center justify-center space-x-4 text-sm text-gray-500">
                                <div className="flex items-center space-x-1">
                                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                    <span>Personalized</span>
                                </div>
                                <div className="flex items-center space-x-1">
                                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                    <span>AI-Powered</span>
                                </div>
                                <div className="flex items-center space-x-1">
                                    <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                                    <span>Real-time</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Suggestions Component */}
                <div
                    className="animate-fade-in-up"
                    style={{ animationDelay: "0.2s" }}
                >
                    <TripSuggestions
                        onDestinationSelect={handleDestinationSelect}
                    />
                </div>
            </main>
        </div>
    );
}
