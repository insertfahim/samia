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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    Users,
    Heart,
    MapPin,
    Star,
    MessageCircle,
    UserPlus,
    Globe,
    TrendingUp,
    Share2,
    ExternalLink,
    DollarSign,
    Calendar,
} from "lucide-react";

interface Tripmate {
    id: string;
    name: string;
    email: string;
    image: string | null;
    bio: string | null;
    travelInterests: string[];
    travelStyle: string;
    tripsCompleted: number;
    compatibilityScore: number;
    commonInterests: string[];
    sharedDestinations: string[];
    matchReason: string;
    location: string;
    age: number;
    languages: string[];
    budget: string;
    availability: string;
    lastActive: string;
}

interface TripmateSuggestionsProps {
    onTripmateSelect?: (tripmate: Tripmate) => void;
    showUserStats?: boolean;
}

export default function TripmateSuggestions({
    onTripmateSelect,
    showUserStats = true,
}: TripmateSuggestionsProps) {
    const [tripmates, setTripmates] = useState<Tripmate[]>([]);
    const [userInterests, setUserInterests] = useState<string[]>([]);
    const [userDestinations, setUserDestinations] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedTripmate, setSelectedTripmate] = useState<Tripmate | null>(
        null
    );
    const [sendingRequest, setSendingRequest] = useState<string | null>(null);

    useEffect(() => {
        fetchTripmates();
    }, []);

    const fetchTripmates = async () => {
        try {
            setLoading(true);
            const response = await fetch("/api/tripmates");

            if (!response.ok) {
                throw new Error("Failed to fetch tripmates");
            }

            const data = await response.json();
            setTripmates(data.tripmates);
            setUserInterests(data.userInterests || []);
            setUserDestinations(data.userDestinations || []);
        } catch (err) {
            setError(err instanceof Error ? err.message : "An error occurred");
        } finally {
            setLoading(false);
        }
    };

    const handleSendRequest = async (tripmateId: string, message?: string) => {
        try {
            setSendingRequest(tripmateId);
            const response = await fetch("/api/tripmates", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    suggestedToId: tripmateId,
                    message:
                        message ||
                        "Hi! I think we'd make great travel companions. Would you like to connect?",
                }),
            });

            if (!response.ok) {
                throw new Error("Failed to send request");
            }

            // Update the tripmate to show request sent
            setTripmates((prev) =>
                prev.map((t) =>
                    t.id === tripmateId ? { ...t, requestSent: true } : t
                )
            );
        } catch (err) {
            console.error("Error sending request:", err);
        } finally {
            setSendingRequest(null);
        }
    };

    const handleShareTripmate = (tripmate: Tripmate) => {
        const shareText = `Check out this amazing traveler: ${tripmate.name}! ${tripmate.matchReason}`;

        if (navigator.share) {
            navigator.share({
                title: `Travel Companion: ${tripmate.name}`,
                text: shareText,
                url: window.location.href,
            });
        } else {
            navigator.clipboard.writeText(shareText);
        }
    };

    const getCompatibilityColor = (score: number) => {
        if (score >= 0.8) return "text-green-600 bg-green-100";
        if (score >= 0.6) return "text-blue-600 bg-blue-100";
        if (score >= 0.4) return "text-yellow-600 bg-yellow-100";
        return "text-gray-600 bg-gray-100";
    };

    const getCompatibilityText = (score: number) => {
        if (score >= 0.8) return "Excellent Match";
        if (score >= 0.6) return "Great Match";
        if (score >= 0.4) return "Good Match";
        return "Potential Match";
    };

    if (loading) {
        return (
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-gray-900">
                        Find Travel Companions
                    </h2>
                    <div className="flex items-center gap-2">
                        <Users className="w-5 h-5 text-blue-500" />
                        <span className="text-sm text-gray-600">
                            Smart Matching
                        </span>
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[...Array(6)].map((_, i) => (
                        <Card key={i} className="animate-pulse">
                            <CardHeader>
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 bg-gray-200 rounded-full" />
                                    <div>
                                        <div className="h-4 bg-gray-200 rounded w-24" />
                                        <div className="h-3 bg-gray-200 rounded w-16 mt-1" />
                                    </div>
                                </div>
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
                    <Users className="w-12 h-12 mx-auto mb-2" />
                    <p className="text-lg font-medium">
                        Unable to load tripmates
                    </p>
                    <p className="text-sm text-gray-600">{error}</p>
                </div>
                <Button onClick={fetchTripmates} variant="outline">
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
                    <h2 className="text-2xl font-bold text-white">
                        Recommended Travel Companions
                    </h2>
                    <p className="text-white/70 mt-1">
                        Connect with travelers who share your interests and
                        travel style
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-blue-400" />
                    <span className="text-sm text-white/70">
                        Smart Matching
                    </span>
                </div>
            </div>

            {/* User Stats */}
            {showUserStats &&
                (userInterests.length > 0 || userDestinations.length > 0) && (
                    <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6">
                        <h3 className="text-sm font-medium text-white mb-3">
                            Your Travel Profile:
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {userInterests.length > 0 && (
                                <div>
                                    <h4 className="text-xs font-medium text-white/80 mb-1">
                                        Interests
                                    </h4>
                                    <div className="flex flex-wrap gap-1">
                                        {userInterests.map(
                                            (interest, index) => (
                                                <Badge
                                                    key={index}
                                                    variant="secondary"
                                                    className="bg-blue-500/20 text-blue-300 text-xs border border-blue-500/30"
                                                >
                                                    {interest}
                                                </Badge>
                                            )
                                        )}
                                    </div>
                                </div>
                            )}
                            {userDestinations.length > 0 && (
                                <div>
                                    <h4 className="text-xs font-medium text-white/80 mb-1">
                                        Previous Destinations
                                    </h4>
                                    <div className="flex flex-wrap gap-1">
                                        {userDestinations
                                            .slice(0, 5)
                                            .map((destination, index) => (
                                                <Badge
                                                    key={index}
                                                    variant="outline"
                                                    className="text-xs border-white/30 text-white/70"
                                                >
                                                    {destination}
                                                </Badge>
                                            ))}
                                        {userDestinations.length > 5 && (
                                            <Badge
                                                variant="outline"
                                                className="text-xs border-white/30 text-white/70"
                                            >
                                                +{userDestinations.length - 5}{" "}
                                                more
                                            </Badge>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}

            {/* Tripmates Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {tripmates.map((tripmate) => (
                    <Card
                        key={tripmate.id}
                        className="group bg-white/10 backdrop-blur-md border-white/20 hover:bg-white/20 transition-all duration-300 cursor-pointer hover:-translate-y-2"
                        onClick={() => setSelectedTripmate(tripmate)}
                    >
                        <CardHeader className="pb-3">
                            <div className="flex items-start justify-between">
                                <div className="flex items-center gap-3">
                                    <Avatar className="w-12 h-12 border-2 border-white/20">
                                        <AvatarImage
                                            src={tripmate.image || undefined}
                                        />
                                        <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-600 text-white">
                                            {tripmate.name?.charAt(0) || "T"}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <CardTitle className="text-lg text-white">
                                            {tripmate.name}
                                        </CardTitle>
                                        <CardDescription className="flex items-center gap-1 mt-1 text-white/70">
                                            <Globe className="w-4 h-4" />
                                            {tripmate.tripsCompleted} trips
                                            completed
                                        </CardDescription>
                                    </div>
                                </div>

                                {/* Compatibility Score */}
                                <div className="text-right">
                                    <Badge
                                        className={`text-xs ${getCompatibilityColor(
                                            tripmate.compatibilityScore
                                        )}`}
                                    >
                                        {Math.round(
                                            tripmate.compatibilityScore * 100
                                        )}
                                        %
                                    </Badge>
                                    <p className="text-xs text-white/50 mt-1">
                                        {getCompatibilityText(
                                            tripmate.compatibilityScore
                                        )}
                                    </p>
                                </div>
                            </div>
                        </CardHeader>

                        <CardContent className="pt-0">
                            {/* Bio */}
                            <p className="text-sm text-white/70 mb-3 line-clamp-2">
                                {tripmate.bio}
                            </p>

                            {/* Location and Age */}
                            <div className="flex items-center gap-4 text-sm text-white/60 mb-3">
                                <div className="flex items-center gap-1">
                                    <MapPin className="w-4 h-4" />
                                    {tripmate.location}
                                </div>
                                <div className="flex items-center gap-1">
                                    <span>•</span>
                                    <span>{tripmate.age} years old</span>
                                </div>
                            </div>

                            {/* Languages */}
                            {tripmate.languages &&
                                tripmate.languages.length > 0 && (
                                    <div className="mb-3">
                                        <div className="flex flex-wrap gap-1">
                                            {tripmate.languages
                                                .slice(0, 3)
                                                .map((language, index) => (
                                                    <Badge
                                                        key={index}
                                                        variant="secondary"
                                                        className="text-xs bg-blue-500/20 text-blue-300 border border-blue-500/30"
                                                    >
                                                        {language}
                                                    </Badge>
                                                ))}
                                            {tripmate.languages.length > 3 && (
                                                <Badge
                                                    variant="secondary"
                                                    className="text-xs bg-blue-500/20 text-blue-300 border border-blue-500/30"
                                                >
                                                    +
                                                    {tripmate.languages.length -
                                                        3}
                                                </Badge>
                                            )}
                                        </div>
                                    </div>
                                )}

                            {/* Budget and Availability */}
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-4 text-sm text-white/60">
                                    <div className="flex items-center gap-1">
                                        <DollarSign className="w-4 h-4" />
                                        {tripmate.budget}
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <Calendar className="w-4 h-4" />
                                        {tripmate.availability}
                                    </div>
                                </div>
                                <div className="text-xs text-white/50">
                                    {tripmate.lastActive}
                                </div>
                            </div>

                            {/* Common Interests */}
                            {tripmate.commonInterests &&
                                tripmate.commonInterests.length > 0 && (
                                    <div className="mb-3">
                                        <p className="text-xs text-white/50 mb-1">
                                            Common Interests:
                                        </p>
                                        <div className="flex flex-wrap gap-1">
                                            {tripmate.commonInterests
                                                .slice(0, 3)
                                                .map((interest, index) => (
                                                    <Badge
                                                        key={index}
                                                        variant="secondary"
                                                        className="text-xs bg-green-500/20 text-green-300 border border-green-500/30"
                                                    >
                                                        {interest}
                                                    </Badge>
                                                ))}
                                            {tripmate.commonInterests.length >
                                                3 && (
                                                <Badge
                                                    variant="secondary"
                                                    className="text-xs bg-green-500/20 text-green-300 border border-green-500/30"
                                                >
                                                    +
                                                    {tripmate.commonInterests
                                                        .length - 3}
                                                </Badge>
                                            )}
                                        </div>
                                    </div>
                                )}

                            {/* Shared Destinations */}
                            {tripmate.sharedDestinations &&
                                tripmate.sharedDestinations.length > 0 && (
                                    <div className="mb-3">
                                        <p className="text-xs text-white/50 mb-1">
                                            Shared Destinations:
                                        </p>
                                        <div className="flex flex-wrap gap-1">
                                            {tripmate.sharedDestinations
                                                .slice(0, 2)
                                                .map((destination, index) => (
                                                    <Badge
                                                        key={index}
                                                        variant="secondary"
                                                        className="text-xs bg-purple-500/20 text-purple-300 border border-purple-500/30"
                                                    >
                                                        {destination}
                                                    </Badge>
                                                ))}
                                            {tripmate.sharedDestinations
                                                .length > 2 && (
                                                <Badge
                                                    variant="secondary"
                                                    className="text-xs bg-purple-500/20 text-purple-300 border border-purple-500/30"
                                                >
                                                    +
                                                    {tripmate.sharedDestinations
                                                        .length - 2}
                                                </Badge>
                                            )}
                                        </div>
                                    </div>
                                )}

                            {/* Action Buttons */}
                            <div className="flex gap-2">
                                <Button
                                    className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        // Handle connect functionality
                                    }}
                                >
                                    <Users className="w-4 h-4 mr-2" />
                                    Connect
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="border-white/30 text-white/70 hover:bg-white/10 bg-transparent"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setSelectedTripmate(tripmate);
                                    }}
                                >
                                    <ExternalLink className="w-4 h-4" />
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* No Tripmates Found */}
            {tripmates.length === 0 && !loading && (
                <div className="text-center py-12">
                    <div className="p-4 bg-gradient-to-r from-blue-100 to-purple-100 rounded-full w-fit mx-auto mb-6">
                        <Users className="w-16 h-16 text-blue-600" />
                    </div>
                    <h3 className="text-lg font-medium text-white mb-2">
                        No tripmates found
                    </h3>
                    <p className="text-white/70 mb-4">
                        We couldn&apos;t find any travelers that match your
                        profile right now.
                    </p>
                    <p className="text-sm text-white/50">
                        Try updating your travel interests or check back later!
                    </p>
                </div>
            )}

            {/* Tripmate Details Modal */}
            {selectedTripmate && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white/10 backdrop-blur-md rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-white/20">
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center gap-4">
                                    <Avatar className="w-16 h-16 border-2 border-white/20">
                                        <AvatarImage
                                            src={
                                                selectedTripmate.image ||
                                                undefined
                                            }
                                        />
                                        <AvatarFallback className="text-lg bg-gradient-to-r from-blue-500 to-purple-600 text-white">
                                            {selectedTripmate.name?.charAt(0) ||
                                                "T"}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <h3 className="text-xl font-bold text-white">
                                            {selectedTripmate.name}
                                        </h3>
                                        <p className="text-white/70">
                                            {selectedTripmate.tripsCompleted}{" "}
                                            trips completed
                                        </p>
                                    </div>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="text-white hover:bg-white/10"
                                    onClick={() => setSelectedTripmate(null)}
                                >
                                    ×
                                </Button>
                            </div>

                            {/* Compatibility Score */}
                            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 mb-6 border border-white/20">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h4 className="font-medium text-white">
                                            Compatibility Score
                                        </h4>
                                        <p className="text-sm text-white/70">
                                            {selectedTripmate.matchReason}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <Badge
                                            className={`text-lg px-3 py-1 ${getCompatibilityColor(
                                                selectedTripmate.compatibilityScore
                                            )}`}
                                        >
                                            {Math.round(
                                                selectedTripmate.compatibilityScore *
                                                    100
                                            )}
                                            %
                                        </Badge>
                                        <p className="text-sm text-white/50 mt-1">
                                            {getCompatibilityText(
                                                selectedTripmate.compatibilityScore
                                            )}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Details */}
                            <div className="space-y-6">
                                {/* Bio */}
                                {selectedTripmate.bio && (
                                    <div>
                                        <h4 className="font-medium text-white mb-2">
                                            About
                                        </h4>
                                        <p className="text-white/70">
                                            {selectedTripmate.bio}
                                        </p>
                                    </div>
                                )}

                                {/* Travel Style */}
                                <div>
                                    <h4 className="font-medium text-white mb-2">
                                        Travel Style
                                    </h4>
                                    <Badge
                                        variant="outline"
                                        className="border-white/30 text-white/70"
                                    >
                                        {selectedTripmate.travelStyle}
                                    </Badge>
                                </div>

                                {/* Location and Age */}
                                <div>
                                    <h4 className="font-medium text-white mb-2">
                                        Location & Age
                                    </h4>
                                    <div className="flex items-center gap-4 text-sm text-white/70">
                                        <div className="flex items-center gap-1">
                                            <MapPin className="w-4 h-4" />
                                            {selectedTripmate.location}
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <span>•</span>
                                            <span>
                                                {selectedTripmate.age} years old
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Languages */}
                                {selectedTripmate.languages &&
                                    selectedTripmate.languages.length > 0 && (
                                        <div>
                                            <h4 className="font-medium text-white mb-2">
                                                Languages
                                            </h4>
                                            <div className="flex flex-wrap gap-2">
                                                {selectedTripmate.languages.map(
                                                    (language, index) => (
                                                        <Badge
                                                            key={index}
                                                            variant="secondary"
                                                            className="bg-blue-500/20 text-blue-300 border border-blue-500/30"
                                                        >
                                                            {language}
                                                        </Badge>
                                                    )
                                                )}
                                            </div>
                                        </div>
                                    )}

                                {/* Budget and Availability */}
                                <div>
                                    <h4 className="font-medium text-white mb-2">
                                        Budget & Availability
                                    </h4>
                                    <div className="flex items-center gap-4 text-sm text-white/70">
                                        <div className="flex items-center gap-1">
                                            <DollarSign className="w-4 h-4" />
                                            {selectedTripmate.budget}
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <Calendar className="w-4 h-4" />
                                            {selectedTripmate.availability}
                                        </div>
                                    </div>
                                    <p className="text-xs text-white/50 mt-1">
                                        Last active:{" "}
                                        {selectedTripmate.lastActive}
                                    </p>
                                </div>

                                {/* Common Interests */}
                                {selectedTripmate.commonInterests.length >
                                    0 && (
                                    <div>
                                        <h4 className="font-medium text-white mb-2">
                                            Common Interests
                                        </h4>
                                        <div className="flex flex-wrap gap-2">
                                            {selectedTripmate.commonInterests.map(
                                                (interest, index) => (
                                                    <Badge
                                                        key={index}
                                                        variant="secondary"
                                                        className="bg-blue-500/20 text-blue-300 border border-blue-500/30"
                                                    >
                                                        {interest}
                                                    </Badge>
                                                )
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Shared Destinations */}
                                {selectedTripmate.sharedDestinations.length >
                                    0 && (
                                    <div>
                                        <h4 className="font-medium text-white mb-2">
                                            Shared Destinations
                                        </h4>
                                        <div className="flex flex-wrap gap-2">
                                            {selectedTripmate.sharedDestinations.map(
                                                (destination, index) => (
                                                    <Badge
                                                        key={index}
                                                        variant="outline"
                                                        className="border-white/30 text-white/70"
                                                    >
                                                        <MapPin className="w-3 h-3 mr-1" />
                                                        {destination}
                                                    </Badge>
                                                )
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Travel Interests */}
                                {selectedTripmate.travelInterests.length >
                                    0 && (
                                    <div>
                                        <h4 className="font-medium text-white mb-2">
                                            Travel Interests
                                        </h4>
                                        <div className="flex flex-wrap gap-2">
                                            {selectedTripmate.travelInterests.map(
                                                (interest, index) => (
                                                    <Badge
                                                        key={index}
                                                        variant="outline"
                                                        className="border-white/30 text-white/70"
                                                    >
                                                        {interest}
                                                    </Badge>
                                                )
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Action Buttons */}
                                <div className="flex gap-3 pt-6 border-t border-white/20">
                                    <Button
                                        className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                                        onClick={() => {
                                            handleSendRequest(
                                                selectedTripmate.id
                                            );
                                            setSelectedTripmate(null);
                                        }}
                                        disabled={
                                            sendingRequest ===
                                            selectedTripmate.id
                                        }
                                    >
                                        {sendingRequest ===
                                        selectedTripmate.id ? (
                                            "Sending Request..."
                                        ) : (
                                            <>
                                                <UserPlus className="w-4 h-4 mr-2" />
                                                Send Connection Request
                                            </>
                                        )}
                                    </Button>
                                    <Button
                                        variant="outline"
                                        className="border-white/30 text-white/70 hover:bg-white/10"
                                        onClick={() =>
                                            handleShareTripmate(
                                                selectedTripmate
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
