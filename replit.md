# Replit.md

## Overview

PingPong Arena is a retro-styled ping-pong booking and tournament management system built as a full-stack TypeScript application. The application enables users to book tables, challenge other players, track match results, and maintain leaderboards. It features a modern React frontend with a retro gaming aesthetic, an Express.js backend with PostgreSQL database integration, and real-time updates via WebSockets.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript, using Vite as the build tool
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack Query for server state management
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom retro gaming color palette and CSS variables
- **Design System**: Custom retro/neon aesthetic with 3D effects, hover animations, and gaming-inspired typography (Orbitron, Inter fonts)

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Real-time Communication**: WebSocket server for live updates (matches, leaderboard changes)
- **API Design**: RESTful endpoints with comprehensive error handling
- **Session Management**: Express sessions with PostgreSQL session store

### Authentication & Authorization
- **Provider**: Replit Auth integration using OpenID Connect
- **Session Storage**: PostgreSQL-backed session store with 7-day TTL
- **Middleware**: Custom authentication middleware for protected routes
- **User Management**: Automatic user creation/update on authentication

### Database Schema
- **Core Entities**: Users, Bookings, Matches, Challenges, Coworker Requests, Event Blocks
- **Game Types**: Singles and doubles support
- **Match System**: Approval-based match results with dispute handling
- **Booking System**: Time-slot based table reservations with conflict detection
- **Challenge System**: Player-to-player challenge requests with acceptance/decline workflow

### Real-time Features
- **WebSocket Integration**: Live updates for match approvals, leaderboard changes, and booking updates
- **Event Broadcasting**: Server-side event broadcasting to all connected clients
- **Connection Management**: Automatic cleanup of disconnected WebSocket clients

## External Dependencies

### Core Framework Dependencies
- **@neondatabase/serverless**: Neon PostgreSQL serverless database client
- **drizzle-orm**: Type-safe SQL query builder and ORM
- **@tanstack/react-query**: Server state management and caching
- **wouter**: Lightweight client-side routing

### UI & Styling
- **@radix-ui/***: Comprehensive set of accessible UI primitives
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Component variant management
- **lucide-react**: Modern icon library

### Authentication & Session
- **openid-client**: OpenID Connect client for Replit Auth
- **passport**: Authentication middleware
- **express-session**: Session management
- **connect-pg-simple**: PostgreSQL session store

### Development Tools
- **vite**: Fast build tool with HMR support
- **tsx**: TypeScript execution engine for development
- **esbuild**: Fast JavaScript bundler for production builds

### Utility Libraries
- **date-fns**: Date manipulation and formatting
- **qrcode**: QR code generation for table booking
- **ws**: WebSocket implementation
- **zod**: Runtime type validation via drizzle-zod

The application is designed for deployment on Replit with automatic database provisioning and includes development-specific tooling for the Replit environment.