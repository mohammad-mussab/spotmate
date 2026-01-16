---
description: Prime agent with codebase understanding
---

# Prime: Load Project Context

## Objective

Build comprehensive understanding of the Spotmate codebase by analyzing structure, documentation, and key files.

## Process

### 1. Read Core Documentation

Read these files in order:
1. `CLAUDE.md` - Project rules and patterns
2. `.claude/PRD.md` - Product requirements

### 2. Analyze Project Structure

```bash
# Show directory structure
dir /s /b | findstr /v "node_modules .expo .git"
```

### 3. Read Key Files

**Configuration:**
- `app.json` - Expo configuration
- `package.json` - Dependencies
- `tsconfig.json` - TypeScript config

**Core Application:**
- `app/_layout.tsx` - Root layout with auth guard
- `contexts/AuthContext.tsx` - Authentication state
- `lib/supabase.ts` - Supabase client
- `types/database.ts` - TypeScript types
- `constants/Colors.ts` - Design system

### 4. Check Current State

```bash
git status
git log -5 --oneline
```

### 5. Read Reference Documentation

Check `.claude/reference/` for:
- `expo-react-native.md` - Expo/RN patterns
- `supabase-patterns.md` - Database patterns
- `design-system.md` - UI guidelines

## Output

Provide concise summary covering:

### Project Overview
- App name, purpose, current phase
- Tech stack summary

### Architecture
- Routing structure
- State management approach
- Key directories

### Current State
- Active branch
- Recent commits
- Uncommitted changes

### Observations
- Code quality notes
- Potential issues
- Suggestions

---

## Important Context

**Developer:** Cooky is 18 years old, new to app development but experienced with AI systems.

**Communication Style:**
- Explain concepts clearly
- Avoid jargon or define it
- Explain WHY patterns are used, not just WHAT to do
- Be patient and supportive
