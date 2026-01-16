---
description: Technical code review for quality and bugs
---

# Code Review: Analyze Changed Files

Perform technical code review on recently changed files.

---

## What to Review

### 1. Get Changed Files

```bash
git status
git diff HEAD
```

### 2. Read Each Changed File

Read the ENTIRE file, not just the diff.

---

## Review Checklist

For each changed file, check for:

### 1. Logic Errors
- Off-by-one errors
- Incorrect conditionals
- Missing null/undefined checks
- Race conditions

### 2. React Native Issues
- Missing cleanup in useEffect
- Memory leaks (unsubscribed listeners)
- Incorrect dependency arrays
- Re-render issues

### 3. TypeScript Issues
- Use of `any` type
- Missing type annotations
- Nullable types not handled

### 4. Supabase Issues
- Missing error handling
- Unsubscribed real-time listeners
- Missing RLS consideration

### 5. Performance Issues
- Large lists without FlatList
- Unnecessary re-renders
- Missing memoization

### 6. Pattern Adherence
- Follows existing conventions?
- Uses design system correctly?
- Naming conventions followed?

---

## Output Format

Save report to: `.agents/code-reviews/[feature-name].md`

### Report Template

```markdown
# Code Review: [Feature Name]

**Date:** [Date]
**Files Reviewed:** [Count]

## Summary

| Severity | Count |
|----------|-------|
| Critical | 0 |
| High | 0 |
| Medium | 0 |
| Low | 0 |

## Issues Found

### [CRITICAL] Issue Title
**File:** `path/to/file.tsx`
**Line:** 42
**Issue:** [Description]
**Fix:** [How to fix]

### [HIGH] Issue Title
...

## Good Practices Observed
- [Something done well]

## Verdict

**APPROVE** - Ready for commit
or
**REQUEST CHANGES** - Fix these first:
1. [Issue]
```

---

## Severity Definitions

| Severity | Definition | Action |
|----------|------------|--------|
| Critical | Security, crash, data loss | MUST fix |
| High | Significant bug | Should fix |
| Medium | Minor bug, code smell | Fix when convenient |
| Low | Nitpick | Optional |
