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
    MapPin,
    Star,
    DollarSign,
    Calendar,
    Search,
    TrendingUp,
    Filter,
    ExternalLink,
    Share2,
    Users,
} from "lucide-react";

interface Destination {
    id: string;
    name: string;
    country: string;
    description: string | null;
    imageUrl: string | null;
    rating: number | null;
    tags: string[];
    visitCount: number;
    tips: Array<{
        id: string;
        title: string;
        content: string;
        category: string;
        isVerified: boolean;
    }>;
    bestTimeToVisit: string;
    estimatedCost: string;
    highlights: string[];
}

interface PopularDestinationsProps {
    onDestinationSelect?: (destination: string) => void;
    showFilters?: boolean;
}

export default function PopularDestinations({
    onDestinationSelect,
    showFilters = true,
}: PopularDestinationsProps) {
    const [destinations, setDestinations] = useState<Destination[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCountry, setSelectedCountry] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("");
    const [selectedDestination, setSelectedDestination] =
        useState<Destination | null>(null);
    const [countries, setCountries] = useState<string[]>([]);
    const [categories, setCategories] = useState<string[]>([]);

    useEffect(() => {
        fetchDestinations();
    }, []);

    const fetchDestinations = async () => {
        try {
            setLoading(true);
            const response = await fetch("/api/destinations");

            if (!response.ok) {
                throw new Error("Failed to fetch destinations");
            }

            const data = await response.json();
            setDestinations(data.destinations);

            // Extract unique countries and categories
            const uniqueCountries = [
                ...new Set(
                    data.destinations.map((d: Destination) => d.country)
                ),
            ] as string[];
            const uniqueCategories = [
                ...new Set(
                    data.destinations.flatMap((d: Destination) => d.tags)
                ),
            ] as string[];
            setCountries(uniqueCountries.sort());
            setCategories(uniqueCategories.sort());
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

    const handleShareDestination = (destination: Destination) => {
        const shareText = `Check out this amazing destination: ${destination.name}, ${destination.country}! ${destination.description}`;

        if (navigator.share) {
            navigator.share({
                title: `Travel Destination: ${destination.name}`,
                text: shareText,
                url: window.location.href,
            });
        } else {
            navigator.clipboard.writeText(shareText);
        }
    };

    const filteredDestinations = destinations.filter((destination) => {
        const matchesSearch =
            destination.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            destination.country
                .toLowerCase()
                .includes(searchTerm.toLowerCase()) ||
            destination.description
                ?.toLowerCase()
                .includes(searchTerm.toLowerCase());

        const matchesCountry =
            !selectedCountry || destination.country === selectedCountry;
        const matchesCategory =
            !selectedCategory || destination.tags.includes(selectedCategory);

        return matchesSearch && matchesCountry && matchesCategory;
    });

    if (loading) {
        return (
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-gray-900">
                        Popular Destinations
                    </h2>
                    <div className="flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-purple-500" />
                        <span className="text-sm text-gray-600">
                            Trending Now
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
                        Unable to load destinations
                    </p>
                    <p className="text-sm text-gray-600">{error}</p>
                </div>
                <Button onClick={fetchDestinations} variant="outline">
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
                        Trending Destinations
                    </h2>
                    <p className="text-white/70 mt-1">
                        Discover the most popular and trending travel
                        destinations worldwide
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-blue-400" />
                    <span className="text-sm text-white/70">Updated Daily</span>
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
                                placeholder="Search destinations..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10 bg-white/10 border-white/20 text-white placeholder-white/50 focus:border-blue-500"
                            />
                        </div>
                        <select
                            value={selectedCountry}
                            onChange={(e) => setSelectedCountry(e.target.value)}
                            className="bg-white/10 border border-white/20 rounded-md px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                            <option value="">All Countries</option>
                            {countries.map((country) => (
                                <option key={country} value={country}>
                                    {country}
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

            {/* Destinations Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredDestinations.map((destination) => (
                    <Card
                        key={destination.id}
                        className="group bg-white/10 backdrop-blur-md border-white/20 hover:bg-white/20 transition-all duration-300 cursor-pointer hover:-translate-y-2 overflow-hidden"
                        onClick={() => setSelectedDestination(destination)}
                    >
                        {/* Destination Image */}
                        <div className="relative h-48 overflow-hidden">
                            {destination.imageUrl ? (
                                <img
                                    src={destination.imageUrl}
                                    alt={destination.name}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                            ) : (
                                <div className="w-full h-full bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center">
                                    <MapPin className="w-12 h-12 text-white/50" />
                                </div>
                            )}

                            {/* Rating Badge */}
                            {destination.rating && (
                                <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm rounded-full px-2 py-1 flex items-center gap-1">
                                    <Star className="w-4 h-4 text-yellow-500 fill-current" />
                                    <span className="text-sm font-medium text-gray-900">
                                        {destination.rating}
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
                                        const shareText = `Check out this amazing destination: ${destination.name}, ${destination.country}!`;
                                        if (navigator.share) {
                                            navigator.share({
                                                title: `Destination: ${destination.name}`,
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
                                    <Share2 className="w-4 h-4" />
                                </Button>
                            </div>
                        </div>

                        <CardHeader className="pb-3">
                            <div className="flex items-start justify-between">
                                <div>
                                    <CardTitle className="text-lg text-white">
                                        {destination.name}
                                    </CardTitle>
                                    <CardDescription className="flex items-center gap-1 mt-1 text-white/70">
                                        <MapPin className="w-4 h-4" />
                                        {destination.country}
                                    </CardDescription>
                                </div>
                            </div>
                        </CardHeader>

                        <CardContent className="pt-0">
                            {/* Description */}
                            {destination.description && (
                                <p className="text-sm text-white/70 mb-3 line-clamp-2">
                                    {destination.description}
                                </p>
                            )}

                            {/* Tags */}
                            <div className="mb-3">
                                <div className="flex flex-wrap gap-1">
                                    {destination.tags
                                        .slice(0, 3)
                                        .map((tag, index) => (
                                            <Badge
                                                key={index}
                                                variant="secondary"
                                                className="text-xs bg-blue-500/20 text-blue-300 border border-blue-500/30"
                                            >
                                                {tag}
                                            </Badge>
                                        ))}
                                    {destination.tags.length > 3 && (
                                        <Badge
                                            variant="secondary"
                                            className="text-xs bg-blue-500/20 text-blue-300 border border-blue-500/30"
                                        >
                                            +{destination.tags.length - 3}
                                        </Badge>
                                    )}
                                </div>
                            </div>

                            {/* Stats */}
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-4 text-sm text-white/60">
                                    <div className="flex items-center gap-1">
                                        <Users className="w-4 h-4" />
                                        {destination.visitCount.toLocaleString()}
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <DollarSign className="w-4 h-4" />
                                        {destination.estimatedCost}
                                    </div>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-2">
                                <Button
                                    className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        if (onDestinationSelect) {
                                            onDestinationSelect(
                                                destination.name
                                            );
                                        }
                                    }}
                                >
                                    <MapPin className="w-4 h-4 mr-2" />
                                    Explore
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="border-white/30 text-white/70 hover:bg-white/10 bg-transparent"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setSelectedDestination(destination);
                                    }}
                                >
                                    <ExternalLink className="w-4 h-4" />
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* No Destinations Found */}
            {filteredDestinations.length === 0 && !loading && (
                <div className="text-center py-12">
                    <div className="p-4 bg-gradient-to-r from-blue-100 to-purple-100 rounded-full w-fit mx-auto mb-6">
                        <MapPin className="w-16 h-16 text-blue-600" />
                    </div>
                    <h3 className="text-lg font-medium text-white mb-2">
                        No destinations found
                    </h3>
                    <p className="text-white/70 mb-4">
                        Try adjusting your search criteria or check back later
                        for new destinations.
                    </p>
                </div>
            )}

            {/* Destination Details Modal */}
            {selectedDestination && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white/10 backdrop-blur-md rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-white/20">
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-6">
                                <div>
                                    <h3 className="text-2xl font-bold text-white">
                                        {selectedDestination.name}
                                    </h3>
                                    <p className="text-white/70 flex items-center gap-1">
                                        <MapPin className="w-4 h-4" />
                                        {selectedDestination.country}
                                    </p>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="text-white hover:bg-white/10"
                                    onClick={() => setSelectedDestination(null)}
                                >
                                    ×
                                </Button>
                            </div>

                            {/* Destination Image */}
                            {selectedDestination.imageUrl && (
                                <div className="h-64 rounded-2xl overflow-hidden mb-6">
                                    <img
                                        src={selectedDestination.imageUrl}
                                        alt={selectedDestination.name}
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                            )}

                            {/* Rating and Stats */}
                            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 mb-6 border border-white/20">
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                    {selectedDestination.rating && (
                                        <div className="text-center">
                                            <div className="flex items-center justify-center gap-1 mb-1">
                                                <Star className="w-5 h-5 text-yellow-400 fill-current" />
                                                <span className="text-lg font-bold text-white">
                                                    {selectedDestination.rating}
                                                </span>
                                            </div>
                                            <p className="text-sm text-white/70">
                                                Rating
                                            </p>
                                        </div>
                                    )}
                                    <div className="text-center">
                                        <div className="text-lg font-bold text-white mb-1">
                                            {selectedDestination.visitCount.toLocaleString()}
                                        </div>
                                        <p className="text-sm text-white/70">
                                            Visitors
                                        </p>
                                    </div>
                                    <div className="text-center">
                                        <div className="text-lg font-bold text-white mb-1">
                                            {selectedDestination.estimatedCost}
                                        </div>
                                        <p className="text-sm text-white/70">
                                            Avg. Cost
                                        </p>
                                    </div>
                                    <div className="text-center">
                                        <div className="text-lg font-bold text-white mb-1">
                                            {
                                                selectedDestination.bestTimeToVisit
                                            }
                                        </div>
                                        <p className="text-sm text-white/70">
                                            Best Time
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Details */}
                            <div className="space-y-6">
                                {/* Description */}
                                {selectedDestination.description && (
                                    <div>
                                        <h4 className="font-medium text-white mb-2">
                                            About
                                        </h4>
                                        <p className="text-white/70">
                                            {selectedDestination.description}
                                        </p>
                                    </div>
                                )}

                                {/* Highlights */}
                                {selectedDestination.highlights.length > 0 && (
                                    <div>
                                        <h4 className="font-medium text-white mb-2">
                                            Highlights
                                        </h4>
                                        <ul className="space-y-1">
                                            {selectedDestination.highlights.map(
                                                (highlight, index) => (
                                                    <li
                                                        key={index}
                                                        className="flex items-center gap-2 text-white/70"
                                                    >
                                                        <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                                                        {highlight}
                                                    </li>
                                                )
                                            )}
                                        </ul>
                                    </div>
                                )}

                                {/* Tags */}
                                <div>
                                    <h4 className="font-medium text-white mb-2">
                                        Categories
                                    </h4>
                                    <div className="flex flex-wrap gap-2">
                                        {selectedDestination.tags.map(
                                            (tag, index) => (
                                                <Badge
                                                    key={index}
                                                    variant="secondary"
                                                    className="bg-blue-500/20 text-blue-300 border border-blue-500/30"
                                                >
                                                    {tag}
                                                </Badge>
                                            )
                                        )}
                                    </div>
                                </div>

                                {/* Travel Tips */}
                                {selectedDestination.tips.length > 0 && (
                                    <div>
                                        <h4 className="font-medium text-white mb-3">
                                            Travel Tips
                                        </h4>
                                        <div className="space-y-3">
                                            {selectedDestination.tips
                                                .slice(0, 3)
                                                .map((tip) => (
                                                    <div
                                                        key={tip.id}
                                                        className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20"
                                                    >
                                                        <div className="flex items-start justify-between mb-2">
                                                            <h5 className="font-medium text-white">
                                                                {tip.title}
                                                            </h5>
                                                            {tip.isVerified && (
                                                                <Badge
                                                                    variant="secondary"
                                                                    className="text-xs bg-green-500/20 text-green-300 border border-green-500/30"
                                                                >
                                                                    Verified
                                                                </Badge>
                                                            )}
                                                        </div>
                                                        <p className="text-sm text-white/70">
                                                            {tip.content}
                                                        </p>
                                                    </div>
                                                ))}
                                        </div>
                                    </div>
                                )}

                                {/* Action Buttons */}
                                <div className="flex gap-3 pt-6 border-t border-white/20">
                                    <Button
                                        className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                                        onClick={() => {
                                            if (onDestinationSelect) {
                                                onDestinationSelect(
                                                    selectedDestination.name
                                                );
                                            }
                                            setSelectedDestination(null);
                                        }}
                                    >
                                        <MapPin className="w-4 h-4 mr-2" />
                                        Plan Trip to {selectedDestination.name}
                                    </Button>
                                    <Button
                                        variant="outline"
                                        className="border-white/30 text-white/70 hover:bg-white/10 bg-transparent"
                                        onClick={() => {
                                            const shareText = `Check out this amazing destination: ${selectedDestination.name}, ${selectedDestination.country}!`;
                                            if (navigator.share) {
                                                navigator.share({
                                                    title: `Destination: ${selectedDestination.name}`,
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
