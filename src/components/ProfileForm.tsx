"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { User, Camera, Save, X } from "lucide-react";

interface ProfileFormProps {
    user: {
        id: string;
        name: string | null;
        email: string;
        image: string | null;
        bio: string | null;
        profile?: {
            travelInterests: string[] | null;
            travelStyle: string | null;
            languages: string[] | null;
            profileVisibility: string;
        } | null;
    };
    onSave: (profileData: any) => void;
    onCancel: () => void;
}

const travelInterestsOptions = [
    "Adventure",
    "Culture",
    "Food & Dining",
    "Nature",
    "History",
    "Art & Museums",
    "Shopping",
    "Relaxation",
    "Photography",
    "Sports",
    "Music",
    "Architecture",
    "Beach",
    "Mountains",
    "Cities",
    "Rural",
    "Wildlife",
    "Spiritual",
    "Nightlife",
    "Family",
];

const travelStyleOptions = [
    "Backpacker",
    "Budget",
    "Mid-range",
    "Luxury",
    "Adventure",
    "Cultural",
    "Relaxation",
    "Business",
    "Family",
    "Solo",
    "Group",
];

const languageOptions = [
    "English",
    "Spanish",
    "French",
    "German",
    "Italian",
    "Portuguese",
    "Russian",
    "Chinese",
    "Japanese",
    "Korean",
    "Arabic",
    "Hindi",
    "Other",
];

export default function ProfileForm({
    user,
    onSave,
    onCancel,
}: ProfileFormProps) {
    const [formData, setFormData] = useState({
        name: user.name || "",
        bio: user.bio || "",
        travelInterests: user.profile?.travelInterests || [],
        travelStyle: user.profile?.travelStyle || "",
        languages: user.profile?.languages || [],
        profileVisibility: user.profile?.profileVisibility || "public",
    });
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const handleInputChange = (field: string, value: any) => {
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

    const handleInterestToggle = (interest: string) => {
        const currentInterests = formData.travelInterests;
        const updatedInterests = currentInterests.includes(interest)
            ? currentInterests.filter((i) => i !== interest)
            : [...currentInterests, interest];

        handleInputChange("travelInterests", updatedInterests);
    };

    const handleLanguageToggle = (language: string) => {
        const currentLanguages = formData.languages;
        const updatedLanguages = currentLanguages.includes(language)
            ? currentLanguages.filter((l) => l !== language)
            : [...currentLanguages, language];

        handleInputChange("languages", updatedLanguages);
    };

    const validateForm = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (!formData.name.trim()) {
            newErrors.name = "Name is required";
        }

        if (formData.bio && formData.bio.length > 500) {
            newErrors.bio = "Bio must be less than 500 characters";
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
            await onSave(formData);
        } catch (error) {
            console.error("Error saving profile:", error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                    Edit Profile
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
                {/* Avatar Section */}
                <div className="flex items-center space-x-4">
                    <div className="relative">
                        <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center">
                            {user.image ? (
                                <img
                                    src={user.image}
                                    alt="Profile"
                                    className="w-20 h-20 rounded-full object-cover"
                                />
                            ) : (
                                <User className="w-8 h-8 text-gray-400" />
                            )}
                        </div>
                        <button
                            type="button"
                            className="absolute -bottom-1 -right-1 bg-blue-500 text-white rounded-full p-1 hover:bg-blue-600 transition-colors"
                        >
                            <Camera className="w-4 h-4" />
                        </button>
                    </div>
                    <div>
                        <p className="text-sm text-gray-600">{user.email}</p>
                        <p className="text-xs text-gray-400">
                            Email cannot be changed
                        </p>
                    </div>
                </div>

                {/* Basic Information */}
                <div className="space-y-4">
                    <div>
                        <label
                            htmlFor="name"
                            className="block text-sm font-medium text-gray-700 mb-1"
                        >
                            Full Name *
                        </label>
                        <input
                            type="text"
                            id="name"
                            value={formData.name}
                            onChange={(e) =>
                                handleInputChange("name", e.target.value)
                            }
                            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                errors.name
                                    ? "border-red-500"
                                    : "border-gray-300"
                            }`}
                            placeholder="Enter your full name"
                        />
                        {errors.name && (
                            <p className="text-red-500 text-sm mt-1">
                                {errors.name}
                            </p>
                        )}
                    </div>

                    <div>
                        <label
                            htmlFor="bio"
                            className="block text-sm font-medium text-gray-700 mb-1"
                        >
                            Bio
                        </label>
                        <textarea
                            id="bio"
                            value={formData.bio}
                            onChange={(e) =>
                                handleInputChange("bio", e.target.value)
                            }
                            rows={3}
                            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                errors.bio
                                    ? "border-red-500"
                                    : "border-gray-300"
                            }`}
                            placeholder="Tell us about yourself..."
                            maxLength={500}
                        />
                        <div className="flex justify-between items-center mt-1">
                            {errors.bio && (
                                <p className="text-red-500 text-sm">
                                    {errors.bio}
                                </p>
                            )}
                            <p className="text-gray-400 text-sm">
                                {formData.bio.length}/500
                            </p>
                        </div>
                    </div>
                </div>

                {/* Travel Interests */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                        Travel Interests
                    </label>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                        {travelInterestsOptions.map((interest) => (
                            <button
                                key={interest}
                                type="button"
                                onClick={() => handleInterestToggle(interest)}
                                className={`px-3 py-2 text-sm rounded-md border transition-colors ${
                                    formData.travelInterests.includes(interest)
                                        ? "bg-blue-500 text-white border-blue-500"
                                        : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                                }`}
                            >
                                {interest}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Travel Style */}
                <div>
                    <label
                        htmlFor="travelStyle"
                        className="block text-sm font-medium text-gray-700 mb-1"
                    >
                        Travel Style
                    </label>
                    <select
                        id="travelStyle"
                        value={formData.travelStyle}
                        onChange={(e) =>
                            handleInputChange("travelStyle", e.target.value)
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="">Select travel style</option>
                        {travelStyleOptions.map((style) => (
                            <option key={style} value={style}>
                                {style}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Languages */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                        Languages You Speak
                    </label>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                        {languageOptions.map((language) => (
                            <button
                                key={language}
                                type="button"
                                onClick={() => handleLanguageToggle(language)}
                                className={`px-3 py-2 text-sm rounded-md border transition-colors ${
                                    formData.languages.includes(language)
                                        ? "bg-green-500 text-white border-green-500"
                                        : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                                }`}
                            >
                                {language}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Profile Visibility */}
                <div>
                    <label
                        htmlFor="visibility"
                        className="block text-sm font-medium text-gray-700 mb-1"
                    >
                        Profile Visibility
                    </label>
                    <select
                        id="visibility"
                        value={formData.profileVisibility}
                        onChange={(e) =>
                            handleInputChange(
                                "profileVisibility",
                                e.target.value
                            )
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="public">
                            Public - Anyone can see my profile
                        </option>
                        <option value="friends">
                            Friends - Only friends can see my profile
                        </option>
                        <option value="private">
                            Private - Only I can see my profile
                        </option>
                    </select>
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
                        {isLoading ? "Saving..." : "Save Changes"}
                    </Button>
                </div>
            </form>
        </div>
    );
}
