# Village Connect

A comprehensive rural connectivity platform built with React, TypeScript, and Node.js.

## Features

- **User Management**: Phone-based authentication with KYC verification
- **Mandi Trading**: Real-time crop trading with auction support
- **Service Providers**: Transport, labor, and medical services
- **Emergency Services**: Quick emergency response system
- **Chat & Communication**: Real-time messaging between users
- **Educational Content**: Farming and health education resources
- **Wallet System**: Secure transactions and balance management
- **Weather Integration**: Local weather forecasts for farming
- **Multi-language Support**: Hindi and English interfaces

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS
- **Backend**: Node.js, Express, MongoDB
- **AI Integration**: Google Gemini API
- **Mobile**: Capacitor for Android deployment

## Prerequisites

- Node.js (v16+)
- MongoDB Community Server
- Git

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd village-connect
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Copy `.env.local` and update:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   MONGODB_URI=mongodb://127.0.0.1:27017/village_connect
   PORT=5000
   ```

4. **Start MongoDB**
   ```bash
   # On Windows, start MongoDB service
   net start MongoDB
   ```

5. **Start the backend server**
   ```bash
   npm run server
   ```

6. **Start the frontend (in a new terminal)**
   ```bash
   npm run dev
   ```

## API Endpoints

### Core Features
- `GET /api/ping` - Health check
- `POST /api/auth/login` - User authentication
- `PATCH /api/user/:phone` - Update user profile

### Mandi Trading
- `GET /api/mandi` - Get all listings
- `POST /api/mandi/listing` - Create new listing

### Service Providers
- `GET /api/providers` - Get all providers
- `POST /api/providers` - Register new provider
- `GET /api/providers/:phone` - Get provider by phone

### Bookings
- `POST /api/bookings` - Create booking
- `GET /api/bookings/user/:phone` - Get user bookings
- `GET /api/bookings/provider/:phone` - Get provider bookings
- `PATCH /api/bookings/:id/status` - Update booking status

### Wallet
- `POST /api/wallet/:phone/transaction` - Process transaction

### Chat System
- `POST /api/chat/messages` - Send message
- `GET /api/chat/messages/:threadId` - Get thread messages

### Notifications
- `POST /api/notifications` - Create notification
- `GET /api/notifications/:userId` - Get user notifications
- `PATCH /api/notifications/:id/read` - Mark as read

### Emergency Services
- `POST /api/emergency` - Trigger emergency
- `GET /api/emergency/:id` - Get emergency details
- `PATCH /api/emergency/:id` - Update emergency status
- `GET /api/emergency/active` - Get active emergencies

### KYC Verification
- `POST /api/kyc` - Submit KYC documents
- `GET /api/kyc/:userId` - Get KYC status
- `PATCH /api/kyc/:id` - Update KYC status

### Educational Content
- `GET /api/education` - Get all content
- `POST /api/education` - Add new content
- `GET /api/education/:id` - Get specific content

## Database Schema

The application uses MongoDB with the following collections:
- `users` - User profiles and authentication
- `mandis` - Crop trading listings
- `transactions` - Wallet transactions
- `bookings` - Service bookings
- `providers` - Service providers
- `chats` - Chat messages
- `notifications` - User notifications
- `emergencies` - Emergency requests
- `kycs` - KYC verification documents
- `educations` - Educational content

## Development

### Available Scripts
- `npm run dev` - Start development server
- `npm run server` - Start backend server
- `npm run build` - Build for production
- `npm run mobile:init` - Initialize Capacitor
- `npm run mobile:add` - Add Android platform
- `npm run mobile:sync` - Sync with mobile platforms

### Project Structure
```
village-connect/
├── components/          # Reusable UI components
├── screens/            # Page components
├── backend.ts          # Frontend API client
├── server.cjs          # Backend server
├── store.ts           # Zustand state management
├── types.ts           # TypeScript definitions
└── constants.tsx      # App constants
```

## Deployment

### Backend Deployment
The backend can be deployed to any Node.js hosting service like Heroku, Railway, or Vercel.

### Frontend Deployment
Build the app for production:
```bash
npm run build
```

Deploy the `dist/` folder to any static hosting service.

### Mobile Deployment
```bash
npm run mobile:sync
npm run mobile:open
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.
