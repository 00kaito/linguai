# AI English Learning Platform

## Overview

This is an AI-powered English learning application specifically designed for Polish speakers. The platform allows users to input Polish text and automatically generates comprehensive English lessons with multiple learning components including translations, professional writing exercises, dialogues, and vocabulary building. The application uses OpenAI's GPT models to create personalized learning content and provide AI-powered feedback on exercises.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: Shadcn/UI components built on Radix UI primitives for accessibility
- **Styling**: Tailwind CSS with custom design tokens and theming support
- **State Management**: React Query (TanStack Query) for server state and caching
- **Routing**: Wouter for lightweight client-side routing
- **Forms**: React Hook Form with Zod validation schemas

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ESModules
- **API Design**: RESTful endpoints with JSON responses
- **Error Handling**: Centralized error middleware with proper HTTP status codes
- **Request Processing**: JSON and URL-encoded body parsing with request logging

### Database Layer
- **ORM**: Drizzle ORM for type-safe database operations
- **Database**: PostgreSQL with Neon serverless infrastructure
- **Connection**: Connection pooling with WebSocket support for serverless environments
- **Schema**: Structured tables for lessons and exercises with JSON fields for complex data
- **Migrations**: Drizzle Kit for database schema management

### AI Integration
- **Provider**: OpenAI API for content generation and exercise evaluation
- **Model**: GPT-5 (latest model as of August 2025)
- **Content Generation**: Automated lesson creation from Polish text input
- **Exercise Types**: Translation, professional writing, synonym matching, and essay exercises
- **Feedback System**: AI-powered scoring and feedback for user submissions

### Authentication & Session Management
- **Session Storage**: PostgreSQL-based session storage using connect-pg-simple
- **Session Security**: Secure session configuration with proper cookie settings

### Development Tooling
- **Build System**: Vite for fast development and optimized production builds
- **Code Quality**: TypeScript strict mode with comprehensive type checking
- **Development Experience**: Hot module replacement and error overlays
- **Path Resolution**: Absolute imports with custom path aliases

## External Dependencies

### Core Infrastructure
- **Database**: Neon PostgreSQL serverless database
- **AI Services**: OpenAI API for GPT-5 model access
- **Session Store**: PostgreSQL-based session persistence

### UI and Styling Libraries
- **Component Library**: Radix UI primitives for accessible components
- **Icons**: Lucide React for consistent iconography
- **Styling**: Tailwind CSS with PostCSS processing
- **Fonts**: Google Fonts integration (Inter, Architects Daughter, DM Sans, Fira Code, Geist Mono)

### Development and Build Tools
- **Bundler**: Vite with React plugin
- **TypeScript**: Full TypeScript support with strict configuration
- **Code Formatting**: ESBuild for production bundling
- **Development Plugins**: Replit-specific plugins for enhanced development experience

### Data Validation and Forms
- **Schema Validation**: Zod for runtime type checking and validation
- **Form Handling**: React Hook Form for performant form management
- **ORM Integration**: Drizzle-Zod for automatic schema validation generation

### Utility Libraries
- **Styling Utilities**: clsx and class-variance-authority for conditional styling
- **Date Handling**: date-fns for date manipulation
- **Carousel**: Embla Carousel for interactive content presentation
- **Command Palette**: cmdk for search and command interfaces