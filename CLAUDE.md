# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Spotmate is a React Native/Expo mobile app that helps users find activity partners in their city. Users can post activity requests (sports, fitness, recreation), browse requests from people in the same city, respond with "I'm In!", and chat to coordinate.

## Tech Stack

- **Frontend:** React Native 0.81, Expo 54, Expo Router (file-based routing), TypeScript
- **Backend:** Supabase (PostgreSQL + Auth + Storage + Real-time)
- **State:** React Context API (AuthContext)

## Commands

```bash
npm start          # Start Expo dev server
npm run android    # Run on Android emulator/device
npm run ios        # Run on iOS simulator
npm run web        # Run in browser
```

## Architecture

### Routing (Expo Router - file-based)

```
app/
├── (auth)/           # Unauthenticated routes
│   ├── signin.tsx
│   ├── signup.tsx
│   └── onboarding.tsx
├── (tabs)/           # Main app (tab navigation)
│   ├── index.tsx     # Home feed
│   ├── post.tsx      # Post activity request
│   ├── chats.tsx     # Conversations list
│   └── profile.tsx   # User profile
├── chat/[id].tsx     # Individual chat screen
├── edit-profile.tsx
├── notifications.tsx
└── _layout.tsx       # Root layout with auth guard
```

### Auth Flow

Root `_layout.tsx` checks:
1. No session → redirect to `/(auth)/signin`
2. Session but no profile → redirect to `/(auth)/onboarding`
3. Session + profile → redirect to `/(tabs)`

### Key Files

- `contexts/AuthContext.tsx` - Auth state, session management, profile data
- `lib/supabase.ts` - Supabase client initialization
- `types/database.ts` - TypeScript types and constants (ACTIVITIES, CITIES, etc.)
- `constants/Colors.ts` - Design system (theme, spacing, radius, fontSize)

### Database Tables

- **profiles** - User info (name, city, area, age, gender, photo_url)
- **activity_requests** - Activity posts with status, expiration
- **request_responses** - "I'm In" responses
- **conversations** - Chat conversations between matched users
- **messages** - Chat messages
- **notifications** - In-app notifications
- **skipped_requests** - Requests user has skipped (hidden from feed)

### Real-time Features

- Supabase Real-time subscriptions for messages and notifications
- Polling fallback (every 10-15 seconds) for reliability
- Optimistic UI updates for chat messages

### Design System (`constants/Colors.ts`)

```typescript
theme.primary = '#B4FF00'  // Neon green
spacing: xs(4), sm(8), md(16), lg(24), xl(32), xxl(48)
radius: sm(8), md(12), lg(16), xl(24), full(9999)
```

## Important Patterns

- **Feed filtering:** Same city only, excludes own posts, excludes skipped, excludes expired
- **Photo uploads:** Use `arrayBuffer` (not blob) with Supabase storage, add `cache: 'reload'` to Image components
- **Activity requests:** Auto-expire after 7 days via `expires_at` column
- **Request status:** 'open' or 'closed' (check constraint on database)

## Environment

Requires `.env` with:
- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`
