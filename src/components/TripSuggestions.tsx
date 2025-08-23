"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
    MapPin,
    Star,
    DollarSign,
    Calendar,
    Lightbulb,
    TrendingUp,
    Share2,
    ExternalLink,
    Heart,
    Clock,
    Users,
    Award,
} from "lucide-react";

interface TripSuggestion {
    id: string;
    destination: string;
    country: string;
    description: string | null;
    imageUrl: string | null;
    rating: number | null;
    tags: string[];
    reason: string;
    tips: Array<{
        id: string;
        title: string;
        content: string;
        category: string;
        isVerified: boolean;
    }>;
    estimatedCost: string;
    bestTimeToVisit: string;
}

interface TripSuggestionsProps {
    onDestinationSelect?: (destination: string) => void;
    showUserInterests?: boolean;
}

export default function TripSuggestions({
    onDestinationSelect,
    showUserInterests = true,
}: TripSuggestionsProps) {
    const [suggestions, setSuggestions] = useState<TripSuggestion[]>([]);
    const [userInterests, setUserInterests] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedSuggestion, setSelectedSuggestion] =
        useState<TripSuggestion | null>(null);

    useEffect(() => {
        fetchSuggestions();
    }, []);

    const fetchSuggestions = async () => {
        try {
            setLoading(true);
            console.log("🔄 Fetching suggestions from API...");
            const response = await fetch("/api/suggestions");

            console.log("📡 API Response status:", response.status);

            if (!response.ok) {
                throw new Error(
                    `Failed to fetch suggestions: ${response.status} ${response.statusText}`
                );
            }

            const data = await response.json();
            console.log("📊 Suggestions data received:", data);
            setSuggestions(data.suggestions);
            setUserInterests(data.userInterests || []);
        } catch (err) {
            console.error("❌ Fetch error:", err);
            setError(err instanceof Error ? err.message : "An error occurred");
        } finally {
            setLoading(false);
        }
    };

    const handleDestinationSelect = (destination: string) => {
        if (onDestinationSelect) {
            onDestinationSelect(destination);
        }
    };

    const handleShareSuggestion = (suggestion: TripSuggestion) => {
        const shareText = `Check out this amazing destination: ${suggestion.destination}, ${suggestion.country}! ${suggestion.reason}`;

        if (navigator.share) {
            navigator.share({
                title: `Travel Suggestion: ${suggestion.destination}`,
                text: shareText,
                url: window.location.href,
            });
        } else {
            // Fallback to copying to clipboard
            navigator.clipboard.writeText(shareText);
        }
    };

    if (loading) {
        return (
            <div className="space-y-6">
                <div className="flex items-center justify-between animate-fade-in-up">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">
                            AI-Powered Recommendations
                        </h2>
                        <p className="text-gray-600 mt-1">
                            Analyzing your preferences and travel history...
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="p-2 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-lg">
                            <Lightbulb className="w-5 h-5 text-white" />
                        </div>
                        <span className="text-sm font-medium text-gray-700">
                            AI Processing
                        </span>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[...Array(6)].map((_, i) => (
                        <Card
                            key={i}
                            className="bg-white/80 backdrop-blur-sm border-white/50 shadow-soft animate-fade-in-up"
                            style={{ animationDelay: `${i * 0.1}s` }}
                        >
                            <div className="h-48 bg-gradient-to-br from-gray-200 to-gray-300 rounded-t-lg animate-pulse" />
                            <CardHeader>
                                <div className="h-4 bg-gray-200 rounded w-3/4 animate-pulse" />
                                <div className="h-3 bg-gray-200 rounded w-1/2 animate-pulse" />
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-2">
                                    <div className="h-3 bg-gray-200 rounded animate-pulse" />
                                    <div className="h-3 bg-gray-200 rounded w-5/6 animate-pulse" />
                                    <div className="h-3 bg-gray-200 rounded w-4/6 animate-pulse" />
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="text-center py-12 animate-fade-in-up">
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-8 border border-white/50 max-w-md mx-auto">
                    <div className="text-red-500 mb-4">
                        <TrendingUp className="w-12 h-12 mx-auto mb-2" />
                        <p className="text-lg font-medium">
                            Unable to load suggestions
                        </p>
                        <p className="text-sm text-gray-600 mt-2">{error}</p>
                    </div>
                    <Button
                        onClick={fetchSuggestions}
                        variant="outline"
                        className="border-gray-300 hover:bg-gray-50 text-gray-700 transition-all duration-300"
                    >
                        Try Again
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between animate-fade-in-up">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">
                        Personalized Recommendations
                    </h2>
                    <p className="text-gray-600 mt-1">
                        Curated destinations based on your interests and travel
                        history
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <div className="p-2 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-lg">
                        <Lightbulb className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-sm font-medium text-gray-700">
                        AI-Powered
                    </span>
                </div>
            </div>

            {/* User Interests */}
            {showUserInterests && userInterests.length > 0 && (
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-2xl p-6 animate-fade-in-up stagger-1">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg">
                            <Heart className="w-5 h-5 text-white" />
                        </div>
                        <h3 className="text-lg font-semibold text-blue-800">
                            Based on your interests:
                        </h3>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {userInterests.map((interest, index) => (
                            <Badge
                                key={index}
                                variant="secondary"
                                className="bg-gradient-to-r from-blue-100 to-purple-100 text-blue-800 border-blue-200 hover:from-blue-200 hover:to-purple-200 transition-all duration-300"
                            >
                                {interest}
                            </Badge>
                        ))}
                    </div>
                </div>
            )}

            {/* Suggestions Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {suggestions.map((suggestion, index) => (
                    <Card
                        key={suggestion.id}
                        className="group bg-white/80 backdrop-blur-sm border-white/50 shadow-soft hover:shadow-strong transition-all duration-500 hover:-translate-y-2 cursor-pointer animate-fade-in-up overflow-hidden"
                        style={{ animationDelay: `${0.3 + index * 0.1}s` }}
                        onClick={() => setSelectedSuggestion(suggestion)}
                    >
                        {/* Destination Image */}
                        <div className="relative h-48 overflow-hidden">
                            {suggestion.imageUrl ? (
                                <Image
                                    src={suggestion.imageUrl}
                                    alt={suggestion.destination}
                                    fill
                                    className="object-cover group-hover:scale-110 transition-transform duration-500"
                                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                />
                            ) : (
                                <div className="w-full h-full bg-gradient-to-br from-blue-400 via-purple-500 to-pink-500 flex items-center justify-center">
                                    <MapPin className="w-12 h-12 text-white" />
                                </div>
                            )}

                            {/* Gradient Overlay */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                            {/* Rating Badge */}
                            {suggestion.rating && (
                                <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm rounded-full px-3 py-1 flex items-center gap-1 shadow-medium">
                                    <Star className="w-4 h-4 text-yellow-500 fill-current" />
                                    <span className="text-sm font-semibold">
                                        {suggestion.rating}
                                    </span>
                                </div>
                            )}

                            {/* Action Buttons */}
                            <div className="absolute top-3 left-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                <Button
                                    size="sm"
                                    variant="secondary"
                                    className="bg-white/90 backdrop-blur-sm hover:bg-white shadow-medium"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleShareSuggestion(suggestion);
                                    }}
                                >
                                    <Share2 className="w-4 h-4" />
                                </Button>
                            </div>

                            {/* Tags Overlay */}
                            <div className="absolute bottom-3 left-3 right-3">
                                <div className="flex flex-wrap gap-1">
                                    {suggestion.tags
                                        .slice(0, 2)
                                        .map((tag, tagIndex) => (
                                            <Badge
                                                key={tagIndex}
                                                variant="secondary"
                                                className="bg-white/90 backdrop-blur-sm text-gray-800 text-xs border-0"
                                            >
                                                {tag}
                                            </Badge>
                                        ))}
                                    {suggestion.tags.length > 2 && (
                                        <Badge
                                            variant="secondary"
                                            className="bg-white/90 backdrop-blur-sm text-gray-800 text-xs border-0"
                                        >
                                            +{suggestion.tags.length - 2}
                                        </Badge>
                                    )}
                                </div>
                            </div>
                        </div>

                        <CardHeader className="pb-3">
                            <div className="flex items-start justify-between">
                                <div>
                                    <CardTitle className="text-lg group-hover:text-blue-600 transition-colors duration-300">
                                        {suggestion.destination}
                                    </CardTitle>
                                    <CardDescription className="flex items-center gap-1 mt-1">
                                        <MapPin className="w-4 h-4" />
                                        {suggestion.country}
                                    </CardDescription>
                                </div>
                            </div>
                        </CardHeader>

                        <CardContent className="pt-0">
                            {/* Reason */}
                            <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                                {suggestion.reason}
                            </p>

                            {/* Quick Info */}
                            <div className="space-y-3 text-sm mb-4">
                                <div className="flex items-center gap-2 text-gray-600">
                                    <div className="p-1.5 bg-green-100 rounded-lg">
                                        <DollarSign className="w-3 h-3 text-green-600" />
                                    </div>
                                    <span className="font-medium">
                                        {suggestion.estimatedCost}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2 text-gray-600">
                                    <div className="p-1.5 bg-blue-100 rounded-lg">
                                        <Calendar className="w-3 h-3 text-blue-600" />
                                    </div>
                                    <span className="font-medium">
                                        {suggestion.bestTimeToVisit}
                                    </span>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-2">
                                <Button
                                    className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white transition-all duration-300 transform hover:scale-105 shadow-medium"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleDestinationSelect(
                                            suggestion.destination
                                        );
                                    }}
                                >
                                    Plan Trip
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="border-gray-300 hover:bg-gray-50 text-gray-700 transition-all duration-300 transform hover:scale-105"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setSelectedSuggestion(suggestion);
                                    }}
                                >
                                    <ExternalLink className="w-4 h-4" />
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Suggestion Details Modal */}
            {selectedSuggestion && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in-up">
                    <div className="bg-white/95 backdrop-blur-md rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-strong border border-white/50">
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl">
                                        <MapPin className="w-5 h-5 text-white" />
                                    </div>
                                    <div>
                                        <h3 className="text-2xl font-bold text-gray-900">
                                            {selectedSuggestion.destination}
                                        </h3>
                                        <p className="text-gray-600">
                                            {selectedSuggestion.country}
                                        </p>
                                    </div>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setSelectedSuggestion(null)}
                                    className="text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-all duration-300"
                                >
                                    ×
                                </Button>
                            </div>

                            {/* Destination Image */}
                            {selectedSuggestion.imageUrl && (
                                <div className="h-64 rounded-xl overflow-hidden mb-6 relative">
                                    <Image
                                        src={selectedSuggestion.imageUrl}
                                        alt={selectedSuggestion.destination}
                                        fill
                                        className="object-cover"
                                        sizes="(max-width: 768px) 100vw, 100vw"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                                </div>
                            )}

                            {/* Details */}
                            <div className="space-y-6">
                                <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-4">
                                    <h4 className="font-semibold mb-2 flex items-center gap-2">
                                        <Lightbulb className="w-4 h-4 text-yellow-500" />
                                        Why this destination?
                                    </h4>
                                    <p className="text-gray-700 leading-relaxed">
                                        {selectedSuggestion.reason}
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="bg-white rounded-xl p-4 shadow-soft border border-gray-100">
                                        <div className="flex items-center gap-2 mb-2">
                                            <div className="p-1.5 bg-green-100 rounded-lg">
                                                <DollarSign className="w-4 h-4 text-green-600" />
                                            </div>
                                            <h4 className="font-semibold">
                                                Estimated Cost
                                            </h4>
                                        </div>
                                        <p className="text-gray-700 font-medium">
                                            {selectedSuggestion.estimatedCost}
                                        </p>
                                    </div>
                                    <div className="bg-white rounded-xl p-4 shadow-soft border border-gray-100">
                                        <div className="flex items-center gap-2 mb-2">
                                            <div className="p-1.5 bg-blue-100 rounded-lg">
                                                <Calendar className="w-4 h-4 text-blue-600" />
                                            </div>
                                            <h4 className="font-semibold">
                                                Best Time to Visit
                                            </h4>
                                        </div>
                                        <p className="text-gray-700 font-medium">
                                            {selectedSuggestion.bestTimeToVisit}
                                        </p>
                                    </div>
                                </div>

                                {/* Travel Tips */}
                                {selectedSuggestion.tips.length > 0 && (
                                    <div className="bg-white rounded-xl p-4 shadow-soft border border-gray-100">
                                        <h4 className="font-semibold mb-4 flex items-center gap-2">
                                            <Award className="w-4 h-4 text-purple-500" />
                                            Travel Tips
                                        </h4>
                                        <div className="space-y-3">
                                            {selectedSuggestion.tips.map(
                                                (tip) => (
                                                    <div
                                                        key={tip.id}
                                                        className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-lg p-4 border border-gray-100"
                                                    >
                                                        <div className="flex items-start gap-3">
                                                            {tip.isVerified && (
                                                                <Badge
                                                                    variant="secondary"
                                                                    className="bg-green-100 text-green-800 border-green-200 text-xs"
                                                                >
                                                                    Verified
                                                                </Badge>
                                                            )}
                                                            <div>
                                                                <h5 className="font-semibold text-sm text-gray-900">
                                                                    {tip.title}
                                                                </h5>
                                                                <p className="text-sm text-gray-600 mt-1 leading-relaxed">
                                                                    {
                                                                        tip.content
                                                                    }
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Action Buttons */}
                                <div className="flex gap-3 pt-4 border-t border-gray-200">
                                    <Button
                                        className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white transition-all duration-300 transform hover:scale-105 shadow-medium"
                                        onClick={() => {
                                            handleDestinationSelect(
                                                selectedSuggestion.destination
                                            );
                                            setSelectedSuggestion(null);
                                        }}
                                    >
                                        Start Planning This Trip
                                    </Button>
                                    <Button
                                        variant="outline"
                                        className="border-gray-300 hover:bg-gray-50 text-gray-700 transition-all duration-300"
                                        onClick={() =>
                                            handleShareSuggestion(
                                                selectedSuggestion
                                            )
                                        }
                                    >
                                        <Share2 className="w-4 h-4 mr-2" />
                                        Share
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
