---
description: Implement fix based on RCA document
argument-hint: [path-to-rca]
---

# Implement Fix: Resolve Bug

## RCA Document: $ARGUMENTS

---

## Process

### 1. Read the RCA

Understand:
- Root cause
- Files to change
- Proposed fix
- How to test

### 2. Verify Bug Still Exists

Reproduce using steps from RCA.

### 3. Implement the Fix

- Make minimal changes
- Follow existing patterns
- Add safeguards if applicable

### 4. Test the Fix

- Verify bug no longer occurs
- Test related functionality
- Check for regressions

### 5. Validate

```bash
npx tsc --noEmit
npx expo start
```

---

## Output Report

### Fix Summary

**Issue:** [From RCA]
**Root Cause:** [From RCA]
**Status:** ✓ Fixed

### Changes Made

**Before:**
```typescript
// Old code
```

**After:**
```typescript
// New code
```

### Testing Results

| Test | Result |
|------|--------|
| Reproduction | ✓ No longer fails |
| Related features | ✓ Still work |

---

## Commit Message

```bash
git commit -m "fix(scope): [description]

Root cause: [brief]"
```
