# Overview

This is a real-time multiplayer Arabic word game built with React and Node.js. Players compete to type words quickly in different game modes including normal, reverse, and incomplete word challenges. The application features WebSocket-based real-time communication, chat functionality, team support, and player statistics tracking.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for lightweight client-side routing
- **Styling**: Tailwind CSS with custom Arabic/RTL support
- **UI Components**: Radix UI primitives with shadcn/ui design system
- **State Management**: React hooks with custom WebSocket hook for real-time data
- **Build Tool**: Vite with custom configuration for development and production

## Backend Architecture
- **Server**: Express.js with TypeScript
- **Real-time Communication**: WebSocket server using `ws` library
- **Data Storage**: In-memory storage implementation with interface for future database integration
- **Session Management**: WebSocket-based player sessions with automatic reconnection
- **Game Logic**: Server-side word generation, scoring, and game state management

## Data Storage Solutions
- **Current Implementation**: In-memory storage using Maps and arrays
- **Database Ready**: Drizzle ORM configured for PostgreSQL with Neon database support
- **Schema Design**: Structured for players, game state, chat messages, teams, and statistics
- **Migration Support**: Drizzle Kit configured for database schema management

## Authentication and Authorization
- **Player Identification**: UUID-based player IDs generated on connection
- **Session Management**: WebSocket connection-based sessions
- **No Traditional Auth**: Simple name-based player identification without passwords
- **Future Ready**: Schema includes user management for potential authentication integration

## External Dependencies
- **Database**: Neon PostgreSQL (configured but not currently used)
- **Real-time**: Native WebSocket implementation
- **Fonts**: Google Fonts (Tajawal) for Arabic typography
- **Icons**: Font Awesome for UI icons
- **Development**: Replit integration with runtime error overlay and cartographer
- **Build Tools**: ESBuild for server bundling, Vite for client bundling

## Key Design Patterns
- **Real-time First**: All game interactions use WebSocket messaging
- **Component Composition**: Modular React components with clear separation of concerns
- **Hook-based Logic**: Custom hooks for WebSocket, local storage, and mobile detection
- **RTL Support**: Built-in right-to-left language support for Arabic
- **Responsive Design**: Mobile-first approach with Tailwind responsive utilities
- **Type Safety**: Full TypeScript coverage with shared types between client and server

## Game Features
- **Multiple Game Modes**: Normal typing, reverse word, and incomplete word challenges
- **Real-time Multiplayer**: Live player list, scoring, and game state synchronization
- **Chat System**: Real-time messaging with special name highlighting and animations
- **Team Support**: Create and join teams for collaborative gameplay
- **Statistics Tracking**: Personal stats including wins, best times, and success rates
- **Special Effects**: Neon-themed UI with Arabic-optimized design and animations