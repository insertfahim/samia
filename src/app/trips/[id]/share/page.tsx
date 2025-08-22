"use client";

import { useState, useEffect } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
    MapPin, 
    Calendar, 
    DollarSign, 
    Users, 
    Plane, 
    Hotel,
    Car,
    Train,
    Bus,
    Ship,
    Share2,
    ArrowLeft,
    CheckCircle,
    Clock,
    AlertCircle
} from "lucide-react";

interface SharedTrip {
    id: string;
    title: string;
    destination: string;
    description: string | null;
    startDate: string;
    endDate: string;
    status: string;
    budget: number | null;
    notes: string | null;
    isPublic: boolean;
    shareToken: string;
    user: {
        id: string;
        name: string;
        email: string;
        image?: string;
    };
    expenses: Array<{
        id: string;
        description: string;
        amount: number;
        category: string;
        date: string;
    }>;
    hotelBookings: Array<{
        id: string;
        hotelName: string;
        checkInDate: string;
        checkOutDate: string;
        status: string;
        cost: number | null;
    }>;
    transportBookings: Array<{
        id: string;
        type: string;
        from: string;
        to: string;
        departureDate: string;
        arrivalDate: string;
        status: string;
        cost: number | null;
    }>;
    packingItems: Array<{
        id: string;
        name: string;
        category: string;
        isPacked: boolean;
    }>;
    media: Array<{
        id: string;
        url: string;
        thumbnailUrl: string;
        type: string;
        filename: string;
        description: string | null;
    }>;
}

