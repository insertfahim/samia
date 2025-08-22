# TravelPlan - Complete Travel Management System

A comprehensive travel planning and management application built with Next.js, TypeScript, Prisma, and Neon PostgreSQL.

## Features

### Core Features

-   **User Authentication** - Secure login with Google OAuth and credentials
-   **Trip Management** - Create, edit, and organize travel itineraries
-   **Budget Tracking** - Monitor expenses and manage travel budgets
-   **Packing Lists** - Create customizable packing checklists
-   **Hotel & Transport Booking** - Store and manage booking information
-   **Trip Sharing** - Share trip details with public links
-   **Activity Logging** - Track all changes and updates

### Advanced Features

-   **Trip Suggestions** - AI-powered destination recommendations
-   **Tripmate Matching** - Find travel companions with similar interests
-   **Popular Destinations** - Discover trending travel spots
-   **Travel Tips** - Location-specific guidance and advice
-   **Media Upload** - Photos and documents via Cloudinary integration

## Tech Stack

-   **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
-   **Authentication**: NextAuth.js with Google OAuth
-   **Database**: Neon PostgreSQL with Prisma ORM
-   **UI Components**: Radix UI primitives
-   **File Upload**: Cloudinary integration
-   **Icons**: Lucide React

## Getting Started

### Prerequisites

-   Node.js 18+
-   Neon PostgreSQL database
-   Google OAuth credentials (optional)
-   Cloudinary account (optional)

### Installation

1. **Clone the repository**

    ```bash
    git clone <your-repo-url>
    cd travelplan
    ```

2. **Install dependencies**

    ```bash
    npm install
    ```

3. **Environment Setup**
   Update `.env` with your credentials:

    ```env
    DATABASE_URL="your-neon-database-url"
    NEXTAUTH_URL="http://localhost:3000"
    NEXTAUTH_SECRET="your-secret-key"
    GOOGLE_CLIENT_ID="your-google-client-id"
    GOOGLE_CLIENT_SECRET="your-google-client-secret"
    ```

4. **Database Setup**

    ```bash
    npx prisma generate
    npx prisma db push
    ```

5. **Start Development Server**

    ```bash
    npm run dev
    ```

6. **Open Application**
   Visit `http://localhost:3000`

## Project Structure

```
src/
├── app/                 # Next.js App Router pages
│   ├── api/            # API routes
│   ├── auth/           # Authentication pages
│   └── dashboard/      # Dashboard pages
├── components/         # React components
│   ├── ui/            # Reusable UI components
│   └── forms/         # Form components
├── lib/               # Utility libraries
│   ├── auth.ts        # NextAuth configuration
│   ├── prisma.ts      # Database connection
│   └── utils.ts       # Helper functions
└── types/             # TypeScript type definitions

prisma/
└── schema.prisma      # Database schema
```

## Database Schema

### Core Models

-   **User** - User accounts and authentication
-   **Profile** - Extended user profiles with travel preferences
-   **Trip** - Travel itineraries and trip information
-   **Expense** - Budget tracking and expense management
-   **PackingItem** - Packing list management
-   **HotelBooking** - Hotel reservation details
-   **TransportBooking** - Flight, train, car rental bookings

### Social Features

-   **TripmateSuggestion** - User matching for travel companions
-   **TripSuggestion** - Destination recommendations
-   **PopularDestination** - Trending travel locations
-   **TravelTip** - Location-specific advice

### System Features

-   **Media** - File upload management
-   **ActivityLog** - Audit trail for all changes

## API Endpoints

### Trips

-   `GET /api/trips` - List user trips
-   `POST /api/trips` - Create new trip
-   `GET /api/trips/[id]` - Get trip details
-   `PUT /api/trips/[id]` - Update trip
-   `DELETE /api/trips/[id]` - Delete trip

### Expenses

-   `GET /api/trips/[id]/expenses` - List trip expenses
-   `POST /api/trips/[id]/expenses` - Add expense

### Bookings

-   `GET /api/trips/[id]/bookings` - List bookings
-   `POST /api/trips/[id]/bookings` - Create booking

## Configuration

### Google OAuth Setup

1. Go to [Google Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URI: `http://localhost:3000/api/auth/callback/google`

### Cloudinary Setup (Optional)

1. Sign up at [Cloudinary](https://cloudinary.com/)
2. Get your cloud name, API key, and API secret
3. Update environment variables

## Development

### Database Changes

```bash
# After modifying schema.prisma
npx prisma generate
npx prisma db push

# View database
npx prisma studio
```

### Testing

```bash
npm run test
npm run test:watch
```

### Building

```bash
npm run build
npm start
```

## Deployment

The application can be deployed to:

-   **Vercel** (recommended for Next.js)
-   **Netlify**
-   **Railway**
-   **Docker containers**

Ensure all environment variables are properly set in your deployment platform.

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

For questions or issues, please open an issue on GitHub or contact the maintainers.
