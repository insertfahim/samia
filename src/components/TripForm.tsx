"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { MapPin, Calendar, DollarSign, FileText, Save, X } from "lucide-react";
import { validateTripDates, validateBudget } from "@/lib/travel-utils";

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
    onSave: (tripData: any) => void;
    onCancel: () => void;
}

const tripStatusOptions = [
    { value: "PLANNING", label: "Planning" },
    { value: "BOOKED", label: "Booked" },
    { value: "IN_PROGRESS", label: "In Progress" },
    { value: "COMPLETED", label: "Completed" },
    { value: "CANCELLED", label: "Cancelled" },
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

    const handleInputChange = (field: string, value: string) => {
        setFormData((prev) => ({
            ...prev,
            [field]: value,
        }));

        // Clear error when user starts typing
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

    const calculateDuration = (): number => {
        if (!formData.startDate || !formData.endDate) return 0;
        const start = new Date(formData.startDate);
        const end = new Date(formData.endDate);
        const diffTime = Math.abs(end.getTime() - start.getTime());
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    };

    return (
        <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                    {trip ? "Edit Trip" : "Create New Trip"}
                </h2>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={onCancel}
                    className="flex items-center gap-2"
                >
                    <X className="w-4 h-4" />
                    Cancel
                </Button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Trip Title */}
                <div>
                    <label
                        htmlFor="title"
                        className="block text-sm font-medium text-gray-700 mb-1"
                    >
                        Trip Title *
                    </label>
                    <input
                        type="text"
                        id="title"
                        value={formData.title}
                        onChange={(e) =>
                            handleInputChange("title", e.target.value)
                        }
                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                            errors.title ? "border-red-500" : "border-gray-300"
                        }`}
                        placeholder="e.g., Summer Vacation in Paris"
                    />
                    {errors.title && (
                        <p className="text-red-500 text-sm mt-1">
                            {errors.title}
                        </p>
                    )}
                </div>

                {/* Destination */}
                <div>
                    <label
                        htmlFor="destination"
                        className="block text-sm font-medium text-gray-700 mb-1"
                    >
                        Destination *
                    </label>
                    <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input
                            type="text"
                            id="destination"
                            value={formData.destination}
                            onChange={(e) =>
                                handleInputChange("destination", e.target.value)
                            }
                            className={`w-full pl-10 pr-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                errors.destination
                                    ? "border-red-500"
                                    : "border-gray-300"
                            }`}
                            placeholder="e.g., Paris, France"
                        />
                    </div>
                    {errors.destination && (
                        <p className="text-red-500 text-sm mt-1">
                            {errors.destination}
                        </p>
                    )}
                </div>

                {/* Dates */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label
                            htmlFor="startDate"
                            className="block text-sm font-medium text-gray-700 mb-1"
                        >
                            Start Date *
                        </label>
                        <div className="relative">
                            <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                            <input
                                type="date"
                                id="startDate"
                                value={formData.startDate}
                                onChange={(e) =>
                                    handleInputChange(
                                        "startDate",
                                        e.target.value
                                    )
                                }
                                className={`w-full pl-10 pr-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                    errors.startDate
                                        ? "border-red-500"
                                        : "border-gray-300"
                                }`}
                            />
                        </div>
                        {errors.startDate && (
                            <p className="text-red-500 text-sm mt-1">
                                {errors.startDate}
                            </p>
                        )}
                    </div>

                    <div>
                        <label
                            htmlFor="endDate"
                            className="block text-sm font-medium text-gray-700 mb-1"
                        >
                            End Date *
                        </label>
                        <div className="relative">
                            <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                            <input
                                type="date"
                                id="endDate"
                                value={formData.endDate}
                                onChange={(e) =>
                                    handleInputChange("endDate", e.target.value)
                                }
                                className={`w-full pl-10 pr-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                    errors.endDate
                                        ? "border-red-500"
                                        : "border-gray-300"
                                }`}
                            />
                        </div>
                        {errors.endDate && (
                            <p className="text-red-500 text-sm mt-1">
                                {errors.endDate}
                            </p>
                        )}
                    </div>
                </div>

                {/* Duration Display */}
                {formData.startDate && formData.endDate && (
                    <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
                        <p className="text-sm text-blue-800">
                            Duration: {calculateDuration()} day
                            {calculateDuration() !== 1 ? "s" : ""}
                        </p>
                    </div>
                )}

                {/* Budget */}
                <div>
                    <label
                        htmlFor="budget"
                        className="block text-sm font-medium text-gray-700 mb-1"
                    >
                        Budget
                    </label>
                    <div className="relative">
                        <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input
                            type="number"
                            id="budget"
                            value={formData.budget}
                            onChange={(e) =>
                                handleInputChange("budget", e.target.value)
                            }
                            className={`w-full pl-10 pr-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                errors.budget
                                    ? "border-red-500"
                                    : "border-gray-300"
                            }`}
                            placeholder="0.00"
                            min="0"
                            step="0.01"
                        />
                    </div>
                    {errors.budget && (
                        <p className="text-red-500 text-sm mt-1">
                            {errors.budget}
                        </p>
                    )}
                </div>

                {/* Trip Status */}
                <div>
                    <label
                        htmlFor="status"
                        className="block text-sm font-medium text-gray-700 mb-1"
                    >
                        Trip Status
                    </label>
                    <select
                        id="status"
                        value={formData.status}
                        onChange={(e) =>
                            handleInputChange("status", e.target.value)
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        {tripStatusOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Description */}
                <div>
                    <label
                        htmlFor="description"
                        className="block text-sm font-medium text-gray-700 mb-1"
                    >
                        Description
                    </label>
                    <textarea
                        id="description"
                        value={formData.description}
                        onChange={(e) =>
                            handleInputChange("description", e.target.value)
                        }
                        rows={3}
                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                            errors.description
                                ? "border-red-500"
                                : "border-gray-300"
                        }`}
                        placeholder="Describe your trip plans..."
                        maxLength={1000}
                    />
                    <div className="flex justify-between items-center mt-1">
                        {errors.description && (
                            <p className="text-red-500 text-sm">
                                {errors.description}
                            </p>
                        )}
                        <p className="text-gray-400 text-sm">
                            {formData.description.length}/1000
                        </p>
                    </div>
                </div>

                {/* Notes */}
                <div>
                    <label
                        htmlFor="notes"
                        className="block text-sm font-medium text-gray-700 mb-1"
                    >
                        Notes
                    </label>
                    <div className="relative">
                        <FileText className="absolute left-3 top-3 text-gray-400 w-4 h-4" />
                        <textarea
                            id="notes"
                            value={formData.notes}
                            onChange={(e) =>
                                handleInputChange("notes", e.target.value)
                            }
                            rows={2}
                            className={`w-full pl-10 pr-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                errors.notes
                                    ? "border-red-500"
                                    : "border-gray-300"
                            }`}
                            placeholder="Additional notes..."
                            maxLength={500}
                        />
                    </div>
                    <div className="flex justify-between items-center mt-1">
                        {errors.notes && (
                            <p className="text-red-500 text-sm">
                                {errors.notes}
                            </p>
                        )}
                        <p className="text-gray-400 text-sm">
                            {formData.notes.length}/500
                        </p>
                    </div>
                </div>

                {/* Submit Button */}
                <div className="flex justify-end space-x-3 pt-4">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onCancel}
                        disabled={isLoading}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        disabled={isLoading}
                        className="flex items-center gap-2"
                    >
                        <Save className="w-4 h-4" />
                        {isLoading
                            ? "Saving..."
                            : trip
                            ? "Update Trip"
                            : "Create Trip"}
                    </Button>
                </div>
            </form>
        </div>
    );
}