export default function SharedTripPage() {
    const params = useParams();
    const searchParams = useSearchParams();
    const [trip, setTrip] = useState<SharedTrip | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (params.id && searchParams.get("token")) {
            fetchSharedTrip(params.id as string, searchParams.get("token") as string);
        }
    }, [params.id, searchParams]);

    const fetchSharedTrip = async (tripId: string, token: string) => {
        try {
            setLoading(true);
            const response = await fetch(`/api/trips/${tripId}/share?token=${token}`);
            
            if (!response.ok) {
                if (response.status === 404) {
                    throw new Error("Trip not found or not shared");
                }
                throw new Error("Failed to fetch trip");
            }

            const data = await response.json();
            setTrip(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : "An error occurred");
        } finally {
            setLoading(false);
        }
    };

    const handleShareTrip = () => {
        if (!trip) return;
        
        const shareText = `Check out this amazing trip to ${trip.destination}: ${trip.title}!`;
        
        if (navigator.share) {
            navigator.share({
                title: `Trip to ${trip.destination}`,
                text: shareText,
                url: window.location.href,
            });
        } else {
            navigator.clipboard.writeText(shareText);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case "COMPLETED": return "bg-green-100 text-green-800";
            case "IN_PROGRESS": return "bg-blue-100 text-blue-800";
            case "PLANNING": return "bg-yellow-100 text-yellow-800";
            case "CANCELLED": return "bg-red-100 text-red-800";
            default: return "bg-gray-100 text-gray-800";
        }
    };

    const getTransportIcon = (type: string) => {
        switch (type.toLowerCase()) {
            case "plane": return Plane;
            case "car": return Car;
            case "train": return Train;
            case "bus": return Bus;
            case "ship": return Ship;
            default: return Car;
        }
    };

    const getTotalExpenses = () => {
        return trip?.expenses.reduce((sum, expense) => sum + expense.amount, 0) || 0;
    };

    const getPackedItemsCount = () => {
        return trip?.packingItems.filter(item => item.isPacked).length || 0;
    };

    const getConfirmedBookings = () => {
        const hotels = trip?.hotelBookings.filter(h => h.status === "CONFIRMED").length || 0;
        const transport = trip?.transportBookings.filter(t => t.status === "CONFIRMED").length || 0;
        return hotels + transport;
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading trip...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center max-w-md mx-auto px-4">
                    <div className="text-red-500 mb-4">
                        <AlertCircle className="w-16 h-16 mx-auto mb-4" />
                        <h2 className="text-xl font-bold mb-2">Trip Not Available</h2>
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

    if (!trip) {
        return null;
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white shadow-sm border-b">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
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
                                    Shared Trip
                                </h1>
                                <p className="text-sm text-gray-500">
                                    View-only trip information
                                </p>
                            </div>
                        </div>
                        <Button 
                            variant="outline" 
                            size="sm"
                            onClick={handleShareTrip}
                        >
                            <Share2 className="w-4 h-4 mr-2" />
                            Share
                        </Button>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <main className="max-w-6xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
                <div className="space-y-6">
                    {/* Trip Header */}
                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-2">
                                        <h2 className="text-2xl font-bold text-gray-900">{trip.title}</h2>
                                        <Badge className={getStatusColor(trip.status)}>
                                            {trip.status.replace("_", " ")}
                                        </Badge>
                                    </div>
                                    <div className="flex items-center gap-4 text-gray-600 mb-4">
                                        <div className="flex items-center gap-1">
                                            <MapPin className="w-4 h-4" />
                                            <span>{trip.destination}</span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <Calendar className="w-4 h-4" />
                                            <span>
                                                {new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}
                                            </span>
                                        </div>
                                        {trip.budget && (
                                            <div className="flex items-center gap-1">
                                                <DollarSign className="w-4 h-4" />
                                                <span>Budget: ${trip.budget.toLocaleString()}</span>
                                            </div>
                                        )}
                                    </div>
                                    {trip.description && (
                                        <p className="text-gray-700">{trip.description}</p>
                                    )}
                                </div>
                                <div className="flex items-center gap-3">
                                    <Avatar className="w-12 h-12">
                                        <AvatarImage src={trip.user.image || ""} alt={trip.user.name} />
                                        <AvatarFallback>
                                            {trip.user.name.split(" ").map(n => n[0]).join("")}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="text-right">
                                        <p className="font-medium text-sm">{trip.user.name}</p>
                                        <p className="text-xs text-gray-500">Trip Owner</p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Trip Statistics */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <Card>
                            <CardContent className="p-4">
                                <div className="flex items-center gap-2">
                                    <DollarSign className="w-5 h-5 text-green-500" />
                                    <div>
                                        <p className="text-2xl font-bold">${getTotalExpenses().toLocaleString()}</p>
                                        <p className="text-sm text-gray-600">Total Spent</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="p-4">
                                <div className="flex items-center gap-2">
                                    <CheckCircle className="w-5 h-5 text-blue-500" />
                                    <div>
                                        <p className="text-2xl font-bold">{getConfirmedBookings()}</p>
                                        <p className="text-sm text-gray-600">Confirmed Bookings</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="p-4">
                                <div className="flex items-center gap-2">
                                    <Users className="w-5 h-5 text-purple-500" />
                                    <div>
                                        <p className="text-2xl font-bold">{getPackedItemsCount()}</p>
                                        <p className="text-sm text-gray-600">Items Packed</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="p-4">
                                <div className="flex items-center gap-2">
                                    <Calendar className="w-5 h-5 text-orange-500" />
                                    <div>
                                        <p className="text-2xl font-bold">
                                            {Math.ceil((new Date(trip.endDate).getTime() - new Date(trip.startDate).getTime()) / (1000 * 60 * 60 * 24))}
                                        </p>
                                        <p className="text-sm text-gray-600">Days</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Trip Details Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Expenses */}
                        {trip.expenses.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <DollarSign className="w-5 h-5" />
                                        Expenses
                                    </CardTitle>
                                    <CardDescription>
                                        Total: ${getTotalExpenses().toLocaleString()}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        {trip.expenses.map((expense) => (
                                            <div key={expense.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                                <div>
                                                    <h4 className="font-medium">{expense.description}</h4>
                                                    <p className="text-sm text-gray-600">{expense.category}</p>
                                                    <p className="text-xs text-gray-500">
                                                        {new Date(expense.date).toLocaleDateString()}
                                                    </p>
                                                </div>
                                                <span className="font-bold">${expense.amount.toLocaleString()}</span>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {/* Hotel Bookings */}
                        {trip.hotelBookings.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Hotel className="w-5 h-5" />
                                        Hotel Bookings
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        {trip.hotelBookings.map((booking) => (
                                            <div key={booking.id} className="p-3 bg-gray-50 rounded-lg">
                                                <div className="flex items-center justify-between mb-2">
                                                    <h4 className="font-medium">{booking.hotelName}</h4>
                                                    <Badge variant={booking.status === "CONFIRMED" ? "default" : "secondary"}>
                                                        {booking.status}
                                                    </Badge>
                                                </div>
                                                <p className="text-sm text-gray-600">
                                                    {new Date(booking.checkInDate).toLocaleDateString()} - {new Date(booking.checkOutDate).toLocaleDateString()}
                                                </p>
                                                {booking.cost && (
                                                    <p className="text-sm text-gray-600 mt-1">
                                                        Cost: ${booking.cost.toLocaleString()}
                                                    </p>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {/* Transport Bookings */}
                        {trip.transportBookings.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Plane className="w-5 h-5" />
                                        Transport Bookings
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        {trip.transportBookings.map((booking) => {
                                            const TransportIcon = getTransportIcon(booking.type);
                                            return (
                                                <div key={booking.id} className="p-3 bg-gray-50 rounded-lg">
                                                    <div className="flex items-center justify-between mb-2">
                                                        <div className="flex items-center gap-2">
                                                            <TransportIcon className="w-4 h-4" />
                                                            <h4 className="font-medium">{booking.type}</h4>
                                                        </div>
                                                        <Badge variant={booking.status === "CONFIRMED" ? "default" : "secondary"}>
                                                            {booking.status}
                                                        </Badge>
                                                    </div>
                                                    <p className="text-sm text-gray-600">
                                                        {booking.from} → {booking.to}
                                                    </p>
                                                    <p className="text-sm text-gray-600">
                                                        {new Date(booking.departureDate).toLocaleDateString()} - {new Date(booking.arrivalDate).toLocaleDateString()}
                                                    </p>
                                                    {booking.cost && (
                                                        <p className="text-sm text-gray-600 mt-1">
                                                            Cost: ${booking.cost.toLocaleString()}
                                                        </p>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {/* Packing List */}
                        {trip.packingItems.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <CheckCircle className="w-5 h-5" />
                                        Packing List
                                    </CardTitle>
                                    <CardDescription>
                                        {getPackedItemsCount()} of {trip.packingItems.length} items packed
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-2">
                                        {trip.packingItems.map((item) => (
                                            <div key={item.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                                                <div className="flex items-center gap-2">
                                                    {item.isPacked ? (
                                                        <CheckCircle className="w-4 h-4 text-green-500" />
                                                    ) : (
                                                        <Clock className="w-4 h-4 text-gray-400" />
                                                    )}
                                                    <span className={item.isPacked ? "line-through text-gray-500" : ""}>
                                                        {item.name}
                                                    </span>
                                                </div>
                                                <Badge variant="outline" className="text-xs">
                                                    {item.category}
                                                </Badge>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>

                    {/* Media Gallery */}
                    {trip.media.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Photos & Documents</CardTitle>
                                <CardDescription>
                                    {trip.media.length} media items
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    {trip.media.map((media) => (
                                        <div key={media.id} className="relative group">
                                            {media.type === "PHOTO" ? (
                                                <img
                                                    src={media.thumbnailUrl}
                                                    alt={media.description || media.filename}
                                                    className="w-full h-32 object-cover rounded-lg"
                                                />
                                            ) : (
                                                <div className="w-full h-32 bg-gray-100 rounded-lg flex items-center justify-center">
                                                    <span className="text-gray-500 text-sm">Document</span>
                                                </div>
                                            )}
                                            {media.description && (
                                                <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-xs p-2 rounded-b-lg opacity-0 group-hover:opacity-100 transition-opacity">
                                                    {media.description}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* Notes */}
                    {trip.notes && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Notes</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-gray-700 whitespace-pre-wrap">{trip.notes}</p>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </main>
        </div>
    );
}
