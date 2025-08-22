"use client";

import { useSession, signIn, signOut } from "next-auth/react";

export default function HomePage() {
    const { data: session } = useSession();

    if (!session) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
                <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full mx-4">
                    <div className="text-center mb-8">
                        <h1 className="text-3xl font-bold text-gray-900 mb-2">
                            TravelPlan
                        </h1>
                        <p className="text-gray-600">
                            Your Complete Travel Companion
                        </p>
                    </div>

                    <button
                        onClick={() => signIn("google")}
                        className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700"
                    >
                        Sign in with Google
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <nav className="bg-white shadow-sm border-b">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex items-center">
                            <h1 className="text-xl font-bold text-gray-900">
                                TravelPlan
                            </h1>
                        </div>

                        <div className="flex items-center space-x-4">
                            <span className="text-sm text-gray-700">
                                Welcome, {session.user?.name}
                            </span>
                            <button
                                onClick={() => signOut()}
                                className="px-4 py-2 border border-gray-300 rounded-md text-sm hover:bg-gray-50"
                            >
                                Sign Out
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
                <div className="mb-8">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                        Dashboard
                    </h2>
                    <p className="text-gray-600">
                        Manage your trips and travel plans
                    </p>
                </div>

                <div className="bg-white rounded-lg shadow-sm border p-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">
                        Welcome to TravelPlan!
                    </h3>
                    <p className="text-gray-600">
                        Your travel management application is now using
                        NextAuth.js for authentication.
                    </p>
                </div>
            </main>
        </div>
    );
}
