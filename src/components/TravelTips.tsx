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
import { Input } from "@/components/ui/input";
import {
    BookOpen,
    Search,
    Filter,
    CheckCircle,
    AlertCircle,
    MapPin,
    Calendar,
    DollarSign,
    Share2,
    ExternalLink,
    Star,
} from "lucide-react";

interface TravelTip {
    id: string;
    title: string;
    content: string;
    destination: string;
    category: string;
    tags: string[];
    isVerified: boolean;
    createdAt: string;
    author?: string;
    rating?: number;
    helpfulCount?: number;
}

interface TravelTipsProps {
    showFilters?: boolean;
    destinationFilter?: string;
}

export default function TravelTips({
    showFilters = true,
    destinationFilter = "",
}: TravelTipsProps) {
    const [tips, setTips] = useState<TravelTip[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedDestination, setSelectedDestination] =
        useState(destinationFilter);
    const [selectedCategory, setSelectedCategory] = useState("");
    const [selectedTip, setSelectedTip] = useState<TravelTip | null>(null);
    const [destinations, setDestinations] = useState<string[]>([]);
    const [categories, setCategories] = useState<string[]>([]);
    const [statistics, setStatistics] = useState({
        totalTips: 0,
        verifiedTips: 0,
        categories: [] as Array<{ category: string; count: number }>,
        topDestinations: [] as Array<{ destination: string; count: number }>,
    });

    useEffect(() => {
        fetchTips();
    }, [destinationFilter]);

    const fetchTips = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams();
            if (selectedDestination)
                params.append("destination", selectedDestination);
            if (selectedCategory) params.append("category", selectedCategory);

            const response = await fetch(`/api/tips?${params.toString()}`);

            if (!response.ok) {
                throw new Error("Failed to fetch travel tips");
            }

            const data = await response.json();
            setTips(data.tips);
            setStatistics(data.statistics);

            // Extract unique destinations and categories
            const uniqueDestinations = [
                ...new Set(data.tips.map((t: TravelTip) => t.destination)),
            ];
            const uniqueCategories = [
                ...new Set(data.tips.map((t: TravelTip) => t.category)),
            ];
            setDestinations(uniqueDestinations.sort());
            setCategories(uniqueCategories.sort());
        } catch (err) {
            setError(err instanceof Error ? err.message : "An error occurred");
        } finally {
            setLoading(false);
        }
    };

    const handleShareTip = (tip: TravelTip) => {
        const shareText = `Travel Tip: ${tip.title} - ${tip.content.substring(
            0,
            100
        )}...`;

        if (navigator.share) {
            navigator.share({
                title: `Travel Tip: ${tip.title}`,
                text: shareText,
                url: window.location.href,
            });
        } else {
            navigator.clipboard.writeText(shareText);
        }
    };

    const handleMarkHelpful = async (tipId: string) => {
        // This would typically update the helpful count via API
        console.log("Marked tip as helpful:", tipId);
    };

    const filteredTips = tips.filter((tip) => {
        const matchesSearch =
            tip.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            tip.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
            tip.destination.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesDestination =
            !selectedDestination || tip.destination === selectedDestination;
        const matchesCategory =
            !selectedCategory || tip.category === selectedCategory;

        return matchesSearch && matchesDestination && matchesCategory;
    });

    const getCategoryIcon = (category: string) => {
        switch (category.toLowerCase()) {
            case "accommodation":
                return "🏨";
            case "transportation":
                return "🚗";
            case "food":
                return "🍽️";
            case "safety":
                return "🛡️";
            case "budget":
                return "💰";
            case "culture":
                return "🏛️";
            case "weather":
                return "🌤️";
            case "packing":
                return "🧳";
            default:
                return "💡";
        }
    };

    const getCategoryColor = (category: string) => {
        switch (category.toLowerCase()) {
            case "accommodation":
                return "bg-blue-100 text-blue-800";
            case "transportation":
                return "bg-green-100 text-green-800";
            case "food":
                return "bg-orange-100 text-orange-800";
            case "safety":
                return "bg-red-100 text-red-800";
            case "budget":
                return "bg-yellow-100 text-yellow-800";
            case "culture":
                return "bg-purple-100 text-purple-800";
            case "weather":
                return "bg-cyan-100 text-cyan-800";
            case "packing":
                return "bg-gray-100 text-gray-800";
            default:
                return "bg-gray-100 text-gray-800";
        }
    };

    if (loading) {
        return (
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-gray-900">
                        Travel Tips
                    </h2>
                    <div className="flex items-center gap-2">
                        <BookOpen className="w-5 h-5 text-orange-500" />
                        <span className="text-sm text-gray-600">
                            Expert Advice
                        </span>
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {[...Array(6)].map((_, i) => (
                        <Card key={i} className="animate-pulse">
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
                    <BookOpen className="w-12 h-12 mx-auto mb-2" />
                    <p className="text-lg font-medium">
                        Unable to load travel tips
                    </p>
                    <p className="text-sm text-gray-600">{error}</p>
                </div>
                <Button onClick={fetchTips} variant="outline">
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
                        Expert Travel Tips
                    </h2>
                    <p className="text-white/70 mt-1">
                        Discover insider knowledge and proven strategies for
                        better travel
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-blue-400" />
                    <span className="text-sm text-white/70">
                        Expert Curated
                    </span>
                </div>
            </div>

            {/* Filters */}
            {showFilters && (
                <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-white/50" />
                            <Input
                                type="text"
                                placeholder="Search tips..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10 bg-white/10 border-white/20 text-white placeholder-white/50 focus:border-blue-500"
                            />
                        </div>
                        <select
                            value={selectedDestination}
                            onChange={(e) =>
                                setSelectedDestination(e.target.value)
                            }
                            className="bg-white/10 border border-white/20 rounded-md px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                            <option value="">All Destinations</option>
                            {destinations.map((destination) => (
                                <option key={destination} value={destination}>
                                    {destination}
                                </option>
                            ))}
                        </select>
                        <select
                            value={selectedCategory}
                            onChange={(e) =>
                                setSelectedCategory(e.target.value)
                            }
                            className="bg-white/10 border border-white/20 rounded-md px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                            <option value="">All Categories</option>
                            {categories.map((category) => (
                                <option key={category} value={category}>
                                    {category}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            )}

            {/* Tips Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredTips.map((tip) => (
                    <Card
                        key={tip.id}
                        className="group bg-white/10 backdrop-blur-md border-white/20 hover:bg-white/20 transition-all duration-300 cursor-pointer hover:-translate-y-2"
                        onClick={() => setSelectedTip(tip)}
                    >
                        <CardHeader className="pb-3">
                            <div className="flex items-start justify-between">
                                <div>
                                    <CardTitle className="text-lg text-white">
                                        {tip.title}
                                    </CardTitle>
                                    <CardDescription className="flex items-center gap-1 mt-1 text-white/70">
                                        <MapPin className="w-4 h-4" />
                                        {tip.destination}
                                    </CardDescription>
                                </div>
                                {tip.isVerified && (
                                    <div className="flex items-center gap-1">
                                        <CheckCircle className="w-4 h-4 text-green-400 fill-current" />
                                        <span className="text-sm text-white font-medium">
                                            Verified
                                        </span>
                                    </div>
                                )}
                            </div>
                        </CardHeader>

                        <CardContent className="pt-0">
                            {/* Content */}
                            <p className="text-sm text-white/70 mb-3 line-clamp-3">
                                {tip.content}
                            </p>

                            {/* Tags */}
                            <div className="mb-3">
                                <div className="flex flex-wrap gap-1">
                                    {tip.tags.slice(0, 3).map((tag, index) => (
                                        <Badge
                                            key={index}
                                            variant="secondary"
                                            className="text-xs bg-blue-500/20 text-blue-300 border border-blue-500/30"
                                        >
                                            {tag}
                                        </Badge>
                                    ))}
                                    {tip.tags.length > 3 && (
                                        <Badge
                                            variant="secondary"
                                            className="text-xs bg-blue-500/20 text-blue-300 border border-blue-500/30"
                                        >
                                            +{tip.tags.length - 3}
                                        </Badge>
                                    )}
                                </div>
                            </div>

                            {/* Stats */}
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-4 text-sm text-white/60">
                                    {tip.rating && (
                                        <div className="flex items-center gap-1">
                                            <Star className="w-4 h-4 text-yellow-400 fill-current" />
                                            {tip.rating}
                                        </div>
                                    )}
                                    {tip.helpfulCount && (
                                        <div className="flex items-center gap-1">
                                            <CheckCircle className="w-4 h-4" />
                                            {tip.helpfulCount}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-2">
                                <Button
                                    className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        // Handle save/bookmark functionality
                                    }}
                                >
                                    <BookOpen className="w-4 h-4 mr-2" />
                                    Save
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="border-white/30 text-white/70 hover:bg-white/10 bg-transparent"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setSelectedTip(tip);
                                    }}
                                >
                                    <ExternalLink className="w-4 h-4" />
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* No Tips Found */}
            {filteredTips.length === 0 && !loading && (
                <div className="text-center py-12">
                    <div className="p-4 bg-gradient-to-r from-blue-100 to-purple-100 rounded-full w-fit mx-auto mb-6">
                        <BookOpen className="w-16 h-16 text-blue-600" />
                    </div>
                    <h3 className="text-lg font-medium text-white mb-2">
                        No tips found
                    </h3>
                    <p className="text-white/70 mb-4">
                        Try adjusting your search criteria or check back later
                        for new tips.
                    </p>
                </div>
            )}

            {/* Tip Details Modal */}
            {selectedTip && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white/10 backdrop-blur-md rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-white/20">
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-6">
                                <div>
                                    <h3 className="text-2xl font-bold text-white">
                                        {selectedTip.title}
                                    </h3>
                                    <p className="text-white/70 flex items-center gap-1">
                                        <MapPin className="w-4 h-4" />
                                        {selectedTip.destination}
                                    </p>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="text-white hover:bg-white/10"
                                    onClick={() => setSelectedTip(null)}
                                >
                                    ×
                                </Button>
                            </div>

                            {/* Tip Stats */}
                            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 mb-6 border border-white/20">
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                    <div className="text-center">
                                        <div className="text-lg font-bold text-white mb-1">
                                            {selectedTip.category}
                                        </div>
                                        <p className="text-sm text-white/70">
                                            Category
                                        </p>
                                    </div>
                                    {selectedTip.rating && (
                                        <div className="text-center">
                                            <div className="flex items-center justify-center gap-1 mb-1">
                                                <Star className="w-5 h-5 text-yellow-400 fill-current" />
                                                <span className="text-lg font-bold text-white">
                                                    {selectedTip.rating}
                                                </span>
                                            </div>
                                            <p className="text-sm text-white/70">
                                                Rating
                                            </p>
                                        </div>
                                    )}
                                    {selectedTip.helpfulCount && (
                                        <div className="text-center">
                                            <div className="text-lg font-bold text-white mb-1">
                                                {selectedTip.helpfulCount}
                                            </div>
                                            <p className="text-sm text-white/70">
                                                Helpful
                                            </p>
                                        </div>
                                    )}
                                    <div className="text-center">
                                        <div className="text-lg font-bold text-white mb-1">
                                            {new Date(
                                                selectedTip.createdAt
                                            ).toLocaleDateString()}
                                        </div>
                                        <p className="text-sm text-white/70">
                                            Created
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Details */}
                            <div className="space-y-6">
                                {/* Content */}
                                <div>
                                    <h4 className="font-medium text-white mb-2">
                                        Tip Details
                                    </h4>
                                    <p className="text-white/70 leading-relaxed">
                                        {selectedTip.content}
                                    </p>
                                </div>

                                {/* Tags */}
                                <div>
                                    <h4 className="font-medium text-white mb-2">
                                        Tags
                                    </h4>
                                    <div className="flex flex-wrap gap-2">
                                        {selectedTip.tags.map((tag, index) => (
                                            <Badge
                                                key={index}
                                                variant="secondary"
                                                className="bg-blue-500/20 text-blue-300 border border-blue-500/30"
                                            >
                                                {tag}
                                            </Badge>
                                        ))}
                                    </div>
                                </div>

                                {/* Author */}
                                {selectedTip.author && (
                                    <div>
                                        <h4 className="font-medium text-white mb-2">
                                            Author
                                        </h4>
                                        <p className="text-white/70">
                                            {selectedTip.author}
                                        </p>
                                    </div>
                                )}

                                {/* Action Buttons */}
                                <div className="flex gap-3 pt-6 border-t border-white/20">
                                    <Button
                                        className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                                        onClick={() => {
                                            // Handle save functionality
                                            setSelectedTip(null);
                                        }}
                                    >
                                        <BookOpen className="w-4 h-4 mr-2" />
                                        Save Tip
                                    </Button>
                                    <Button
                                        variant="outline"
                                        className="border-white/30 text-white/70 hover:bg-white/10 bg-transparent"
                                        onClick={() => {
                                            const shareText = `Travel Tip: ${
                                                selectedTip.title
                                            } - ${selectedTip.content.substring(
                                                0,
                                                100
                                            )}...`;
                                            if (navigator.share) {
                                                navigator.share({
                                                    title: `Travel Tip: ${selectedTip.title}`,
                                                    text: shareText,
                                                    url: window.location.href,
                                                });
                                            } else {
                                                navigator.clipboard.writeText(
                                                    shareText
                                                );
                                            }
                                        }}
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
