"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardFooter,
    CardDescription,
} from "@/components/ui/card";
import {
    MapPin,
    DollarSign,
    FileText,
    Save,
    X,
    Calendar,
    Plane,
    Globe,
    Sparkles,
} from "lucide-react";
import { validateTripDates, validateBudget } from "@/lib/travel-utils";

interface TripData {
    title: string;
    description: string;
    destination: string;
    startDate: string;
    endDate: string;
    budget: number | null;
    notes: string;
    status: string;
}

interface TripFormProps {
    trip?: {
        id: string;
        title: string;
        description: string | null;
        destination: string;
        startDate: string;
        endDate: string;
        budget: number | null;
        notes: string | null;
        status: string;
    };
    onSave: (tripData: TripData) => void;
    onCancel: () => void;
}

const tripStatusOptions = [
    {
        value: "PLANNING",
        label: "Planning",
        icon: "📋",
        color: "text-blue-600",
    },
    { value: "BOOKED", label: "Booked", icon: "✅", color: "text-green-600" },
    {
        value: "IN_PROGRESS",
        label: "In Progress",
        icon: "🚀",
        color: "text-orange-600",
    },
    {
        value: "COMPLETED",
        label: "Completed",
        icon: "🏆",
        color: "text-purple-600",
    },
    {
        value: "CANCELLED",
        label: "Cancelled",
        icon: "❌",
        color: "text-red-600",
    },
];

