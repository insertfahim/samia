"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
    MapPin, 
    Calendar, 
    Star, 
    Users, 
    Globe, 
    Heart,
    MessageCircle,
    Share2,
    ArrowLeft
} from "lucide-react";

interface PublicProfile {
    id: string;
    name: string;
    email: string;
    image?: string;
    profile: {
        travelInterests: string;
        travelStyle: string;
        languages: string;
        bio: string;
        profileVisibility: string;
    };
    trips: Array<{
        id: string;
        title: string;
        destination: string;
        status: string;
        startDate: string;
        endDate: string;
        isPublic: boolean;
    }>;
    _count: {
        trips: number;
    };
}

export default function PublicProfilePage() {
    const params = useParams();
    const [profile, setProfile] = useState<PublicProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (params.id) {
            fetchProfile(params.id as string);
        }
    }, [params.id]);

    const fetchProfile = async (userId: string) => {
        try {
            setLoading(true);
            const response = await fetch(`/api/profile/${userId}/public`);
            
            if (!response.ok) {
                if (response.status === 404) {
                    throw new Error("Profile not found or not public");
                }
                throw new Error("Failed to fetch profile");
            }

            const data = await response.json();
            setProfile(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : "An error occurred");
        } finally {
            setLoading(false);
        }
    };

    const handleShareProfile = () => {
        if (!profile) return;
        
        const shareText = `Check out ${profile.name}'s travel profile! They've been to ${profile._count.trips} destinations.`;
        
        if (navigator.share) {
            navigator.share({
                title: `${profile.name}'s Travel Profile`,
                text: shareText,
                url: window.location.href,
            });
        } else {
            navigator.clipboard.writeText(shareText);
        }
    };

    const getTravelInterests = () => {
        if (!profile?.profile?.travelInterests) return [];
        try {
            return JSON.parse(profile.profile.travelInterests);
        } catch {
            return [];
        }
    };

    const getLanguages = () => {
        if (!profile?.profile?.languages) return [];
        try {
            return JSON.parse(profile.profile.languages);
        } catch {
            return [];
        }
    };

    const getCompletedTrips = () => {
        return profile?.trips.filter(trip => trip.status === "COMPLETED") || [];
    };

    const getUpcomingTrips = () => {
        return profile?.trips.filter(trip => trip.status === "PLANNING") || [];
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading profile...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center max-w-md mx-auto px-4">
                    <div className="text-red-500 mb-4">
                        <Users className="w-16 h-16 mx-auto mb-4" />
                        <h2 className="text-xl font-bold mb-2">Profile Not Available</h2>
                        <p className="text-gray-600">{error}</p>
                    </div>
                    <Button onClick={() => window.history.back()} variant="outline">
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Go Back
                    </Button>
                </div>
            </div>
        );
    }

    if (!profile) {
        return null;
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white shadow-sm border-b">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center space-x-4">
                            <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={() => window.history.back()} 
                                className="flex items-center gap-2"
                            >
                                <ArrowLeft className="w-4 h-4" />
                                Back
                            </Button>
                            <div>
                                <h1 className="text-xl font-bold text-gray-900">
                                    Travel Profile
                                </h1>
                                <p className="text-sm text-gray-500">
                                    Public travel information
                                </p>
                            </div>
                        </div>
                        <Button 
                            variant="outline" 
                            size="sm"
                            onClick={handleShareProfile}
                        >
                            <Share2 className="w-4 h-4 mr-2" />
                            Share Profile
                        </Button>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <main className="max-w-4xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
                <div className="space-y-6">
                    {/* Profile Header */}
                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-start space-x-6">
                                <Avatar className="w-24 h-24">
                                    <AvatarImage src={profile.image || ""} alt={profile.name} />
                                    <AvatarFallback className="text-2xl">
                                        {profile.name.split(" ").map(n => n[0]).join("")}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="flex-1">
                                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                                        {profile.name}
                                    </h2>
                                    {profile.profile.bio && (
                                        <p className="text-gray-600 mb-4">
                                            {profile.profile.bio}
                                        </p>
                                    )}
                                    <div className="flex items-center gap-4 text-sm text-gray-500">
                                        <div className="flex items-center gap-1">
                                            <Globe className="w-4 h-4" />
                                            <span>{profile._count.trips} trips</span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <Star className="w-4 h-4" />
                                            <span>Traveler</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Travel Statistics */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Card>
                            <CardContent className="p-4">
                                <div className="flex items-center gap-2">
                                    <MapPin className="w-5 h-5 text-blue-500" />
                                    <div>
                                        <p className="text-2xl font-bold">{getCompletedTrips().length}</p>
                                        <p className="text-sm text-gray-600">Destinations Visited</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="p-4">
                                <div className="flex items-center gap-2">
                                    <Calendar className="w-5 h-5 text-green-500" />
                                    <div>
                                        <p className="text-2xl font-bold">{getUpcomingTrips().length}</p>
                                        <p className="text-sm text-gray-600">Upcoming Trips</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="p-4">
                                <div className="flex items-center gap-2">
                                    <Heart className="w-5 h-5 text-red-500" />
                                    <div>
                                        <p className="text-2xl font-bold">{getTravelInterests().length}</p>
                                        <p className="text-sm text-gray-600">Travel Interests</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Travel Style & Interests */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Travel Style */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Globe className="w-5 h-5" />
                                    Travel Style
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Badge variant="outline" className="text-sm">
                                    {profile.profile.travelStyle || "General"}
                                </Badge>
                            </CardContent>
                        </Card>

                        {/* Languages */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <MessageCircle className="w-5 h-5" />
                                    Languages
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="flex flex-wrap gap-2">
                                    {getLanguages().map((language: string, index: number) => (
                                        <Badge key={index} variant="secondary" className="text-sm">
                                            {language}
                                        </Badge>
                                    ))}
                                    {getLanguages().length === 0 && (
                                        <span className="text-gray-500 text-sm">Not specified</span>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Travel Interests */}
                    {getTravelInterests().length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Heart className="w-5 h-5" />
                                    Travel Interests
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="flex flex-wrap gap-2">
                                    {getTravelInterests().map((interest: string, index: number) => (
                                        <Badge key={index} variant="outline" className="text-sm">
                                            {interest}
                                        </Badge>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* Completed Trips */}
                    {getCompletedTrips().length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <MapPin className="w-5 h-5" />
                                    Destinations Visited
                                </CardTitle>
                                <CardDescription>
                                    Places {profile.name} has traveled to
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {getCompletedTrips().map((trip) => (
                                        <div key={trip.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                            <div>
                                                <h4 className="font-medium">{trip.destination}</h4>
                                                <p className="text-sm text-gray-600">{trip.title}</p>
                                                <p className="text-xs text-gray-500">
                                                    {new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}
                                                </p>
                                            </div>
                                            <Badge variant="secondary" className="text-xs">
                                                Completed
                                            </Badge>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* Upcoming Trips */}
                    {getUpcomingTrips().length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Calendar className="w-5 h-5" />
                                    Upcoming Adventures
                                </CardTitle>
                                <CardDescription>
                                    Trips {profile.name} is planning
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {getUpcomingTrips().map((trip) => (
                                        <div key={trip.id} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                                            <div>
                                                <h4 className="font-medium">{trip.destination}</h4>
                                                <p className="text-sm text-gray-600">{trip.title}</p>
                                                <p className="text-xs text-gray-500">
                                                    {new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}
                                                </p>
                                            </div>
                                            <Badge variant="outline" className="text-xs">
                                                Planning
                                            </Badge>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* No Trips Message */}
                    {profile._count.trips === 0 && (
                        <Card>
                            <CardContent className="p-8 text-center">
                                <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                <h3 className="text-lg font-medium text-gray-900 mb-2">
                                    No trips yet
                                </h3>
                                <p className="text-gray-600">
                                    {profile.name} hasn't added any trips to their profile yet.
                                </p>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </main>
        </div>
    );
}
