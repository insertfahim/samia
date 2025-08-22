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
            ];
            const uniqueCategories = [
                ...new Set(
                    data.destinations.flatMap((d: Destination) => d.tags)
                ),
            ];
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
                    <h2 className="text-2xl font-bold text-gray-900">
                        Popular Destinations
                    </h2>
                    <p className="text-gray-600 mt-1">
                        Discover trending travel destinations around the world
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-purple-500" />
                    <span className="text-sm text-gray-600">Trending Now</span>
                </div>
            </div>

            {/* Filters */}
            {showFilters && (
                <div className="bg-white rounded-lg shadow-sm border p-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Search
                            </label>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <Input
                                    placeholder="Search destinations..."
                                    value={searchTerm}
                                    onChange={(e) =>
                                        setSearchTerm(e.target.value)
                                    }
                                    className="pl-10"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Country
                            </label>
                            <select
                                value={selectedCountry}
                                onChange={(e) =>
                                    setSelectedCountry(e.target.value)
                                }
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="">All Countries</option>
                                {countries.map((country) => (
                                    <option key={country} value={country}>
                                        {country}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Category
                            </label>
                            <select
                                value={selectedCategory}
                                onChange={(e) =>
                                    setSelectedCategory(e.target.value)
                                }
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                </div>
            )}

            {/* Destinations Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredDestinations.map((destination) => (
                    <Card
                        key={destination.id}
                        className="group hover:shadow-lg transition-all duration-200 cursor-pointer"
                        onClick={() => setSelectedDestination(destination)}
                    >
                        {/* Destination Image */}
                        <div className="relative h-48 overflow-hidden rounded-t-lg">
                            {destination.imageUrl ? (
                                <img
                                    src={destination.imageUrl}
                                    alt={destination.name}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                                />
                            ) : (
                                <div className="w-full h-full bg-gradient-to-br from-purple-400 to-pink-500 flex items-center justify-center">
                                    <MapPin className="w-12 h-12 text-white" />
                                </div>
                            )}

                            {/* Rating Badge */}
                            {destination.rating && (
                                <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm rounded-full px-2 py-1 flex items-center gap-1">
                                    <Star className="w-4 h-4 text-yellow-500 fill-current" />
                                    <span className="text-sm font-medium">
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
                                        handleShareDestination(destination);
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
                                        {destination.name}
                                    </CardTitle>
                                    <CardDescription className="flex items-center gap-1 mt-1">
                                        <MapPin className="w-4 h-4" />
                                        {destination.country}
                                    </CardDescription>
                                </div>
                            </div>
                        </CardHeader>

                        <CardContent className="pt-0">
                            {/* Description */}
                            <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                                {destination.description}
                            </p>

                            {/* Tags */}
                            <div className="flex flex-wrap gap-1 mb-3">
                                {destination.tags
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
                                {destination.tags.length > 3 && (
                                    <Badge
                                        variant="outline"
                                        className="text-xs"
                                    >
                                        +{destination.tags.length - 3} more
                                    </Badge>
                                )}
                            </div>

                            {/* Quick Info */}
                            <div className="space-y-2 text-sm">
                                <div className="flex items-center gap-2 text-gray-600">
                                    <DollarSign className="w-4 h-4" />
                                    <span>{destination.estimatedCost}</span>
                                </div>
                                <div className="flex items-center gap-2 text-gray-600">
                                    <Calendar className="w-4 h-4" />
                                    <span>{destination.bestTimeToVisit}</span>
                                </div>
                                <div className="flex items-center gap-2 text-gray-600">
                                    <TrendingUp className="w-4 h-4" />
                                    <span>
                                        {destination.visitCount.toLocaleString()}{" "}
                                        visits
                                    </span>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-2 mt-4">
                                <Button
                                    className="flex-1"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleDestinationSelect(
                                            destination.name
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

            {/* No Results */}
            {filteredDestinations.length === 0 && !loading && (
                <div className="text-center py-12">
                    <MapPin className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                        No destinations found
                    </h3>
                    <p className="text-gray-600 mb-4">
                        Try adjusting your search criteria or filters.
                    </p>
                    <Button
                        variant="outline"
                        onClick={() => {
                            setSearchTerm("");
                            setSelectedCountry("");
                            setSelectedCategory("");
                        }}
                    >
                        Clear Filters
                    </Button>
                </div>
            )}

            {/* Destination Details Modal */}
            {selectedDestination && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-xl font-bold">
                                    {selectedDestination.name}
                                </h3>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setSelectedDestination(null)}
                                >
                                    ×
                                </Button>
                            </div>

                            {/* Destination Image */}
                            {selectedDestination.imageUrl && (
                                <div className="h-64 rounded-lg overflow-hidden mb-4">
                                    <img
                                        src={selectedDestination.imageUrl}
                                        alt={selectedDestination.name}
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                            )}

                            {/* Details */}
                            <div className="space-y-4">
                                <div>
                                    <h4 className="font-medium mb-2">About</h4>
                                    <p className="text-gray-600">
                                        {selectedDestination.description}
                                    </p>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <h4 className="font-medium mb-1">
                                            Estimated Cost
                                        </h4>
                                        <p className="text-gray-600">
                                            {selectedDestination.estimatedCost}
                                        </p>
                                    </div>
                                    <div>
                                        <h4 className="font-medium mb-1">
                                            Best Time to Visit
                                        </h4>
                                        <p className="text-gray-600">
                                            {
                                                selectedDestination.bestTimeToVisit
                                            }
                                        </p>
                                    </div>
                                </div>

                                {/* Highlights */}
                                {selectedDestination.highlights.length > 0 && (
                                    <div>
                                        <h4 className="font-medium mb-2">
                                            Highlights
                                        </h4>
                                        <div className="flex flex-wrap gap-2">
                                            {selectedDestination.highlights.map(
                                                (highlight, index) => (
                                                    <Badge
                                                        key={index}
                                                        variant="secondary"
                                                    >
                                                        {highlight}
                                                    </Badge>
                                                )
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Travel Tips */}
                                {selectedDestination.tips.length > 0 && (
                                    <div>
                                        <h4 className="font-medium mb-2">
                                            Travel Tips
                                        </h4>
                                        <div className="space-y-2">
                                            {selectedDestination.tips.map(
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
                                                selectedDestination.name
                                            );
                                            setSelectedDestination(null);
                                        }}
                                    >
                                        Start Planning This Trip
                                    </Button>
                                    <Button
                                        variant="outline"
                                        onClick={() =>
                                            handleShareDestination(
                                                selectedDestination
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
