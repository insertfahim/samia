"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
    Star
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
    destinationFilter = ""
}: TravelTipsProps) {
    const [tips, setTips] = useState<TravelTip[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedDestination, setSelectedDestination] = useState(destinationFilter);
    const [selectedCategory, setSelectedCategory] = useState("");
    const [selectedTip, setSelectedTip] = useState<TravelTip | null>(null);
    const [destinations, setDestinations] = useState<string[]>([]);
    const [categories, setCategories] = useState<string[]>([]);
    const [statistics, setStatistics] = useState({
        totalTips: 0,
        verifiedTips: 0,
        categories: [] as Array<{category: string, count: number}>,
        topDestinations: [] as Array<{destination: string, count: number}>
    });

    useEffect(() => {
        fetchTips();
    }, [destinationFilter]);

    const fetchTips = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams();
            if (selectedDestination) params.append("destination", selectedDestination);
            if (selectedCategory) params.append("category", selectedCategory);
            
            const response = await fetch(`/api/tips?${params.toString()}`);
            
            if (!response.ok) {
                throw new Error("Failed to fetch travel tips");
            }

            const data = await response.json();
            setTips(data.tips);
            setStatistics(data.statistics);
            
            // Extract unique destinations and categories
            const uniqueDestinations = [...new Set(data.tips.map((t: TravelTip) => t.destination))];
            const uniqueCategories = [...new Set(data.tips.map((t: TravelTip) => t.category))];
            setDestinations(uniqueDestinations.sort());
            setCategories(uniqueCategories.sort());
        } catch (err) {
            setError(err instanceof Error ? err.message : "An error occurred");
        } finally {
            setLoading(false);
        }
    };

    const handleShareTip = (tip: TravelTip) => {
        const shareText = `Travel Tip: ${tip.title} - ${tip.content.substring(0, 100)}...`;
        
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

    const filteredTips = tips.filter(tip => {
        const matchesSearch = tip.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            tip.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            tip.destination.toLowerCase().includes(searchTerm.toLowerCase());
        
        const matchesDestination = !selectedDestination || tip.destination === selectedDestination;
        const matchesCategory = !selectedCategory || tip.category === selectedCategory;
        
        return matchesSearch && matchesDestination && matchesCategory;
    });

    const getCategoryIcon = (category: string) => {
        switch (category.toLowerCase()) {
            case "accommodation": return "🏨";
            case "transportation": return "🚗";
            case "food": return "🍽️";
            case "safety": return "🛡️";
            case "budget": return "💰";
            case "culture": return "🏛️";
            case "weather": return "🌤️";
            case "packing": return "🧳";
            default: return "💡";
        }
    };

    const getCategoryColor = (category: string) => {
        switch (category.toLowerCase()) {
            case "accommodation": return "bg-blue-100 text-blue-800";
            case "transportation": return "bg-green-100 text-green-800";
            case "food": return "bg-orange-100 text-orange-800";
            case "safety": return "bg-red-100 text-red-800";
            case "budget": return "bg-yellow-100 text-yellow-800";
            case "culture": return "bg-purple-100 text-purple-800";
            case "weather": return "bg-cyan-100 text-cyan-800";
            case "packing": return "bg-gray-100 text-gray-800";
            default: return "bg-gray-100 text-gray-800";
        }
    };

    if (loading) {
        return (
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-gray-900">Travel Tips</h2>
                    <div className="flex items-center gap-2">
                        <BookOpen className="w-5 h-5 text-orange-500" />
                        <span className="text-sm text-gray-600">Expert Advice</span>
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
                    <p className="text-lg font-medium">Unable to load travel tips</p>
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
                    <h2 className="text-2xl font-bold text-gray-900">Travel Tips</h2>
                    <p className="text-gray-600 mt-1">
                        Expert advice and insights from experienced travelers
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-orange-500" />
                    <span className="text-sm text-gray-600">Expert Advice</span>
                </div>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-2">
                            <BookOpen className="w-5 h-5 text-blue-500" />
                            <div>
                                <p className="text-2xl font-bold">{statistics.totalTips}</p>
                                <p className="text-sm text-gray-600">Total Tips</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-2">
                            <CheckCircle className="w-5 h-5 text-green-500" />
                            <div>
                                <p className="text-2xl font-bold">{statistics.verifiedTips}</p>
                                <p className="text-sm text-gray-600">Verified</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-2">
                            <Filter className="w-5 h-5 text-purple-500" />
                            <div>
                                <p className="text-2xl font-bold">{statistics.categories.length}</p>
                                <p className="text-sm text-gray-600">Categories</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-2">
                            <MapPin className="w-5 h-5 text-orange-500" />
                            <div>
                                <p className="text-2xl font-bold">{statistics.topDestinations.length}</p>
                                <p className="text-sm text-gray-600">Destinations</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Filters */}
            {showFilters && (
                <div className="bg-white rounded-lg shadow-sm border p-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Search Tips
                            </label>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <Input
                                    placeholder="Search tips..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Destination
                            </label>
                            <select
                                value={selectedDestination}
                                onChange={(e) => setSelectedDestination(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="">All Destinations</option>
                                {destinations.map(destination => (
                                    <option key={destination} value={destination}>{destination}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Category
                            </label>
                            <select
                                value={selectedCategory}
                                onChange={(e) => setSelectedCategory(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="">All Categories</option>
                                {categories.map(category => (
                                    <option key={category} value={category}>{category}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>
            )}

            {/* Tips Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredTips.map((tip) => (
                    <Card 
                        key={tip.id} 
                        className="group hover:shadow-lg transition-all duration-200 cursor-pointer"
                        onClick={() => setSelectedTip(tip)}
                    >
                        <CardHeader className="pb-3">
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="text-lg">{getCategoryIcon(tip.category)}</span>
                                        <Badge className={getCategoryColor(tip.category)}>
                                            {tip.category}
                                        </Badge>
                                        {tip.isVerified && (
                                            <Badge variant="secondary" className="text-xs">
                                                <CheckCircle className="w-3 h-3 mr-1" />
                                                Verified
                                            </Badge>
                                        )}
                                    </div>
                                    <CardTitle className="text-lg line-clamp-2">{tip.title}</CardTitle>
                                    <CardDescription className="flex items-center gap-1 mt-1">
                                        <MapPin className="w-4 h-4" />
                                        {tip.destination}
                                    </CardDescription>
                                </div>
                            </div>
                        </CardHeader>

                        <CardContent className="pt-0">
                            {/* Content Preview */}
                            <p className="text-sm text-gray-600 mb-3 line-clamp-3">
                                {tip.content}
                            </p>

                            {/* Tags */}
                            {tip.tags && tip.tags.length > 0 && (
                                <div className="flex flex-wrap gap-1 mb-3">
                                    {tip.tags.slice(0, 3).map((tag, index) => (
                                        <Badge key={index} variant="outline" className="text-xs">
                                            {tag}
                                        </Badge>
                                    ))}
                                    {tip.tags.length > 3 && (
                                        <Badge variant="outline" className="text-xs">
                                            +{tip.tags.length - 3} more
                                        </Badge>
                                    )}
                                </div>
                            )}

                            {/* Meta Info */}
                            <div className="flex items-center justify-between text-sm text-gray-500">
                                <div className="flex items-center gap-4">
                                    {tip.rating && (
                                        <div className="flex items-center gap-1">
                                            <Star className="w-4 h-4 text-yellow-500 fill-current" />
                                            <span>{tip.rating}</span>
                                        </div>
                                    )}
                                    {tip.helpfulCount && (
                                        <span>{tip.helpfulCount} found helpful</span>
                                    )}
                                </div>
                                <span>{new Date(tip.createdAt).toLocaleDateString()}</span>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-2 mt-4">
                                <Button 
                                    className="flex-1"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setSelectedTip(tip);
                                    }}
                                >
                                    Read More
                                </Button>
                                <Button 
                                    variant="outline" 
                                    size="sm"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleShareTip(tip);
                                    }}
                                >
                                    <Share2 className="w-4 h-4" />
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* No Results */}
            {filteredTips.length === 0 && !loading && (
                <div className="text-center py-12">
                    <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No travel tips found</h3>
                    <p className="text-gray-600 mb-4">
                        Try adjusting your search criteria or filters.
                    </p>
                    <Button
                        variant="outline"
                        onClick={() => {
                            setSearchTerm("");
                            setSelectedDestination("");
                            setSelectedCategory("");
                        }}
                    >
                        Clear Filters
                    </Button>
                </div>
            )}

            {/* Tip Details Modal */}
            {selectedTip && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-2">
                                    <span className="text-2xl">{getCategoryIcon(selectedTip.category)}</span>
                                    <div>
                                        <h3 className="text-xl font-bold">{selectedTip.title}</h3>
                                        <p className="text-sm text-gray-600">{selectedTip.destination}</p>
                                    </div>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setSelectedTip(null)}
                                >
                                    ×
                                </Button>
                            </div>

                            {/* Category and Verification Badges */}
                            <div className="flex items-center gap-2 mb-4">
                                <Badge className={getCategoryColor(selectedTip.category)}>
                                    {selectedTip.category}
                                </Badge>
                                {selectedTip.isVerified && (
                                    <Badge variant="secondary">
                                        <CheckCircle className="w-3 h-3 mr-1" />
                                        Verified Tip
                                    </Badge>
                                )}
                            </div>

                            {/* Content */}
                            <div className="prose max-w-none mb-6">
                                <p className="text-gray-700 leading-relaxed">{selectedTip.content}</p>
                            </div>

                            {/* Tags */}
                            {selectedTip.tags && selectedTip.tags.length > 0 && (
                                <div className="mb-6">
                                    <h4 className="font-medium mb-2">Related Topics</h4>
                                    <div className="flex flex-wrap gap-2">
                                        {selectedTip.tags.map((tag, index) => (
                                            <Badge key={index} variant="outline">
                                                {tag}
                                            </Badge>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Meta Information */}
                            <div className="border-t pt-4 mb-6">
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    {selectedTip.author && (
                                        <div>
                                            <span className="font-medium">Author:</span>
                                            <span className="text-gray-600 ml-2">{selectedTip.author}</span>
                                        </div>
                                    )}
                                    <div>
                                        <span className="font-medium">Published:</span>
                                        <span className="text-gray-600 ml-2">
                                            {new Date(selectedTip.createdAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                    {selectedTip.rating && (
                                        <div>
                                            <span className="font-medium">Rating:</span>
                                            <span className="text-gray-600 ml-2 flex items-center gap-1">
                                                <Star className="w-4 h-4 text-yellow-500 fill-current" />
                                                {selectedTip.rating}/5
                                            </span>
                                        </div>
                                    )}
                                    {selectedTip.helpfulCount && (
                                        <div>
                                            <span className="font-medium">Helpful:</span>
                                            <span className="text-gray-600 ml-2">{selectedTip.helpfulCount} travelers</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-3 pt-4 border-t">
                                <Button 
                                    variant="outline"
                                    onClick={() => handleMarkHelpful(selectedTip.id)}
                                >
                                    <CheckCircle className="w-4 h-4 mr-2" />
                                    Mark as Helpful
                                </Button>
                                <Button 
                                    variant="outline"
                                    onClick={() => handleShareTip(selectedTip)}
                                >
                                    <Share2 className="w-4 h-4 mr-2" />
                                    Share
                                </Button>
                                <Button 
                                    className="flex-1"
                                    onClick={() => setSelectedTip(null)}
                                >
                                    Close
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
