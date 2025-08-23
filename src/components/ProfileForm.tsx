"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardFooter,
} from "@/components/ui/card";
import {
    User,
    Camera,
    Save,
    X,
    Globe,
    Heart,
    Languages,
    Eye,
    Mail,
} from "lucide-react";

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
    { value: "Adventure", icon: "🏔️", color: "from-orange-500 to-red-500" },
    { value: "Culture", icon: "🏛️", color: "from-purple-500 to-indigo-500" },
    {
        value: "Food & Dining",
        icon: "🍽️",
        color: "from-yellow-500 to-orange-500",
    },
    { value: "Nature", icon: "🌿", color: "from-green-500 to-emerald-500" },
    { value: "History", icon: "📜", color: "from-amber-500 to-yellow-500" },
    { value: "Art & Museums", icon: "🎨", color: "from-pink-500 to-rose-500" },
    { value: "Shopping", icon: "🛍️", color: "from-blue-500 to-cyan-500" },
    { value: "Relaxation", icon: "🧘", color: "from-teal-500 to-green-500" },
    { value: "Photography", icon: "📸", color: "from-gray-500 to-slate-500" },
    { value: "Sports", icon: "⚽", color: "from-red-500 to-pink-500" },
    { value: "Music", icon: "🎵", color: "from-indigo-500 to-purple-500" },
    { value: "Architecture", icon: "🏗️", color: "from-slate-500 to-gray-500" },
    { value: "Beach", icon: "🏖️", color: "from-cyan-500 to-blue-500" },
    { value: "Mountains", icon: "⛰️", color: "from-stone-500 to-gray-500" },
    { value: "Cities", icon: "🏙️", color: "from-blue-500 to-indigo-500" },
    { value: "Rural", icon: "🌾", color: "from-green-500 to-lime-500" },
    { value: "Wildlife", icon: "🦁", color: "from-orange-500 to-amber-500" },
    { value: "Spiritual", icon: "🕉️", color: "from-purple-500 to-violet-500" },
    { value: "Nightlife", icon: "🌃", color: "from-purple-500 to-pink-500" },
    { value: "Family", icon: "👨‍👩‍👧‍👦", color: "from-blue-500 to-cyan-500" },
];

const travelStyleOptions = [
    { value: "Backpacker", icon: "🎒", color: "text-orange-600" },
    { value: "Budget", icon: "💰", color: "text-green-600" },
    { value: "Mid-range", icon: "⭐", color: "text-blue-600" },
    { value: "Luxury", icon: "💎", color: "text-purple-600" },
    { value: "Adventure", icon: "🏃", color: "text-red-600" },
    { value: "Cultural", icon: "🏛️", color: "text-amber-600" },
    { value: "Relaxation", icon: "🧘", color: "text-teal-600" },
    { value: "Business", icon: "💼", color: "text-gray-600" },
    { value: "Family", icon: "👨‍👩‍👧‍👦", color: "text-blue-600" },
    { value: "Solo", icon: "🚶", color: "text-indigo-600" },
    { value: "Group", icon: "👥", color: "text-pink-600" },
];

