"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    User,
    Camera,
    Upload,
    Trash2,
    Plus,
    X,
    MapPin,
    Globe,
    Heart,
    DollarSign,
    Calendar,
    Languages,
    Shield,
    Eye,
    EyeOff,
    Mail,
    Phone,
    Instagram,
    Twitter,
    Linkedin,
    Globe as WebsiteIcon,
} from "lucide-react";

interface ProfileData {
    // Personal Information
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    dateOfBirth: string;
    location: string;
    bio: string;
    profileImage: string | null;

    // Travel Preferences
    travelStyle: string;
    budget: string;
    availability: string;
    languages: string[];
    travelInterests: string[];
    visitedDestinations: string[];

    // Social Media
    instagram: string;
    twitter: string;
    linkedin: string;
    website: string;

    // Privacy Settings
    profileVisibility: string;
    showEmail: boolean;
    showPhone: boolean;
    allowMessages: boolean;
}

const travelStyles = [
    "adventure",
    "budget",
    "luxury",
    "cultural",
    "solo",
    "family",
    "wellness",
    "party",
];

const budgetRanges = [
    "$500-1000",
    "$1000-2500",
    "$2500-5000",
    "$5000-10000",
    "$10000+",
];

const availabilityOptions = [
    "Flexible",
    "Weekends only",
    "Summer 2024",
    "Winter 2024",
    "Year-round",
    "Quarterly",
    "School holidays",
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
    "Dutch",
    "Swedish",
    "Norwegian",
    "Danish",
    "Finnish",
    "Polish",
    "Turkish",
    "Greek",
    "Hebrew",
    "Thai",
    "Vietnamese",
    "Indonesian",
];

const interestOptions = [
    "adventure",
    "culture",
    "food",
    "photography",
    "hiking",
    "budget",
    "sustainability",
    "local culture",
    "backpacking",
    "volunteering",
    "luxury",
    "wine",
    "wellness",
    "art",
    "nature",
    "wildlife",
    "camping",
    "history",
    "architecture",
    "religion",
    "museums",
    "cultural heritage",
    "solo travel",
    "authentic experiences",
    "minimalism",
    "slow travel",
    "yoga",
    "meditation",
    "spirituality",
    "healing",
    "music festivals",
    "nightlife",
    "live music",
    "dancing",
    "urban exploration",
    "family travel",
    "educational tourism",
    "science",
    "learning",
    "extreme sports",
    "rock climbing",
    "skydiving",
    "bungee jumping",
];

