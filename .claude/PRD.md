# Spotmate - Product Requirements Document (PRD)

**Version:** 1.0
**Last Updated:** January 2025
**Status:** Active Development

---

## Executive Summary

### What is Spotmate?

Spotmate is a mobile application that connects sports enthusiasts with activity partners in their city. Users can post what sport they want to play, when, and where - then get matched with nearby players who share their interests and skill level.

### One-Line Pitch

"Tinder for Sports Partners" - Find people to play tennis, cricket, badminton, or any sport with, right in your neighborhood.

### Current Status

**Phase: Pre-Launch (Waitlist Mode)**

The app operates in "coming soon" mode:
- Users sign up and complete profiles
- Each city has player count target (50 players)
- When target reached, city "goes live"
- Creates anticipation and ensures critical mass

---

## Problem Statement

Sports enthusiasts in Pakistan face a common frustration: they want to play but can't find partners because:

1. **Scheduling conflicts** - Friends have different free times
2. **Skill mismatch** - Want to play with similar skill level
3. **Location barriers** - Partners live too far
4. **Social barriers** - Hard to approach strangers
5. **Group dependency** - Some sports need multiple players

---

## Target Users

### Primary Persona: Urban Professional

- **Age:** 18-35 years
- **Location:** Major Pakistani cities (Lahore, Karachi, Islamabad)
- **Characteristics:** Tech-savvy, values fitness, busy schedule

### User Skill Levels

| Level | Description |
|-------|-------------|
| Beginner | Learning the sport |
| Intermediate | Knows rules, plays regularly |
| Advanced | Competitive, high level |

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React Native 0.81 + Expo 54 |
| Navigation | Expo Router (file-based) |
| Language | TypeScript |
| Backend | Supabase (PostgreSQL) |
| Auth | Supabase Auth |
| Storage | Supabase Storage |
| Real-time | Supabase Realtime |

## Brand Colors

- **Primary:** `#B4FF00` (Neon green) - Used for buttons, accents, active states
- **Background:** `#0a0a0a` (Near black) - Dark theme background
- **Surface:** `#1a1a1a` - Cards, inputs

---

## App Structure

```
app/
├── (auth)/               # Unauthenticated screens
│   ├── signin.tsx
│   ├── signup.tsx
│   └── onboarding.tsx
├── (tabs)/               # Main app with bottom tabs
│   ├── index.tsx         # Home feed
│   ├── post.tsx          # Create request
│   ├── chats.tsx         # Chat list
│   └── profile.tsx       # User profile
├── chat/
│   └── [id].tsx          # Individual chat
└── _layout.tsx           # Root with auth guard

contexts/
└── AuthContext.tsx       # Auth state management

lib/
└── supabase.ts           # Supabase client

types/
└── database.ts           # TypeScript types

constants/
└── Colors.ts             # Design system
```

---

## Database Tables

- **profiles** - User info (name, city, area, age, gender, photo_url)
- **user_activities** - User's sports and skill levels
- **activity_requests** - Posted activity requests
- **request_responses** - "I'm In!" responses
- **conversations** - Chat conversations
- **messages** - Chat messages
- **notifications** - In-app notifications
- **skipped_requests** - Requests user has skipped

---

## Core Features

### Pre-Launch
1. Welcome slides explaining the app
2. Sign up/sign in with email
3. Profile onboarding (name, city, sports)
4. City waitlist with progress tracking

### Post-Launch
1. Activity request feed (same city)
2. Post activity requests
3. "I'm In!" responses
4. Real-time chat
5. Profile management

---

## Supported Sports

Tennis 🎾, Badminton 🏸, Cricket 🏏, Football ⚽, Gym 🏋️, Running 🏃, Swimming 🏊, Snooker 🎱, Table Tennis 🏓, Cycling 🚴

## Supported Cities

Lahore, Karachi, Islamabad, Rawalpindi, Faisalabad, Multan, Peshawar, Quetta

---

## Developer Context

- **Developer:** Cooky, 18 years old
- **Experience:** Expert in AI systems, new to app development
- **Preference:** Clear explanations, beginner-friendly guidance
