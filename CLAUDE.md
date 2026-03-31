# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**PicklePlay.ru** — first Russian-language web platform for pickleball in Russia. Core MVP: court map, open games feed, "I want to play" form. No Russian-market competitors.

## Tech Stack

- **Next.js 14** App Router + React Server Components
- **Supabase** — PostgreSQL, Auth, Storage
- **Tailwind CSS** + shadcn/ui
- **Framer Motion** — animations
- **Yandex Maps API** (primary) + Leaflet (fallback)
- **TypeScript** + Zod
- **Auth MVP**: name + Telegram username (passwordless)

## Commands

```bash
npm run dev          # Start dev server
npm run build        # Production build
npm run lint         # Lint check
npm run db:push      # Push DB schema (Prisma, if used)
```

## Project Structure

```
/app
  /(main)        # Main pages
  /courts        # Court listings
  /games         # Open games feed
  /map           # Interactive map
  /profile       # User profile
/components      # Shared UI components
/features        # Feature modules: courts, games, map, auth
/lib             # Utilities, helpers
/supabase        # Supabase client, types, queries
/types           # Global TypeScript types
```

## Architecture Principles

- **App Router + Server Components** wherever possible — fetch data server-side, minimize client bundles
- **Feature-based structure** in `/features` — each feature owns its own components, hooks, and actions
- **Zod validation** on all forms and external data
- **Supabase** is the single source of truth — use Row Level Security for data access control

## Design Rules

- Dark theme by default
- Primary accent color: `#84cc16` (pickleball ball color)
- Design tone: energetic, modern — Strava × Linear aesthetic
- Code comments in Russian
