---
description: Run comprehensive validation of the Spotmate project
---

# Validate: Run All Checks

Execute these commands and report results:

---

## 1. TypeScript Check

```bash
npx tsc --noEmit
```

**Expected:** No errors
**If errors:** List each with file and line number

---

## 2. Expo Doctor

```bash
npx expo-doctor
```

**Expected:** All checks pass
**Common issues:** Outdated deps, invalid config

---

## 3. Start Check

```bash
npx expo start
```

**Expected:** Metro bundler starts, no red screens

---

## 4. Package Audit (Optional)

```bash
npm audit
```

---

## Summary Report

| Check | Status | Notes |
|-------|--------|-------|
| TypeScript | ✓ / ✗ | [Error count or "Clean"] |
| Expo Doctor | ✓ / ✗ | [Issues if any] |
| App Start | ✓ / ✗ | [Notes] |

### Overall Status

**PASS** ✓ - Ready for commit

or

**FAIL** ✗ - Issues to resolve:
1. [Issue 1]
2. [Issue 2]