const languageOptions = [
    { value: "English", flag: "🇺🇸" },
    { value: "Spanish", flag: "🇪🇸" },
    { value: "French", flag: "🇫🇷" },
    { value: "German", flag: "🇩🇪" },
    { value: "Italian", flag: "🇮🇹" },
    { value: "Portuguese", flag: "🇵🇹" },
    { value: "Russian", flag: "🇷🇺" },
    { value: "Chinese", flag: "🇨🇳" },
    { value: "Japanese", flag: "🇯🇵" },
    { value: "Korean", flag: "🇰🇷" },
    { value: "Arabic", flag: "🇸🇦" },
    { value: "Hindi", flag: "🇮🇳" },
    { value: "Other", flag: "🌍" },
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
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white/95 backdrop-blur-md border-white/50 shadow-strong animate-scale-in">
                <CardHeader className="bg-gradient-to-r from-blue-50 to-purple-50 border-b border-white/50">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl">
                                <User className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <CardTitle className="text-2xl font-bold text-gray-900">
                                    Edit Profile
                                </CardTitle>
                                <p className="text-gray-600">
                                    Update your travel preferences and personal
                                    information
                                </p>
                            </div>
                        </div>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={onCancel}
                            className="border-gray-300 hover:bg-gray-100 text-gray-700 transition-all duration-300"
                        >
                            <X className="w-4 h-4" />
                        </Button>
                    </div>
                </CardHeader>

                <CardContent className="p-6">
                    <form onSubmit={handleSubmit} className="space-y-8">
                        {/* Avatar and Email Section */}
                        <div className="animate-fade-in-up stagger-1">
                            <div className="flex items-center space-x-6 p-6 bg-gradient-to-r from-gray-50 to-blue-50 rounded-2xl border border-white/50">
                                <div className="relative">
                                    <div className="w-24 h-24 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center shadow-medium">
                                        {user.image ? (
                                            <img
                                                src={user.image}
                                                alt="Profile"
                                                className="w-24 h-24 rounded-full object-cover"
                                            />
                                        ) : (
                                            <User className="w-12 h-12 text-white" />
                                        )}
                                    </div>
                                    <button
                                        type="button"
                                        className="absolute -bottom-2 -right-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-full p-2 hover:scale-110 transition-all duration-300 shadow-medium"
                                    >
                                        <Camera className="w-4 h-4" />
                                    </button>
                                </div>
                                <div>
                                    <div className="flex items-center gap-2 mb-2">
                                        <Mail className="w-4 h-4 text-gray-500" />
                                        <p className="text-sm font-medium text-gray-700">
                                            {user.email}
                                        </p>
                                    </div>
                                    <p className="text-xs text-gray-500">
                                        Email cannot be changed
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Basic Information */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in-up stagger-2">
                            <div>
                                <Label
                                    htmlFor="name"
                                    className="text-sm font-semibold text-gray-700 mb-2 block"
                                >
                                    Full Name *
                                </Label>
                                <Input
                                    type="text"
                                    id="name"
                                    value={formData.name}
                                    onChange={(e) =>
                                        handleInputChange(
                                            "name",
                                            e.target.value
                                        )
                                    }
                                    className={`transition-all duration-300 ${
                                        errors.name
                                            ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                                            : "border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                                    }`}
                                    placeholder="Enter your full name"
                                />
                                {errors.name && (
                                    <p className="text-red-500 text-sm mt-2 animate-fade-in-up">
                                        {errors.name}
                                    </p>
                                )}
                            </div>

                            <div>
                                <Label
                                    htmlFor="travelStyle"
                                    className="text-sm font-semibold text-gray-700 mb-2 block"
                                >
                                    Travel Style
                                </Label>
                                <select
                                    id="travelStyle"
                                    value={formData.travelStyle}
                                    onChange={(e) =>
                                        handleInputChange(
                                            "travelStyle",
                                            e.target.value
                                        )
                                    }
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300"
                                >
                                    <option value="">
                                        Select travel style
                                    </option>
                                    {travelStyleOptions.map((style) => (
                                        <option
                                            key={style.value}
                                            value={style.value}
                                        >
                                            {style.icon} {style.value}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Bio */}
                        <div className="animate-fade-in-up stagger-3">
                            <Label
                                htmlFor="bio"
                                className="text-sm font-semibold text-gray-700 mb-2 block"
                            >
                                Bio
                            </Label>
                            <Textarea
                                id="bio"
                                value={formData.bio}
                                onChange={(e) =>
                                    handleInputChange("bio", e.target.value)
                                }
                                rows={3}
                                className={`transition-all duration-300 ${
                                    errors.bio
                                        ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                                        : "border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                                }`}
                                placeholder="Tell us about yourself and your travel experiences..."
                                maxLength={500}
                            />
                            <div className="flex justify-between items-center mt-2">
                                {errors.bio && (
                                    <p className="text-red-500 text-sm animate-fade-in-up">
                                        {errors.bio}
                                    </p>
                                )}
                                <p className="text-gray-400 text-sm">
                                    {formData.bio.length}/500
                                </p>
                            </div>
                        </div>

                        {/* Travel Interests */}
                        <div className="animate-fade-in-up stagger-4">
                            <div className="flex items-center gap-2 mb-4">
                                <Heart className="w-5 h-5 text-red-500" />
                                <Label className="text-sm font-semibold text-gray-700">
                                    Travel Interests
                                </Label>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                                {travelInterestsOptions.map((interest) => (
                                    <button
                                        key={interest.value}
                                        type="button"
                                        onClick={() =>
                                            handleInterestToggle(interest.value)
                                        }
                                        className={`p-3 rounded-xl border transition-all duration-300 transform hover:scale-105 ${
                                            formData.travelInterests.includes(
                                                interest.value
                                            )
                                                ? `bg-gradient-to-r ${interest.color} text-white border-transparent shadow-medium`
                                                : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50 hover:border-gray-400"
                                        }`}
                                    >
                                        <div className="text-center">
                                            <div className="text-2xl mb-1">
                                                {interest.icon}
                                            </div>
                                            <div className="text-xs font-medium">
                                                {interest.value}
                                            </div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Languages */}
                        <div className="animate-fade-in-up stagger-5">
                            <div className="flex items-center gap-2 mb-4">
                                <Languages className="w-5 h-5 text-blue-500" />
                                <Label className="text-sm font-semibold text-gray-700">
                                    Languages You Speak
                                </Label>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                                {languageOptions.map((language) => (
                                    <button
                                        key={language.value}
                                        type="button"
                                        onClick={() =>
                                            handleLanguageToggle(language.value)
                                        }
                                        className={`p-3 rounded-xl border transition-all duration-300 transform hover:scale-105 ${
                                            formData.languages.includes(
                                                language.value
                                            )
                                                ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white border-transparent shadow-medium"
                                                : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50 hover:border-gray-400"
                                        }`}
                                    >
                                        <div className="text-center">
                                            <div className="text-2xl mb-1">
                                                {language.flag}
                                            </div>
                                            <div className="text-xs font-medium">
                                                {language.value}
                                            </div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Profile Visibility */}
                        <div className="animate-fade-in-up stagger-5">
                            <div className="flex items-center gap-2 mb-4">
                                <Eye className="w-5 h-5 text-purple-500" />
                                <Label
                                    htmlFor="visibility"
                                    className="text-sm font-semibold text-gray-700"
                                >
                                    Profile Visibility
                                </Label>
                            </div>
                            <select
                                id="visibility"
                                value={formData.profileVisibility}
                                onChange={(e) =>
                                    handleInputChange(
                                        "profileVisibility",
                                        e.target.value
                                    )
                                }
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300"
                            >
                                <option value="public">
                                    🌍 Public - Anyone can see my profile
                                </option>
                                <option value="friends">
                                    👥 Friends - Only friends can see my profile
                                </option>
                                <option value="private">
                                    🔒 Private - Only I can see my profile
                                </option>
                            </select>
                        </div>
                    </form>
                </CardContent>

                <CardFooter className="flex justify-end gap-3 p-6 bg-gray-50/50 border-t border-white/50">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onCancel}
                        disabled={isLoading}
                        className="border-gray-300 hover:bg-gray-100 text-gray-700 transition-all duration-300 transform hover:scale-105"
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        disabled={isLoading}
                        onClick={handleSubmit}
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
                                Save Changes
                            </>
                        )}
                    </Button>
                </CardFooter>
            </Card>
        </div>
    );
}
