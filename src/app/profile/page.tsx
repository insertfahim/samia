"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
    ArrowLeft,
    User,
    Camera,
    Edit3,
    Save,
    X,
    MapPin,
    Globe,
    Heart,
    Settings,
    Shield,
    Bell,
    Palette,
    Languages,
    DollarSign,
    Calendar,
    Upload,
    Trash2,
} from "lucide-react";
import ProfileForm from "@/components/ProfileForm";

export default function ProfilePage() {
    const { data: session, status } = useSession();
    const router = useRouter();

    if (status === "loading") {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
                <div className="text-lg font-semibold animate-pulse">
                    Loading...
                </div>
            </div>
        );
    }

    if (!session) {
        router.push("/");
        return null;
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
            {/* Animated Background Elements */}
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
                <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
                <div className="absolute top-40 left-40 w-80 h-80 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
            </div>

            {/* Header */}
            <header className="relative bg-white/10 backdrop-blur-md border-b border-white/20 sticky top-0 z-40">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center space-x-6">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => router.push("/")}
                                className="text-white hover:bg-white/20 transition-all duration-300 flex items-center gap-2"
                            >
                                <ArrowLeft className="w-4 h-4" />
                                Back to Dashboard
                            </Button>
                            <div className="flex items-center space-x-3">
                                <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl">
                                    <User className="w-6 h-6 text-white" />
                                </div>
                                <div>
                                    <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">
                                        Profile Settings
                                    </h1>
                                    <p className="text-sm text-white/70">
                                        Manage your account and preferences
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center space-x-3">
                            <div className="flex items-center space-x-2 px-3 py-1 bg-white/10 backdrop-blur-sm rounded-full border border-white/20">
                                <Shield className="w-4 h-4 text-green-400" />
                                <span className="text-sm text-white/90 font-medium">
                                    Account Secure
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Profile Overview Card */}
                    <div className="lg:col-span-1">
                        <div className="bg-white/10 backdrop-blur-md rounded-3xl border border-white/20 p-6 sticky top-24">
                            <div className="text-center mb-6">
                                <div className="relative inline-block">
                                    <div className="w-32 h-32 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 p-1 mx-auto mb-4">
                                        <div className="w-full h-full rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center">
                                            <User className="w-16 h-16 text-white" />
                                        </div>
                                    </div>
                                    <Button
                                        size="sm"
                                        className="absolute bottom-4 right-0 bg-white/20 backdrop-blur-sm hover:bg-white/30 border border-white/30"
                                    >
                                        <Camera className="w-4 h-4" />
                                    </Button>
                                </div>
                                <h2 className="text-xl font-bold text-white mb-2">
                                    {session.user?.name || "Traveler"}
                                </h2>
                                <p className="text-white/70 text-sm">
                                    {session.user?.email}
                                </p>
                            </div>

                            {/* Quick Stats */}
                            <div className="space-y-4 mb-6">
                                <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl">
                                    <div className="flex items-center gap-2">
                                        <Globe className="w-4 h-4 text-blue-400" />
                                        <span className="text-white/80 text-sm">
                                            Trips Completed
                                        </span>
                                    </div>
                                    <span className="text-white font-semibold">
                                        12
                                    </span>
                                </div>
                                <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl">
                                    <div className="flex items-center gap-2">
                                        <MapPin className="w-4 h-4 text-green-400" />
                                        <span className="text-white/80 text-sm">
                                            Countries Visited
                                        </span>
                                    </div>
                                    <span className="text-white font-semibold">
                                        8
                                    </span>
                                </div>
                                <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl">
                                    <div className="flex items-center gap-2">
                                        <Heart className="w-4 h-4 text-pink-400" />
                                        <span className="text-white/80 text-sm">
                                            Connections
                                        </span>
                                    </div>
                                    <span className="text-white font-semibold">
                                        24
                                    </span>
                                </div>
                            </div>

                            {/* Quick Actions */}
                            <div className="space-y-2">
                                <Button
                                    variant="outline"
                                    className="w-full text-white border-white/30 hover:bg-white/10 bg-transparent"
                                >
                                    <Settings className="w-4 h-4 mr-2" />
                                    Account Settings
                                </Button>
                                <Button
                                    variant="outline"
                                    className="w-full text-white border-white/30 hover:bg-white/10 bg-transparent"
                                >
                                    <Bell className="w-4 h-4 mr-2" />
                                    Notifications
                                </Button>
                                <Button
                                    variant="outline"
                                    className="w-full text-white border-white/30 hover:bg-white/10 bg-transparent"
                                >
                                    <Palette className="w-4 h-4 mr-2" />
                                    Appearance
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Profile Form */}
                    <div className="lg:col-span-2">
                        <div className="bg-white/10 backdrop-blur-md rounded-3xl border border-white/20 p-8">
                            <div className="flex items-center justify-between mb-8">
                                <div>
                                    <h3 className="text-2xl font-bold text-white">
                                        Edit Profile
                                    </h3>
                                    <p className="text-white/70 mt-1">
                                        Update your personal information and
                                        travel preferences
                                    </p>
                                </div>
                                <div className="flex gap-3">
                                    <Button
                                        variant="outline"
                                        className="text-white border-white/30 hover:bg-white/10 bg-transparent"
                                    >
                                        <X className="w-4 h-4 mr-2" />
                                        Cancel
                                    </Button>
                                    <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                                        <Save className="w-4 h-4 mr-2" />
                                        Save Changes
                                    </Button>
                                </div>
                            </div>

                            <ProfileForm />
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