export default function TripForm({ trip, onSave, onCancel }: TripFormProps) {
    const [formData, setFormData] = useState({
        title: trip?.title || "",
        description: trip?.description || "",
        destination: trip?.destination || "",
        startDate: trip?.startDate
            ? new Date(trip.startDate).toISOString().split("T")[0]
            : "",
        endDate: trip?.endDate
            ? new Date(trip.endDate).toISOString().split("T")[0]
            : "",
        budget: trip?.budget?.toString() || "",
        notes: trip?.notes || "",
        status: trip?.status || "PLANNING",
    });
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const handleInputChange = (
        field: string,
        value: string | number | null
    ) => {
        setFormData((prev) => ({
            ...prev,
            [field]: value,
        }));

        if (errors[field]) {
            setErrors((prev) => ({
                ...prev,
                [field]: "",
            }));
        }
    };

    const validateForm = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (!formData.title.trim()) {
            newErrors.title = "Trip title is required";
        }

        if (!formData.destination.trim()) {
            newErrors.destination = "Destination is required";
        }

        if (!formData.startDate) {
            newErrors.startDate = "Start date is required";
        }

        if (!formData.endDate) {
            newErrors.endDate = "End date is required";
        }

        if (formData.startDate && formData.endDate) {
            const dateError = validateTripDates(
                formData.startDate,
                formData.endDate
            );
            if (dateError) {
                newErrors.endDate = dateError;
            }
        }

        if (formData.budget) {
            const budgetError = validateBudget(formData.budget);
            if (budgetError) {
                newErrors.budget = budgetError;
            }
        }

        if (formData.description && formData.description.length > 1000) {
            newErrors.description =
                "Description must be less than 1000 characters";
        }

        if (formData.notes && formData.notes.length > 500) {
            newErrors.notes = "Notes must be less than 500 characters";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        setIsLoading(true);
        try {
            const tripData = {
                ...formData,
                budget: formData.budget ? parseFloat(formData.budget) : null,
            };
            await onSave(tripData);
        } catch (error) {
            console.error("Error saving trip:", error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white/95 backdrop-blur-md border-white/50 shadow-strong animate-scale-in">
                <CardHeader className="bg-gradient-to-r from-blue-50 to-purple-50 border-b border-white/50">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl">
                            <Plane className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <CardTitle className="text-2xl font-bold text-gray-900">
                                {trip ? "Edit Trip" : "Create New Trip"}
                            </CardTitle>
                            <CardDescription className="text-gray-600">
                                Fill in the details below to plan your next
                                adventure.
                            </CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="p-6">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Trip Title */}
                        <div className="animate-fade-in-up stagger-1">
                            <Label
                                htmlFor="title"
                                className="text-sm font-semibold text-gray-700 mb-2 block"
                            >
                                Trip Title *
                            </Label>
                            <Input
                                type="text"
                                id="title"
                                value={formData.title}
                                onChange={(e) =>
                                    handleInputChange("title", e.target.value)
                                }
                                className={`transition-all duration-300 ${
                                    errors.title
                                        ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                                        : "border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                                }`}
                                placeholder="e.g., Summer Vacation in Paris"
                            />
                            {errors.title && (
                                <p className="text-red-500 text-sm mt-2 animate-fade-in-up">
                                    {errors.title}
                                </p>
                            )}
                        </div>

                        {/* Destination */}
                        <div className="animate-fade-in-up stagger-2">
                            <Label
                                htmlFor="destination"
                                className="text-sm font-semibold text-gray-700 mb-2 block"
                            >
                                Destination *
                            </Label>
                            <div className="relative">
                                <Globe className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                <Input
                                    type="text"
                                    id="destination"
                                    value={formData.destination}
                                    onChange={(e) =>
                                        handleInputChange(
                                            "destination",
                                            e.target.value
                                        )
                                    }
                                    className={`pl-10 transition-all duration-300 ${
                                        errors.destination
                                            ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                                            : "border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                                    }`}
                                    placeholder="e.g., Paris, France"
                                />
                            </div>
                            {errors.destination && (
                                <p className="text-red-500 text-sm mt-2 animate-fade-in-up">
                                    {errors.destination}
                                </p>
                            )}
                        </div>

                        {/* Date Range */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in-up stagger-3">
                            <div>
                                <Label
                                    htmlFor="startDate"
                                    className="text-sm font-semibold text-gray-700 mb-2 block"
                                >
                                    Start Date *
                                </Label>
                                <div className="relative">
                                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                    <Input
                                        type="date"
                                        id="startDate"
                                        value={formData.startDate}
                                        onChange={(e) =>
                                            handleInputChange(
                                                "startDate",
                                                e.target.value
                                            )
                                        }
                                        className={`pl-10 transition-all duration-300 ${
                                            errors.startDate
                                                ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                                                : "border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                                        }`}
                                    />
                                </div>
                                {errors.startDate && (
                                    <p className="text-red-500 text-sm mt-2 animate-fade-in-up">
                                        {errors.startDate}
                                    </p>
                                )}
                            </div>
                            <div>
                                <Label
                                    htmlFor="endDate"
                                    className="text-sm font-semibold text-gray-700 mb-2 block"
                                >
                                    End Date *
                                </Label>
                                <div className="relative">
                                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                    <Input
                                        type="date"
                                        id="endDate"
                                        value={formData.endDate}
                                        onChange={(e) =>
                                            handleInputChange(
                                                "endDate",
                                                e.target.value
                                            )
                                        }
                                        className={`pl-10 transition-all duration-300 ${
                                            errors.endDate
                                                ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                                                : "border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                                        }`}
                                    />
                                </div>
                                {errors.endDate && (
                                    <p className="text-red-500 text-sm mt-2 animate-fade-in-up">
                                        {errors.endDate}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Description */}
                        <div className="animate-fade-in-up stagger-4">
                            <Label
                                htmlFor="description"
                                className="text-sm font-semibold text-gray-700 mb-2 block"
                            >
                                Description
                            </Label>
                            <Textarea
                                id="description"
                                value={formData.description}
                                onChange={(e) =>
                                    handleInputChange(
                                        "description",
                                        e.target.value
                                    )
                                }
                                className={`transition-all duration-300 ${
                                    errors.description
                                        ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                                        : "border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                                }`}
                                placeholder="e.g., A trip to explore the culture and landmarks of Paris."
                                rows={3}
                            />
                            {errors.description && (
                                <p className="text-red-500 text-sm mt-2 animate-fade-in-up">
                                    {errors.description}
                                </p>
                            )}
                        </div>

                        {/* Budget and Status */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in-up stagger-5">
                            <div>
                                <Label
                                    htmlFor="budget"
                                    className="text-sm font-semibold text-gray-700 mb-2 block"
                                >
                                    Budget (USD)
                                </Label>
                                <div className="relative">
                                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                    <Input
                                        type="number"
                                        id="budget"
                                        value={formData.budget}
                                        onChange={(e) =>
                                            handleInputChange(
                                                "budget",
                                                e.target.value
                                            )
                                        }
                                        className={`pl-10 transition-all duration-300 ${
                                            errors.budget
                                                ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                                                : "border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                                        }`}
                                        placeholder="e.g., 2000"
                                    />
                                </div>
                                {errors.budget && (
                                    <p className="text-red-500 text-sm mt-2 animate-fade-in-up">
                                        {errors.budget}
                                    </p>
                                )}
                            </div>
                            <div>
                                <Label
                                    htmlFor="status"
                                    className="text-sm font-semibold text-gray-700 mb-2 block"
                                >
                                    Trip Status
                                </Label>
                                <Select
                                    value={formData.status}
                                    onValueChange={(value) =>
                                        handleInputChange("status", value)
                                    }
                                >
                                    <SelectTrigger className="transition-all duration-300 border-gray-300 focus:border-blue-500 focus:ring-blue-500">
                                        <SelectValue placeholder="Select status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {tripStatusOptions.map((option) => (
                                            <SelectItem
                                                key={option.value}
                                                value={option.value}
                                                className="flex items-center gap-2"
                                            >
                                                <span>{option.icon}</span>
                                                <span className={option.color}>
                                                    {option.label}
                                                </span>
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        {/* Notes */}
                        <div className="animate-fade-in-up stagger-5">
                            <Label
                                htmlFor="notes"
                                className="text-sm font-semibold text-gray-700 mb-2 block"
                            >
                                Notes
                            </Label>
                            <div className="relative">
                                <FileText className="absolute left-3 top-3 text-gray-400 w-4 h-4" />
                                <Textarea
                                    id="notes"
                                    value={formData.notes}
                                    onChange={(e) =>
                                        handleInputChange(
                                            "notes",
                                            e.target.value
                                        )
                                    }
                                    className={`pl-10 transition-all duration-300 ${
                                        errors.notes
                                            ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                                            : "border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                                    }`}
                                    placeholder="e.g., Flight details, hotel reservations, etc."
                                    rows={3}
                                />
                            </div>
                            {errors.notes && (
                                <p className="text-red-500 text-sm mt-2 animate-fade-in-up">
                                    {errors.notes}
                                </p>
                            )}
                        </div>
                    </form>
                </CardContent>
                <CardFooter className="flex justify-end gap-3 p-6 bg-gray-50/50 border-t border-white/50">
                    <Button
                        variant="outline"
                        onClick={onCancel}
                        className="border-gray-300 hover:bg-gray-100 text-gray-700 transition-all duration-300 transform hover:scale-105"
                    >
                        <X className="w-4 h-4 mr-2" />
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        disabled={isLoading}
                        className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white transition-all duration-300 transform hover:scale-105 shadow-medium"
                    >
                        {isLoading ? (
                            <>
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                Saving...
                            </>
                        ) : (
                            <>
                                <Save className="w-4 h-4 mr-2" />
                                Save Trip
                            </>
                        )}
                    </Button>
                </CardFooter>
            </Card>
        </div>
    );
}
