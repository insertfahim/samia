import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";
import { prisma } from "./prisma";

// Simple file-based user storage for testing
const USERS_FILE = path.join(process.cwd(), "users.json");

function readUsers() {
    try {
        const data = fs.readFileSync(USERS_FILE, "utf-8");
        return JSON.parse(data);
    } catch {
        return [];
    }
}

// Initialize demo account if it doesn't exist
function initializeDemoAccount() {
    const users = readUsers();
    const demoEmail = "demo@example.com";

    // Check if demo account already exists
    const existingDemo = users.find((u: any) => u.email === demoEmail);

    if (!existingDemo) {
        // Create demo account with hashed password
        const demoPassword = bcrypt.hashSync("demo123", 12);
        const demoUser = {
            id: "demo-user-001",
            name: "Demo User",
            email: demoEmail,
            password: demoPassword,
            createdAt: new Date().toISOString(),
            isDemo: true,
        };

        users.push(demoUser);
        fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
        console.log("Demo account created: demo@example.com / demo123");
    }
}

// Sync user to database
async function syncUserToDatabase(user: any) {
    try {
        await prisma.user.upsert({
            where: { email: user.email },
            update: {
                name: user.name,
            },
            create: {
                id: user.id,
                email: user.email,
                name: user.name,
                bio: user.isDemo
                    ? "I love exploring new destinations and sharing travel experiences!"
                    : null,
                createdAt: user.createdAt
                    ? new Date(user.createdAt)
                    : new Date(),
            },
        });

        // Create default profile if it doesn't exist
        await prisma.profile.upsert({
            where: { userId: user.id },
            update: {},
            create: {
                userId: user.id,
                travelInterests: user.isDemo
                    ? JSON.stringify(["Adventure", "Cultural", "Food"])
                    : null,
                travelStyle: user.isDemo ? "Backpacker" : null,
                languages: user.isDemo ? JSON.stringify(["English"]) : null,
                profileVisibility: "public",
            },
        });

        console.log(`Synced user to database: ${user.email}`);
    } catch (error) {
        console.error(`Failed to sync user to database: ${user.email}`, error);
    }
}

declare module "next-auth" {
    interface Session {
        user: {
            id: string;
            name?: string | null;
            email?: string | null;
            image?: string | null;
        };
    }
}

export const authOptions: NextAuthOptions = {
    providers: [
        CredentialsProvider({
            name: "credentials",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" },
            },
            async authorize(credentials) {
                if (!credentials?.email || !credentials?.password) {
                    return null;
                }

                // Initialize demo account on first auth attempt
                initializeDemoAccount();

                const users = readUsers();
                const user = users.find(
                    (u: any) => u.email === credentials.email
                );

                if (!user || !user.password) {
                    return null;
                }

                const isPasswordValid = await bcrypt.compare(
                    credentials.password,
                    user.password
                );

                if (!isPasswordValid) {
                    return null;
                }

                // Sync user to database on successful login
                await syncUserToDatabase(user);

                return {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    image: user.image || null,
                };
            },
        }),
    ],
    session: {
        strategy: "jwt",
    },
    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token.id = user.id;
            }
            return token;
        },
        async session({ session, token }) {
            if (token && session.user) {
                session.user.id = token.id as string;
            }
            return session;
        },
    },
    pages: {
        signIn: "/auth/signin",
    },
};
