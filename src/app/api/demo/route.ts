import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";

const USERS_FILE = path.join(process.cwd(), "users.json");

function readUsers() {
    try {
        const data = fs.readFileSync(USERS_FILE, "utf-8");
        return JSON.parse(data);
    } catch {
        return [];
    }
}

export async function POST() {
    try {
        const users = readUsers();
        const demoEmail = "demo@example.com";

        // Check if demo account already exists
        const existingDemo = users.find((u: any) => u.email === demoEmail);

        if (existingDemo) {
            return NextResponse.json(
                { message: "Demo account already exists", email: demoEmail },
                { status: 200 }
            );
        }

        // Create demo account
        const hashedPassword = await bcrypt.hash("demo123", 12);
        const demoUser = {
            id: "demo-user-001",
            name: "Demo User",
            email: demoEmail,
            password: hashedPassword,
            createdAt: new Date().toISOString(),
            isDemo: true,
        };

        users.push(demoUser);
        fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));

        return NextResponse.json(
            {
                message: "Demo account created successfully",
                credentials: {
                    email: "demo@example.com",
                    password: "demo123",
                },
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("Error creating demo account:", error);
        return NextResponse.json(
            { error: "Failed to create demo account" },
            { status: 500 }
        );
    }
}
