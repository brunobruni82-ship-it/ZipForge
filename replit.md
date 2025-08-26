# Overview

This is a 3D wingsuit flying simulator built with React Three Fiber and Express.js. The application combines a modern web frontend with realistic physics simulation to create an immersive wingsuit flight experience. Players can select different wingsuit types, navigate through a mountainous 3D environment, and attempt precision landings while dealing with realistic wind conditions and flight physics.

The system uses a full-stack architecture with a React frontend for the game interface, Three.js for 3D rendering, and an Express backend with PostgreSQL for data persistence. The game features multiple wingsuit configurations, realistic terrain generation, weather simulation, and comprehensive flight instrumentation.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

**React + Three.js Game Engine**: The client uses React Three Fiber as the primary 3D rendering framework, providing declarative Three.js components within React. The game logic is structured around components like `WingsuitGame`, `WingsuitPlayer`, `Environment`, and `Terrain` that handle different aspects of the 3D simulation.

**State Management**: Zustand is used for global state management with multiple specialized stores:
- `useWingsuitGame`: Main game state including player position, velocity, game phase, and scoring
- `useGame`: Core game flow control (ready, playing, ended phases)  
- `useAudio`: Sound management and mute controls

**Physics Simulation**: Custom wingsuit physics engine (`wingsuitPhysics.ts`) that calculates realistic forces including gravity, drag, lift, and wind effects. The physics system accounts for different wingsuit characteristics like stability, speed, and maneuverability.

**UI Framework**: Tailwind CSS with Radix UI components provide the interface elements. The game features multiple UI overlays including flight instruments, game menus, and wingsuit selection screens.

## Backend Architecture

**Express.js Server**: Minimal REST API structure with route registration system. The server is designed to handle CRUD operations through a storage interface abstraction.

**Storage Abstraction**: Implements an interface-based storage pattern with `IStorage` interface and `MemStorage` implementation for user data. This allows easy swapping between in-memory and database storage.

**Development Setup**: Vite integration for hot module replacement during development, with separate build processes for production deployment.

## Data Storage

**PostgreSQL with Drizzle ORM**: Database schema defined in TypeScript using Drizzle ORM with user table structure. The configuration supports connection to external PostgreSQL databases via `DATABASE_URL`.

**Schema Management**: Type-safe database operations with Zod validation schemas for data integrity. User schema includes id, username, and password fields with proper constraints.

## 3D Rendering and Physics

**Three.js Scene Management**: Complex 3D environment with procedurally generated terrain, cloud systems, dynamic weather, and realistic lighting. The scene includes fog effects, shadows, and post-processing.

**Camera System**: Third-person follow camera with smooth interpolation that tracks the player during flight. Camera positioning accounts for player velocity and orientation.

**Asset Management**: Support for 3D models (GLTF/GLB), audio files, and shader files (GLSL). Vite configuration includes custom asset handling for large game assets.

## Game Systems

**Multiple Wingsuit Types**: Three distinct wingsuit configurations (Beginner, Performance, Expert) with different flight characteristics affecting stability, speed, and control responsiveness.

**Environmental Simulation**: Dynamic wind conditions with speed, direction, and turbulence that affect flight physics. Weather systems influence gameplay difficulty and realism.

**Scoring System**: Landing accuracy calculation based on distance from target, flight time bonuses, and difficulty multipliers. Best score tracking with persistent storage.

# External Dependencies

**3D Graphics**: React Three Fiber ecosystem (`@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`) for declarative 3D rendering and advanced visual effects.

**Database**: Neon serverless PostgreSQL (`@neondatabase/serverless`) for cloud database hosting with Drizzle Kit for schema management and migrations.

**UI Components**: Comprehensive Radix UI component library for accessible, unstyled UI primitives that work seamlessly with Tailwind CSS styling.

**State Management**: Zustand for lightweight, TypeScript-first state management with subscription-based reactivity and middleware support.

**Development Tools**: Vite for fast development builds, ESBuild for production bundling, and TSX for TypeScript execution during development.

**Styling**: Tailwind CSS for utility-first styling with PostCSS for processing and Autoprefixer for cross-browser compatibility.

**Audio**: HTML5 Audio API integration through custom hooks for background music and sound effects with mute controls.