"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function Dashboard() {
    const { data: session, status } = useSession();
    const router = useRouter();

    if (status === "loading") {
        return <div>Loading...</div>;
    }

    if (!session) {
        router.push("/auth/signin");
        return <div>Redirecting...</div>;
    }

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4">
            <div className="max-w-md mx-auto bg-white rounded-lg shadow-md p-6">
                <h1 className="text-2xl font-bold text-gray-900 mb-4">
                    Welcome to your Dashboard!
                </h1>

                <div className="space-y-4">
                    <div>
                        <strong>Name:</strong>{" "}
                        {session.user?.name || "Not provided"}
                    </div>
                    <div>
                        <strong>Email:</strong> {session.user?.email}
                    </div>
                    <div>
                        <strong>User ID:</strong> {session.user?.id}
                    </div>

                    {/* Demo Account Badge */}
                    {session.user?.email === "demo@example.com" && (
                        <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
                            <div className="flex items-center">
                                <span className="text-yellow-800 text-sm font-medium">
                                    👤 Demo Account Active
                                </span>
                            </div>
                            <p className="text-yellow-700 text-xs mt-1">
                                You&apos;re using the demo account to test the
                                authentication system.
                            </p>
                        </div>
                    )}
                </div>

                <div className="mt-6">
                    <button
                        onClick={() => signOut()}
                        className="w-full bg-red-600 text-white py-2 px-4 rounded hover:bg-red-700"
                    >
                        Sign Out
                    </button>
                </div>

                <div className="mt-4 text-center">
                    <p className="text-sm text-gray-600">
                        🎉 Email/Password authentication is working!
                    </p>
                </div>
            </div>
        </div>
    );
}
