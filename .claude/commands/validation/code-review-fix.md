---
description: Fix issues found in code review
argument-hint: [path-to-review or description]
---

# Code Review Fix: Resolve Issues

## Review to Fix: $ARGUMENTS

---

## Process

### 1. Understand All Issues

List all issues by severity:
- Critical (MUST fix)
- High (SHOULD fix)
- Medium (NICE to fix)
- Low (OPTIONAL)

### 2. Fix in Order of Severity

1. Critical first
2. Then High
3. Then Medium
4. Skip Low unless quick

### 3. For Each Fix

a. Locate the problem
b. Implement minimal fix
c. Validate: `npx tsc --noEmit`
d. Document what changed

### 4. Run Full Validation

```bash
npx tsc --noEmit
npx expo start
```

---

## Output Report

### Fixes Applied

| Issue | Severity | Status |
|-------|----------|--------|
| [Issue 1] | Critical | ✓ Fixed |
| [Issue 2] | High | ✓ Fixed |

### Details

#### Fix 1: [Issue]
**Problem:** [What was wrong]
**Solution:** [What was done]

### Ready for Re-Review

Run `/code-review` again to verify.
