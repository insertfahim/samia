"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import {
    LogOut,
    Settings,
    User,
    Mail,
    Calendar,
    TrendingUp,
    MapPin,
    CreditCard,
    Users,
    Globe,
    Star,
    Award,
    Zap,
    ArrowRight,
    Plus,
    Activity,
    Target,
    CheckCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function Dashboard() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (status === "loading" || !mounted) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-lg font-semibold text-gray-700 animate-pulse">
                        Loading your dashboard...
                    </p>
                </div>
            </div>
        );
    }

    if (!session) {
        router.push("/auth/signin");
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-lg font-semibold text-gray-700">
                        Redirecting to sign in...
                    </p>
                </div>
            </div>
        );
    }

    const userStats = [
        {
            label: "Trips Completed",
            value: "12",
            icon: CheckCircle,
            color: "text-green-600",
            bg: "bg-green-100",
        },
        {
            label: "Countries Visited",
            value: "8",
            icon: Globe,
            color: "text-blue-600",
            bg: "bg-blue-100",
        },
        {
            label: "Total Spent",
            value: "$4,250",
            icon: CreditCard,
            color: "text-purple-600",
            bg: "bg-purple-100",
        },
        {
            label: "Travel Days",
            value: "45",
            icon: Calendar,
            color: "text-orange-600",
            bg: "bg-orange-100",
        },
    ];

    const quickActions = [
        {
            title: "Plan New Trip",
            description: "Create your next adventure",
            icon: Plus,
            color: "from-blue-500 to-blue-600",
            href: "/",
        },
        {
            title: "Find Tripmates",
            description: "Connect with travelers",
            icon: Users,
            color: "from-green-500 to-green-600",
            href: "/tripmates",
        },
        {
            title: "Explore Destinations",
            description: "Discover new places",
            icon: MapPin,
            color: "from-purple-500 to-purple-600",
            href: "/destinations",
        },
        {
            title: "Get Suggestions",
            description: "AI-powered recommendations",
            icon: Star,
            color: "from-orange-500 to-orange-600",
            href: "/suggestions",
        },
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
            {/* Header */}
            <header className="bg-white/80 backdrop-blur-md border-b border-white/20 sticky top-0 z-40 shadow-soft">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <div className="flex items-center space-x-3">
                            <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl">
                                <Globe className="w-6 h-6 text-white" />
                            </div>
                            <h1 className="text-2xl font-bold text-gradient-primary">
                                TravelPlan
                            </h1>
                        </div>

                        <div className="flex items-center space-x-4">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => router.push("/")}
                                className="flex items-center gap-2 text-gray-700 hover:text-blue-600 transition-colors duration-300"
                            >
                                <Settings className="w-4 h-4" />
                                Dashboard
                            </Button>
                            <Button
                                onClick={() => signOut()}
                                variant="outline"
                                size="sm"
                                className="flex items-center gap-2 border-gray-300 hover:bg-red-50 hover:border-red-300 hover:text-red-600 transition-all duration-300"
                            >
                                <LogOut className="w-4 h-4" />
                                Sign Out
                            </Button>
                            <Avatar className="border-2 border-white shadow-medium">
                                <AvatarImage
                                    src={session.user?.image || undefined}
                                />
                                <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold">
                                    {session.user?.name?.charAt(0) || "U"}
                                </AvatarFallback>
                            </Avatar>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
                {/* Welcome Section */}
                <div className="mb-8 animate-fade-in-up">
                    <div className="bg-white rounded-2xl shadow-soft p-8 border border-white/50">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-3xl font-bold text-gray-900 mb-2">
                                    Welcome back,{" "}
                                    {session.user?.name || "Traveler"}! 👋
                                </h2>
                                <p className="text-gray-600 text-lg">
                                    Ready to plan your next adventure?
                                </p>
                            </div>
                            <div className="hidden md:block">
                                <div className="flex items-center gap-2 text-sm text-gray-500">
                                    <Activity className="w-4 h-4" />
                                    <span>Last active: Today</span>
                                </div>
                            </div>
                        </div>

                        {/* Demo Account Badge */}
                        {session.user?.email === "demo@example.com" && (
                            <div className="mt-4 bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-xl p-4">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-yellow-100 rounded-lg">
                                        <Award className="w-5 h-5 text-yellow-600" />
                                    </div>
                                    <div>
                                        <p className="text-yellow-800 font-semibold">
                                            Demo Account Active
                                        </p>
                                        <p className="text-yellow-700 text-sm">
                                            You're using the demo account to
                                            test the authentication system.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {userStats.map((stat, index) => (
                        <Card
                            key={stat.label}
                            className="bg-white/80 backdrop-blur-sm border-white/50 shadow-soft hover:shadow-medium transition-all duration-300 hover:-translate-y-1 animate-fade-in-up"
                            style={{ animationDelay: `${index * 0.1}s` }}
                        >
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-sm font-medium text-gray-600">
                                    {stat.label}
                                </CardTitle>
                                <div className={`p-2 rounded-lg ${stat.bg}`}>
                                    <stat.icon
                                        className={`w-4 h-4 ${stat.color}`}
                                    />
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-gray-900">
                                    {stat.value}
                                </div>
                                <p className="text-xs text-gray-500 mt-1">
                                    +12% from last month
                                </p>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* Quick Actions */}
                <div className="mb-8">
                    <h3 className="text-xl font-bold text-gray-900 mb-6 animate-fade-in-up">
                        Quick Actions
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {quickActions.map((action, index) => (
                            <Card
                                key={action.title}
                                className="group bg-white/80 backdrop-blur-sm border-white/50 shadow-soft hover:shadow-medium transition-all duration-300 hover:-translate-y-2 cursor-pointer animate-fade-in-up interactive-card"
                                style={{ animationDelay: `${index * 0.1}s` }}
                                onClick={() => router.push(action.href)}
                            >
                                <CardContent className="p-6">
                                    <div
                                        className={`p-3 rounded-xl bg-gradient-to-r ${action.color} w-fit mb-4 group-hover:scale-110 transition-transform duration-300`}
                                    >
                                        <action.icon className="w-6 h-6 text-white" />
                                    </div>
                                    <h4 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors duration-300">
                                        {action.title}
                                    </h4>
                                    <p className="text-sm text-gray-600 mb-4">
                                        {action.description}
                                    </p>
                                    <div className="flex items-center text-blue-600 font-medium text-sm group-hover:translate-x-1 transition-transform duration-300">
                                        Get Started
                                        <ArrowRight className="w-4 h-4 ml-1" />
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>

                {/* Recent Activity & Profile Info */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Recent Activity */}
                    <Card className="bg-white/80 backdrop-blur-sm border-white/50 shadow-soft animate-fade-in-left">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Activity className="w-5 h-5 text-blue-600" />
                                Recent Activity
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {[
                                    {
                                        action: "Created new trip",
                                        detail: "Paris Adventure",
                                        time: "2 hours ago",
                                        color: "bg-green-100 text-green-600",
                                    },
                                    {
                                        action: "Updated budget",
                                        detail: "Tokyo Trip",
                                        time: "1 day ago",
                                        color: "bg-blue-100 text-blue-600",
                                    },
                                    {
                                        action: "Added packing item",
                                        detail: "London Vacation",
                                        time: "2 days ago",
                                        color: "bg-purple-100 text-purple-600",
                                    },
                                    {
                                        action: "Booked hotel",
                                        detail: "Rome Getaway",
                                        time: "3 days ago",
                                        color: "bg-orange-100 text-orange-600",
                                    },
                                ].map((item, index) => (
                                    <div
                                        key={index}
                                        className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors duration-300"
                                    >
                                        <div
                                            className={`p-2 rounded-lg ${item.color}`}
                                        >
                                            <Target className="w-4 h-4" />
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-sm font-medium text-gray-900">
                                                {item.action}
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                {item.detail}
                                            </p>
                                        </div>
                                        <span className="text-xs text-gray-400">
                                            {item.time}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Profile Information */}
                    <Card className="bg-white/80 backdrop-blur-sm border-white/50 shadow-soft animate-fade-in-right">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <User className="w-5 h-5 text-blue-600" />
                                Profile Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-50">
                                    <User className="w-4 h-4 text-gray-500" />
                                    <div>
                                        <p className="text-sm font-medium text-gray-900">
                                            Name
                                        </p>
                                        <p className="text-sm text-gray-600">
                                            {session.user?.name ||
                                                "Not provided"}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-50">
                                    <Mail className="w-4 h-4 text-gray-500" />
                                    <div>
                                        <p className="text-sm font-medium text-gray-900">
                                            Email
                                        </p>
                                        <p className="text-sm text-gray-600">
                                            {session.user?.email}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-50">
                                    <Calendar className="w-4 h-4 text-gray-500" />
                                    <div>
                                        <p className="text-sm font-medium text-gray-900">
                                            Member Since
                                        </p>
                                        <p className="text-sm text-gray-600">
                                            January 2024
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-50">
                                    <TrendingUp className="w-4 h-4 text-gray-500" />
                                    <div>
                                        <p className="text-sm font-medium text-gray-900">
                                            Account Status
                                        </p>
                                        <p className="text-sm text-green-600 font-medium">
                                            Active
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-6 pt-6 border-t border-gray-200">
                                <Button
                                    onClick={() => router.push("/")}
                                    className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white transition-all duration-300 transform hover:scale-105 shadow-medium"
                                >
                                    <Zap className="w-4 h-4 mr-2" />
                                    Go to Main Dashboard
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Success Message */}
                <div
                    className="mt-8 text-center animate-fade-in-up"
                    style={{ animationDelay: "0.6s" }}
                >
                    <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-2xl p-6 max-w-md mx-auto">
                        <div className="flex items-center justify-center gap-2 mb-2">
                            <CheckCircle className="w-5 h-5 text-green-600" />
                            <span className="text-green-800 font-semibold">
                                Authentication Working!
                            </span>
                        </div>
                        <p className="text-green-700 text-sm">
                            Email/Password authentication is fully functional
                            and secure.
                        </p>
                    </div>
                </div>
            </main>
        </div>
    );
}