export default function ProfileForm() {
    const [profileData, setProfileData] = useState<ProfileData>({
        firstName: "Alex",
        lastName: "Johnson",
        email: "alex.johnson@example.com",
        phone: "+1 (555) 123-4567",
        dateOfBirth: "1995-03-15",
        location: "Los Angeles, CA",
        bio: "Passionate traveler and adventure seeker. Love exploring new cultures and pushing my limits with extreme sports.",
        profileImage: null,
        travelStyle: "adventure",
        budget: "$2500-5000",
        availability: "Flexible",
        languages: ["English", "Spanish"],
        travelInterests: [
            "adventure",
            "culture",
            "food",
            "photography",
            "extreme sports",
        ],
        visitedDestinations: ["Japan", "Thailand", "Italy", "Mexico", "Peru"],
        instagram: "@alexjohnson",
        twitter: "@alexjohnson",
        linkedin: "alexjohnson",
        website: "alexjohnson.com",
        profileVisibility: "public",
        showEmail: true,
        showPhone: false,
        allowMessages: true,
    });

    const [newLanguage, setNewLanguage] = useState("");
    const [newInterest, setNewInterest] = useState("");
    const [newDestination, setNewDestination] = useState("");
    const [activeTab, setActiveTab] = useState("personal");

    const handleInputChange = (field: keyof ProfileData, value: any) => {
        setProfileData((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const addLanguage = () => {
        if (newLanguage && !profileData.languages.includes(newLanguage)) {
            handleInputChange("languages", [
                ...profileData.languages,
                newLanguage,
            ]);
            setNewLanguage("");
        }
    };

    const removeLanguage = (language: string) => {
        handleInputChange(
            "languages",
            profileData.languages.filter((l) => l !== language)
        );
    };

    const addInterest = () => {
        if (newInterest && !profileData.travelInterests.includes(newInterest)) {
            handleInputChange("travelInterests", [
                ...profileData.travelInterests,
                newInterest,
            ]);
            setNewInterest("");
        }
    };

    const removeInterest = (interest: string) => {
        handleInputChange(
            "travelInterests",
            profileData.travelInterests.filter((i) => i !== interest)
        );
    };

    const addDestination = () => {
        if (
            newDestination &&
            !profileData.visitedDestinations.includes(newDestination)
        ) {
            handleInputChange("visitedDestinations", [
                ...profileData.visitedDestinations,
                newDestination,
            ]);
            setNewDestination("");
        }
    };

    const removeDestination = (destination: string) => {
        handleInputChange(
            "visitedDestinations",
            profileData.visitedDestinations.filter((d) => d !== destination)
        );
    };

    const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                handleInputChange("profileImage", e.target?.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const tabs = [
        { id: "personal", label: "Personal Info", icon: User },
        { id: "travel", label: "Travel Preferences", icon: Globe },
        { id: "social", label: "Social Media", icon: Heart },
        { id: "privacy", label: "Privacy", icon: Shield },
    ];

    return (
        <div className="space-y-8">
            {/* Tab Navigation */}
            <div className="flex space-x-1 bg-white/5 rounded-xl p-1">
                {tabs.map((tab) => {
                    const Icon = tab.icon;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                                activeTab === tab.id
                                    ? "bg-white/20 text-white"
                                    : "text-white/70 hover:text-white hover:bg-white/10"
                            }`}
                        >
                            <Icon className="w-4 h-4" />
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            {/* Personal Information Tab */}
            {activeTab === "personal" && (
                <div className="space-y-6">
                    {/* Profile Image */}
                    <div className="space-y-4">
                        <h4 className="text-lg font-semibold text-white">
                            Profile Photo
                        </h4>
                        <div className="flex items-center gap-6">
                            <Avatar className="w-24 h-24 border-2 border-white/20">
                                <AvatarImage
                                    src={profileData.profileImage || undefined}
                                />
                                <AvatarFallback className="text-2xl bg-gradient-to-r from-blue-500 to-purple-600 text-white">
                                    {profileData.firstName.charAt(0)}
                                    {profileData.lastName.charAt(0)}
                                </AvatarFallback>
                            </Avatar>
                            <div className="space-y-2">
                                <Button
                                    variant="outline"
                                    className="text-white border-white/30 hover:bg-white/10 bg-transparent"
                                    onClick={() =>
                                        document
                                            .getElementById("image-upload")
                                            ?.click()
                                    }
                                >
                                    <Upload className="w-4 h-4 mr-2" />
                                    Upload Photo
                                </Button>
                                <input
                                    id="image-upload"
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={handleImageUpload}
                                />
                                <p className="text-xs text-white/50">
                                    JPG, PNG or GIF. Max size 2MB.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Basic Information */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-white/80 mb-2">
                                First Name
                            </label>
                            <Input
                                value={profileData.firstName}
                                onChange={(e) =>
                                    handleInputChange(
                                        "firstName",
                                        e.target.value
                                    )
                                }
                                className="bg-white/10 border-white/20 text-white placeholder-white/50"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-white/80 mb-2">
                                Last Name
                            </label>
                            <Input
                                value={profileData.lastName}
                                onChange={(e) =>
                                    handleInputChange(
                                        "lastName",
                                        e.target.value
                                    )
                                }
                                className="bg-white/10 border-white/20 text-white placeholder-white/50"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-white/80 mb-2">
                                Email
                            </label>
                            <Input
                                value={profileData.email}
                                onChange={(e) =>
                                    handleInputChange("email", e.target.value)
                                }
                                className="bg-white/10 border-white/20 text-white placeholder-white/50"
                                type="email"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-white/80 mb-2">
                                Phone
                            </label>
                            <Input
                                value={profileData.phone}
                                onChange={(e) =>
                                    handleInputChange("phone", e.target.value)
                                }
                                className="bg-white/10 border-white/20 text-white placeholder-white/50"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-white/80 mb-2">
                                Date of Birth
                            </label>
                            <Input
                                value={profileData.dateOfBirth}
                                onChange={(e) =>
                                    handleInputChange(
                                        "dateOfBirth",
                                        e.target.value
                                    )
                                }
                                className="bg-white/10 border-white/20 text-white placeholder-white/50"
                                type="date"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-white/80 mb-2">
                                Location
                            </label>
                            <Input
                                value={profileData.location}
                                onChange={(e) =>
                                    handleInputChange(
                                        "location",
                                        e.target.value
                                    )
                                }
                                className="bg-white/10 border-white/20 text-white placeholder-white/50"
                                placeholder="City, Country"
                            />
                        </div>
                    </div>

                    {/* Bio */}
                    <div>
                        <label className="block text-sm font-medium text-white/80 mb-2">
                            Bio
                        </label>
                        <Textarea
                            value={profileData.bio}
                            onChange={(e) =>
                                handleInputChange("bio", e.target.value)
                            }
                            className="bg-white/10 border-white/20 text-white placeholder-white/50 min-h-[100px]"
                            placeholder="Tell us about yourself and your travel experiences..."
                        />
                    </div>
                </div>
            )}

            {/* Travel Preferences Tab */}
            {activeTab === "travel" && (
                <div className="space-y-6">
                    {/* Travel Style */}
                    <div>
                        <label className="block text-sm font-medium text-white/80 mb-2">
                            Travel Style
                        </label>
                        <Select
                            value={profileData.travelStyle}
                            onValueChange={(value) =>
                                handleInputChange("travelStyle", value)
                            }
                        >
                            <SelectTrigger className="bg-white/10 border-white/20 text-white">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {travelStyles.map((style) => (
                                    <SelectItem key={style} value={style}>
                                        {style.charAt(0).toUpperCase() +
                                            style.slice(1)}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Budget and Availability */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-white/80 mb-2">
                                Budget Range
                            </label>
                            <Select
                                value={profileData.budget}
                                onValueChange={(value) =>
                                    handleInputChange("budget", value)
                                }
                            >
                                <SelectTrigger className="bg-white/10 border-white/20 text-white">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {budgetRanges.map((budget) => (
                                        <SelectItem key={budget} value={budget}>
                                            {budget}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-white/80 mb-2">
                                Availability
                            </label>
                            <Select
                                value={profileData.availability}
                                onValueChange={(value) =>
                                    handleInputChange("availability", value)
                                }
                            >
                                <SelectTrigger className="bg-white/10 border-white/20 text-white">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {availabilityOptions.map((option) => (
                                        <SelectItem key={option} value={option}>
                                            {option}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* Languages */}
                    <div>
                        <label className="block text-sm font-medium text-white/80 mb-2">
                            Languages Spoken
                        </label>
                        <div className="space-y-3">
                            <div className="flex gap-2">
                                <Select
                                    value={newLanguage}
                                    onValueChange={setNewLanguage}
                                >
                                    <SelectTrigger className="bg-white/10 border-white/20 text-white flex-1">
                                        <SelectValue placeholder="Select a language" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {languageOptions.map((language) => (
                                            <SelectItem
                                                key={language}
                                                value={language}
                                            >
                                                {language}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <Button
                                    onClick={addLanguage}
                                    className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                                >
                                    <Plus className="w-4 h-4" />
                                </Button>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {profileData.languages.map((language) => (
                                    <Badge
                                        key={language}
                                        variant="secondary"
                                        className="bg-blue-500/20 text-blue-300 border border-blue-500/30"
                                    >
                                        {language}
                                        <button
                                            onClick={() =>
                                                removeLanguage(language)
                                            }
                                            className="ml-2 hover:text-red-300"
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    </Badge>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Travel Interests */}
                    <div>
                        <label className="block text-sm font-medium text-white/80 mb-2">
                            Travel Interests
                        </label>
                        <div className="space-y-3">
                            <div className="flex gap-2">
                                <Select
                                    value={newInterest}
                                    onValueChange={setNewInterest}
                                >
                                    <SelectTrigger className="bg-white/10 border-white/20 text-white flex-1">
                                        <SelectValue placeholder="Select an interest" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {interestOptions.map((interest) => (
                                            <SelectItem
                                                key={interest}
                                                value={interest}
                                            >
                                                {interest
                                                    .charAt(0)
                                                    .toUpperCase() +
                                                    interest.slice(1)}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <Button
                                    onClick={addInterest}
                                    className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                                >
                                    <Plus className="w-4 h-4" />
                                </Button>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {profileData.travelInterests.map((interest) => (
                                    <Badge
                                        key={interest}
                                        variant="secondary"
                                        className="bg-green-500/20 text-green-300 border border-green-500/30"
                                    >
                                        {interest}
                                        <button
                                            onClick={() =>
                                                removeInterest(interest)
                                            }
                                            className="ml-2 hover:text-red-300"
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    </Badge>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Visited Destinations */}
                    <div>
                        <label className="block text-sm font-medium text-white/80 mb-2">
                            Visited Destinations
                        </label>
                        <div className="space-y-3">
                            <div className="flex gap-2">
                                <Input
                                    value={newDestination}
                                    onChange={(e) =>
                                        setNewDestination(e.target.value)
                                    }
                                    placeholder="Add a destination"
                                    className="bg-white/10 border-white/20 text-white placeholder-white/50 flex-1"
                                />
                                <Button
                                    onClick={addDestination}
                                    className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                                >
                                    <Plus className="w-4 h-4" />
                                </Button>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {profileData.visitedDestinations.map(
                                    (destination) => (
                                        <Badge
                                            key={destination}
                                            variant="secondary"
                                            className="bg-purple-500/20 text-purple-300 border border-purple-500/30"
                                        >
                                            {destination}
                                            <button
                                                onClick={() =>
                                                    removeDestination(
                                                        destination
                                                    )
                                                }
                                                className="ml-2 hover:text-red-300"
                                            >
                                                <X className="w-3 h-3" />
                                            </button>
                                        </Badge>
                                    )
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Social Media Tab */}
            {activeTab === "social" && (
                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-white/80 mb-2">
                                Instagram
                            </label>
                            <div className="relative">
                                <Instagram className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-white/50" />
                                <Input
                                    value={profileData.instagram}
                                    onChange={(e) =>
                                        handleInputChange(
                                            "instagram",
                                            e.target.value
                                        )
                                    }
                                    className="bg-white/10 border-white/20 text-white placeholder-white/50 pl-10"
                                    placeholder="@username"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-white/80 mb-2">
                                Twitter
                            </label>
                            <div className="relative">
                                <Twitter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-white/50" />
                                <Input
                                    value={profileData.twitter}
                                    onChange={(e) =>
                                        handleInputChange(
                                            "twitter",
                                            e.target.value
                                        )
                                    }
                                    className="bg-white/10 border-white/20 text-white placeholder-white/50 pl-10"
                                    placeholder="@username"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-white/80 mb-2">
                                LinkedIn
                            </label>
                            <div className="relative">
                                <Linkedin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-white/50" />
                                <Input
                                    value={profileData.linkedin}
                                    onChange={(e) =>
                                        handleInputChange(
                                            "linkedin",
                                            e.target.value
                                        )
                                    }
                                    className="bg-white/10 border-white/20 text-white placeholder-white/50 pl-10"
                                    placeholder="username"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-white/80 mb-2">
                                Website
                            </label>
                            <div className="relative">
                                <WebsiteIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-white/50" />
                                <Input
                                    value={profileData.website}
                                    onChange={(e) =>
                                        handleInputChange(
                                            "website",
                                            e.target.value
                                        )
                                    }
                                    className="bg-white/10 border-white/20 text-white placeholder-white/50 pl-10"
                                    placeholder="yourwebsite.com"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Privacy Tab */}
            {activeTab === "privacy" && (
                <div className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-white/80 mb-2">
                            Profile Visibility
                        </label>
                        <Select
                            value={profileData.profileVisibility}
                            onValueChange={(value) =>
                                handleInputChange("profileVisibility", value)
                            }
                        >
                            <SelectTrigger className="bg-white/10 border-white/20 text-white">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="public">
                                    Public - Anyone can view
                                </SelectItem>
                                <SelectItem value="friends">
                                    Friends only
                                </SelectItem>
                                <SelectItem value="private">
                                    Private - Only you
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-4">
                        <h5 className="text-sm font-medium text-white">
                            Contact Information
                        </h5>
                        <div className="space-y-3">
                            <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl">
                                <div className="flex items-center gap-3">
                                    <Mail className="w-4 h-4 text-white/70" />
                                    <span className="text-white/80 text-sm">
                                        Show email to others
                                    </span>
                                </div>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() =>
                                        handleInputChange(
                                            "showEmail",
                                            !profileData.showEmail
                                        )
                                    }
                                    className={`${
                                        profileData.showEmail
                                            ? "bg-green-500/20 border-green-500/30 text-green-300"
                                            : "bg-white/10 border-white/30 text-white/70"
                                    }`}
                                >
                                    {profileData.showEmail
                                        ? "Visible"
                                        : "Hidden"}
                                </Button>
                            </div>
                            <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl">
                                <div className="flex items-center gap-3">
                                    <Phone className="w-4 h-4 text-white/70" />
                                    <span className="text-white/80 text-sm">
                                        Show phone to others
                                    </span>
                                </div>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() =>
                                        handleInputChange(
                                            "showPhone",
                                            !profileData.showPhone
                                        )
                                    }
                                    className={`${
                                        profileData.showPhone
                                            ? "bg-green-500/20 border-green-500/30 text-green-300"
                                            : "bg-white/10 border-white/30 text-white/70"
                                    }`}
                                >
                                    {profileData.showPhone
                                        ? "Visible"
                                        : "Hidden"}
                                </Button>
                            </div>
                            <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl">
                                <div className="flex items-center gap-3">
                                    <Mail className="w-4 h-4 text-white/70" />
                                    <span className="text-white/80 text-sm">
                                        Allow messages from others
                                    </span>
                                </div>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() =>
                                        handleInputChange(
                                            "allowMessages",
                                            !profileData.allowMessages
                                        )
                                    }
                                    className={`${
                                        profileData.allowMessages
                                            ? "bg-green-500/20 border-green-500/30 text-green-300"
                                            : "bg-white/10 border-white/30 text-white/70"
                                    }`}
                                >
                                    {profileData.allowMessages
                                        ? "Allowed"
                                        : "Blocked"}
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
