# Travel Planning Application

A comprehensive travel management system built with Next.js, TypeScript, Prisma, and Neon PostgreSQL.

## Project Features

-   User Profile Creation with avatars and travel interests
-   Trip planning and management with destinations, dates, notes
-   Budget tracking and expense management
-   Packing checklists with toggleable status
-   Hotel and transport booking information
-   Trip and tripmate suggestions based on interests
-   Media upload via Cloudinary
-   Trip sharing with public links
-   Activity logging for all changes

## Tech Stack

-   Next.js 14 with App Router
-   TypeScript for type safety
-   Tailwind CSS for styling
-   Prisma ORM for database management
-   Neon PostgreSQL database
-   NextAuth.js for authentication
-   Cloudinary for media uploads
-   Zod for schema validation

## Database Configuration

PostgreSQL database hosted on Neon with connection string:
`postgresql://neondb_owner:npg_e1Gh0ZqKiXlt@ep-divine-snow-a16aepac-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require`

## Development Setup

1. Install dependencies: `npm install`
2. Setup environment variables
3. Initialize database: `npx prisma db push`
4. Start development server: `npm run dev`
