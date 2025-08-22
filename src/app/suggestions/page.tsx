"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import TripSuggestions from "@/components/TripSuggestions";

export default function SuggestionsPage() {
    const { data: session, status } = useSession();
    const router = useRouter();

    if (status === "loading") {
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

    const handleDestinationSelect = (destination: string) => {
        // Navigate to trip creation with the selected destination
        router.push(`/?destination=${encodeURIComponent(destination)}`);
    };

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
                                Back to Dashboard
                            </Button>
                            <div>
                                <h1 className="text-xl font-bold text-gray-900">
                                    Trip Suggestions
                                </h1>
                                <p className="text-sm text-gray-500">
                                    Discover your next adventure
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
                <TripSuggestions
                    onDestinationSelect={handleDestinationSelect}
                />
            </main>
        </div>
    );
}
