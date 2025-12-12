# Settlement Age

## Overview
Settlement Age is a survival/building MMO game built with React, Three.js for 3D rendering, and Express for the backend. The application features a landing page in Russian language and includes a 3D game interface with realistic graphics.

## Recent Changes
- **December 2024**: Major graphics overhaul
  - Added post-processing effects (SSAO, Bloom, Vignette, ACES tone mapping)
  - Implemented realistic tree models with layered foliage geometry
  - Created detailed rock/iron ore models with PBR materials
  - Added atmospheric fog and dynamic sky
  - Improved wolf enemy model with detailed geometry
  - Added directional lighting with soft shadows
  - Integrated ambient particles (sparkles)

## Project Architecture
- **Frontend**: React with Vite, using Three.js (@react-three/fiber, @react-three/drei, @react-three/postprocessing)
- **Backend**: Express.js server
- **Styling**: Tailwind CSS with shadcn/ui components
- **State Management**: Zustand
- **Routing**: Wouter

## Directory Structure
```
client/           # Frontend React application
  src/
    components/   # UI components (shadcn/ui)
    pages/        # Page components (home, game, not-found)
    lib/          # Utilities, store, translations
    hooks/        # Custom React hooks
server/           # Express backend
  index.ts        # Server entry point
  routes.ts       # API routes
  storage.ts      # Data storage (in-memory)
  vite.ts         # Vite dev server integration
shared/           # Shared code between client/server
  schema.ts       # Database schema definitions
attached_assets/  # Game assets
  generated_images/  # Textures and images
```

## Graphics Features
- **Lighting**: Directional sun with 2048x2048 shadow maps, hemisphere fill light, ACES Filmic tone mapping
- **Post-Processing**: SSAO, Bloom, Vignette via @react-three/postprocessing
- **Models**: Procedural trees (cone foliage + cylinder trunk), icosahedron rocks, detailed wolf
- **Materials**: PBR with roughness/metalness properties, emissive effects for iron ore
- **Atmosphere**: Exponential fog, dynamic sky with day/night cycle, particle effects

## Development
- Run `npm run dev` to start the development server
- The server serves both the API and frontend on port 5000

## Production Build
- Run `npm run build` to create a production build
- Run `npm run start` to run the production server

## Key Technologies
- React 19
- Vite 7
- Express 4
- Three.js with React Three Fiber
- @react-three/postprocessing
- Tailwind CSS 4
- TypeScript
- Drizzle ORM (configured but using in-memory storage currently)

## User Preferences
- Language: Russian (UI and documentation)
- Focus on realistic graphics and immersive gameplay
