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
                    <h2 className="text-2xl font-bold text-gray-900">
                        Find Travel Companions
                    </h2>
                    <p className="text-gray-600 mt-1">
                        Connect with travelers who share your interests and
                        travel style
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-blue-500" />
                    <span className="text-sm text-gray-600">
                        Smart Matching
                    </span>
                </div>
            </div>

            {/* User Stats */}
            {showUserStats &&
                (userInterests.length > 0 || userDestinations.length > 0) && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <h3 className="text-sm font-medium text-blue-800 mb-3">
                            Your Travel Profile:
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {userInterests.length > 0 && (
                                <div>
                                    <h4 className="text-xs font-medium text-blue-700 mb-1">
                                        Interests
                                    </h4>
                                    <div className="flex flex-wrap gap-1">
                                        {userInterests.map(
                                            (interest, index) => (
                                                <Badge
                                                    key={index}
                                                    variant="secondary"
                                                    className="bg-blue-100 text-blue-800 text-xs"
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
                                    <h4 className="text-xs font-medium text-blue-700 mb-1">
                                        Previous Destinations
                                    </h4>
                                    <div className="flex flex-wrap gap-1">
                                        {userDestinations
                                            .slice(0, 5)
                                            .map((destination, index) => (
                                                <Badge
                                                    key={index}
                                                    variant="outline"
                                                    className="text-xs"
                                                >
                                                    {destination}
                                                </Badge>
                                            ))}
                                        {userDestinations.length > 5 && (
                                            <Badge
                                                variant="outline"
                                                className="text-xs"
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
                        className="group hover:shadow-lg transition-all duration-200 cursor-pointer"
                        onClick={() => setSelectedTripmate(tripmate)}
                    >
                        <CardHeader className="pb-3">
                            <div className="flex items-start justify-between">
                                <div className="flex items-center gap-3">
                                    <Avatar className="w-12 h-12">
                                        <AvatarImage
                                            src={tripmate.image || undefined}
                                        />
                                        <AvatarFallback>
                                            {tripmate.name?.charAt(0) || "T"}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <CardTitle className="text-lg">
                                            {tripmate.name}
                                        </CardTitle>
                                        <CardDescription className="flex items-center gap-1 mt-1">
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
                                    <p className="text-xs text-gray-500 mt-1">
                                        {getCompatibilityText(
                                            tripmate.compatibilityScore
                                        )}
                                    </p>
                                </div>
                            </div>
                        </CardHeader>

                        <CardContent className="pt-0">
                            {/* Bio */}
                            {tripmate.bio && (
                                <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                                    {tripmate.bio}
                                </p>
                            )}

                            {/* Travel Style */}
                            <div className="mb-3">
                                <Badge variant="outline" className="text-xs">
                                    {tripmate.travelStyle}
                                </Badge>
                            </div>

                            {/* Common Interests */}
                            {tripmate.commonInterests.length > 0 && (
                                <div className="mb-3">
                                    <h4 className="text-xs font-medium text-gray-700 mb-1">
                                        Common Interests
                                    </h4>
                                    <div className="flex flex-wrap gap-1">
                                        {tripmate.commonInterests
                                            .slice(0, 3)
                                            .map((interest, index) => (
                                                <Badge
                                                    key={index}
                                                    variant="secondary"
                                                    className="text-xs bg-green-100 text-green-800"
                                                >
                                                    {interest}
                                                </Badge>
                                            ))}
                                        {tripmate.commonInterests.length >
                                            3 && (
                                            <Badge
                                                variant="secondary"
                                                className="text-xs bg-green-100 text-green-800"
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
                            {tripmate.sharedDestinations.length > 0 && (
                                <div className="mb-3">
                                    <h4 className="text-xs font-medium text-gray-700 mb-1">
                                        Shared Destinations
                                    </h4>
                                    <div className="flex flex-wrap gap-1">
                                        {tripmate.sharedDestinations
                                            .slice(0, 2)
                                            .map((destination, index) => (
                                                <Badge
                                                    key={index}
                                                    variant="outline"
                                                    className="text-xs"
                                                >
                                                    <MapPin className="w-3 h-3 mr-1" />
                                                    {destination}
                                                </Badge>
                                            ))}
                                        {tripmate.sharedDestinations.length >
                                            2 && (
                                            <Badge
                                                variant="outline"
                                                className="text-xs"
                                            >
                                                +
                                                {tripmate.sharedDestinations
                                                    .length - 2}{" "}
                                                more
                                            </Badge>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Action Buttons */}
                            <div className="flex gap-2 mt-4">
                                <Button
                                    className="flex-1"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleSendRequest(tripmate.id);
                                    }}
                                    disabled={sendingRequest === tripmate.id}
                                >
                                    {sendingRequest === tripmate.id ? (
                                        "Sending..."
                                    ) : (
                                        <>
                                            <UserPlus className="w-4 h-4 mr-2" />
                                            Connect
                                        </>
                                    )}
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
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
                    <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                        No tripmates found
                    </h3>
                    <p className="text-gray-600 mb-4">
                        We couldn't find any travelers that match your profile
                        right now.
                    </p>
                    <p className="text-sm text-gray-500">
                        Try updating your travel interests or check back later!
                    </p>
                </div>
            )}

            {/* Tripmate Details Modal */}
            {selectedTripmate && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center gap-4">
                                    <Avatar className="w-16 h-16">
                                        <AvatarImage
                                            src={
                                                selectedTripmate.image ||
                                                undefined
                                            }
                                        />
                                        <AvatarFallback className="text-lg">
                                            {selectedTripmate.name?.charAt(0) ||
                                                "T"}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <h3 className="text-xl font-bold">
                                            {selectedTripmate.name}
                                        </h3>
                                        <p className="text-gray-600">
                                            {selectedTripmate.tripsCompleted}{" "}
                                            trips completed
                                        </p>
                                    </div>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setSelectedTripmate(null)}
                                >
                                    ×
                                </Button>
                            </div>

                            {/* Compatibility Score */}
                            <div className="bg-gray-50 rounded-lg p-4 mb-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h4 className="font-medium">
                                            Compatibility Score
                                        </h4>
                                        <p className="text-sm text-gray-600">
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
                                        <p className="text-sm text-gray-500 mt-1">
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
                                        <h4 className="font-medium mb-2">
                                            About
                                        </h4>
                                        <p className="text-gray-600">
                                            {selectedTripmate.bio}
                                        </p>
                                    </div>
                                )}

                                {/* Travel Style */}
                                <div>
                                    <h4 className="font-medium mb-2">
                                        Travel Style
                                    </h4>
                                    <Badge variant="outline">
                                        {selectedTripmate.travelStyle}
                                    </Badge>
                                </div>

                                {/* Common Interests */}
                                {selectedTripmate.commonInterests.length >
                                    0 && (
                                    <div>
                                        <h4 className="font-medium mb-2">
                                            Common Interests
                                        </h4>
                                        <div className="flex flex-wrap gap-2">
                                            {selectedTripmate.commonInterests.map(
                                                (interest, index) => (
                                                    <Badge
                                                        key={index}
                                                        variant="secondary"
                                                        className="bg-green-100 text-green-800"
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
                                        <h4 className="font-medium mb-2">
                                            Shared Destinations
                                        </h4>
                                        <div className="flex flex-wrap gap-2">
                                            {selectedTripmate.sharedDestinations.map(
                                                (destination, index) => (
                                                    <Badge
                                                        key={index}
                                                        variant="outline"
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
                                        <h4 className="font-medium mb-2">
                                            Travel Interests
                                        </h4>
                                        <div className="flex flex-wrap gap-2">
                                            {selectedTripmate.travelInterests.map(
                                                (interest, index) => (
                                                    <Badge
                                                        key={index}
                                                        variant="outline"
                                                    >
                                                        {interest}
                                                    </Badge>
                                                )
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Action Buttons */}
                                <div className="flex gap-3 pt-6 border-t">
                                    <Button
                                        className="flex-1"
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
