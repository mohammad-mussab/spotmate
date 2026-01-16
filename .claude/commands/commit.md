---
description: Create a git commit with proper message format
---

# Commit: Save Changes

Create an atomic commit for all uncommitted changes.

---

## Process

### 1. Check Status

```bash
git status
git diff --stat HEAD
```

### 2. Stage Changes

```bash
git add .
```

### 3. Create Commit

Use conventional commit format:
```bash
git commit -m "type(scope): description"
```

---

## Commit Types

| Type | When to Use |
|------|-------------|
| `feat` | New feature |
| `fix` | Bug fix |
| `docs` | Documentation only |
| `style` | Formatting, no code change |
| `refactor` | Code change without fix/feat |
| `perf` | Performance improvement |
| `chore` | Build, config, dependencies |

---

## Scopes for Spotmate

| Scope | For Changes To |
|-------|----------------|
| `auth` | Authentication, sign in/up |
| `onboarding` | Onboarding screens |
| `feed` | Activity feed |
| `chat` | Chat screens |
| `profile` | Profile screens |
| `waitlist` | Waitlist/progress screens |
| `db` | Database schema, Supabase |
| `ui` | Shared components |
| `types` | TypeScript types |
| `config` | App configuration |

---

## Examples

```bash
# Feature
git commit -m "feat(auth): add city-based waitlist screen"

# Bug fix
git commit -m "fix(chat): prevent crash on empty message"

# Multiple changes
git commit -m "feat(onboarding): add welcome slides

- Added 4-slide intro sequence
- Integrated with signup flow
- Added skip button"
```

---

## Pre-Commit Checklist

- [ ] `npx tsc --noEmit` passes
- [ ] App starts without crash
- [ ] No console.log statements left
- [ ] Commit message is clear
