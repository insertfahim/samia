"use client";

import { useState, useEffect } from "react";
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
    Heart,
    Share2,
    ExternalLink,
} from "lucide-react";
import { formatCurrency } from "@/lib/travel-utils";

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
            const response = await fetch("/api/suggestions");

            if (!response.ok) {
                throw new Error("Failed to fetch suggestions");
            }

            const data = await response.json();
            setSuggestions(data.suggestions);
            setUserInterests(data.userInterests || []);
        } catch (err) {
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
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-gray-900">
                        Trip Suggestions
                    </h2>
                    <div className="flex items-center gap-2">
                        <Lightbulb className="w-5 h-5 text-yellow-500" />
                        <span className="text-sm text-gray-600">
                            AI-Powered Recommendations
                        </span>
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[...Array(6)].map((_, i) => (
                        <Card key={i} className="animate-pulse">
                            <div className="h-48 bg-gray-200 rounded-t-lg" />
                            <CardHeader>
                                <div className="h-4 bg-gray-200 rounded w-3/4" />
                                <div className="h-3 bg-gray-200 rounded w-1/2" />
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-2">
                                    <div className="h-3 bg-gray-200 rounded" />
                                    <div className="h-3 bg-gray-200 rounded w-5/6" />
                                    <div className="h-3 bg-gray-200 rounded w-4/6" />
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
            <div className="text-center py-8">
                <div className="text-red-500 mb-4">
                    <TrendingUp className="w-12 h-12 mx-auto mb-2" />
                    <p className="text-lg font-medium">
                        Unable to load suggestions
                    </p>
                    <p className="text-sm text-gray-600">{error}</p>
                </div>
                <Button onClick={fetchSuggestions} variant="outline">
                    Try Again
                </Button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">
                        Trip Suggestions
                    </h2>
                    <p className="text-gray-600 mt-1">
                        Personalized recommendations based on your interests and
                        travel history
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Lightbulb className="w-5 h-5 text-yellow-500" />
                    <span className="text-sm text-gray-600">AI-Powered</span>
                </div>
            </div>

            {/* User Interests */}
            {showUserInterests && userInterests.length > 0 && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h3 className="text-sm font-medium text-blue-800 mb-2">
                        Based on your interests:
                    </h3>
                    <div className="flex flex-wrap gap-2">
                        {userInterests.map((interest, index) => (
                            <Badge
                                key={index}
                                variant="secondary"
                                className="bg-blue-100 text-blue-800"
                            >
                                {interest}
                            </Badge>
                        ))}
                    </div>
                </div>
            )}

            {/* Suggestions Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {suggestions.map((suggestion) => (
                    <Card
                        key={suggestion.id}
                        className="group hover:shadow-lg transition-all duration-200 cursor-pointer"
                        onClick={() => setSelectedSuggestion(suggestion)}
                    >
                        {/* Destination Image */}
                        <div className="relative h-48 overflow-hidden rounded-t-lg">
                            {suggestion.imageUrl ? (
                                <img
                                    src={suggestion.imageUrl}
                                    alt={suggestion.destination}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                                />
                            ) : (
                                <div className="w-full h-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center">
                                    <MapPin className="w-12 h-12 text-white" />
                                </div>
                            )}

                            {/* Rating Badge */}
                            {suggestion.rating && (
                                <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm rounded-full px-2 py-1 flex items-center gap-1">
                                    <Star className="w-4 h-4 text-yellow-500 fill-current" />
                                    <span className="text-sm font-medium">
                                        {suggestion.rating}
                                    </span>
                                </div>
                            )}

                            {/* Action Buttons */}
                            <div className="absolute top-3 left-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                                <Button
                                    size="sm"
                                    variant="secondary"
                                    className="bg-white/90 backdrop-blur-sm hover:bg-white"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleShareSuggestion(suggestion);
                                    }}
                                >
                                    <Share2 className="w-4 h-4" />
                                </Button>
                            </div>
                        </div>

                        <CardHeader className="pb-3">
                            <div className="flex items-start justify-between">
                                <div>
                                    <CardTitle className="text-lg">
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
                            <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                                {suggestion.reason}
                            </p>

                            {/* Tags */}
                            <div className="flex flex-wrap gap-1 mb-3">
                                {suggestion.tags
                                    .slice(0, 3)
                                    .map((tag, index) => (
                                        <Badge
                                            key={index}
                                            variant="outline"
                                            className="text-xs"
                                        >
                                            {tag}
                                        </Badge>
                                    ))}
                                {suggestion.tags.length > 3 && (
                                    <Badge
                                        variant="outline"
                                        className="text-xs"
                                    >
                                        +{suggestion.tags.length - 3} more
                                    </Badge>
                                )}
                            </div>

                            {/* Quick Info */}
                            <div className="space-y-2 text-sm">
                                <div className="flex items-center gap-2 text-gray-600">
                                    <DollarSign className="w-4 h-4" />
                                    <span>{suggestion.estimatedCost}</span>
                                </div>
                                <div className="flex items-center gap-2 text-gray-600">
                                    <Calendar className="w-4 h-4" />
                                    <span>{suggestion.bestTimeToVisit}</span>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-2 mt-4">
                                <Button
                                    className="flex-1"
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
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-xl font-bold">
                                    {selectedSuggestion.destination}
                                </h3>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setSelectedSuggestion(null)}
                                >
                                    ×
                                </Button>
                            </div>

                            {/* Destination Image */}
                            {selectedSuggestion.imageUrl && (
                                <div className="h-64 rounded-lg overflow-hidden mb-4">
                                    <img
                                        src={selectedSuggestion.imageUrl}
                                        alt={selectedSuggestion.destination}
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                            )}

                            {/* Details */}
                            <div className="space-y-4">
                                <div>
                                    <h4 className="font-medium mb-2">
                                        Why this destination?
                                    </h4>
                                    <p className="text-gray-600">
                                        {selectedSuggestion.reason}
                                    </p>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <h4 className="font-medium mb-1">
                                            Estimated Cost
                                        </h4>
                                        <p className="text-gray-600">
                                            {selectedSuggestion.estimatedCost}
                                        </p>
                                    </div>
                                    <div>
                                        <h4 className="font-medium mb-1">
                                            Best Time to Visit
                                        </h4>
                                        <p className="text-gray-600">
                                            {selectedSuggestion.bestTimeToVisit}
                                        </p>
                                    </div>
                                </div>

                                {/* Travel Tips */}
                                {selectedSuggestion.tips.length > 0 && (
                                    <div>
                                        <h4 className="font-medium mb-2">
                                            Travel Tips
                                        </h4>
                                        <div className="space-y-2">
                                            {selectedSuggestion.tips.map(
                                                (tip) => (
                                                    <div
                                                        key={tip.id}
                                                        className="bg-gray-50 rounded-lg p-3"
                                                    >
                                                        <div className="flex items-start gap-2">
                                                            {tip.isVerified && (
                                                                <Badge
                                                                    variant="secondary"
                                                                    className="text-xs"
                                                                >
                                                                    Verified
                                                                </Badge>
                                                            )}
                                                            <div>
                                                                <h5 className="font-medium text-sm">
                                                                    {tip.title}
                                                                </h5>
                                                                <p className="text-sm text-gray-600 mt-1">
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
                                <div className="flex gap-3 pt-4 border-t">
                                    <Button
                                        className="flex-1"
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
