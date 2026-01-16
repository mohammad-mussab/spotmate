---
description: Analyze root cause for a bug or issue
argument-hint: [issue-description]
---

# Root Cause Analysis: Investigate Bug

## Issue: $ARGUMENTS

---

## Investigation Process

### 1. Understand the Problem

- What is expected behavior?
- What is actual behavior?
- When does it happen?
- How often?

### 2. Reproduce the Issue

- Follow steps to reproduce
- Verify bug exists
- Note exact conditions

### 3. Search the Codebase

```bash
grep -r "keyword" --include="*.tsx"
```

### 4. Trace the Issue

Work backwards:
1. Where does symptom appear?
2. What function produces it?
3. What data does it receive?
4. Where does that data come from?
5. **Where does it go wrong?**

### 5. Ask "Why" Five Times

- Why did crash happen? → Null value
- Why was it null? → Fetch failed
- Why did fetch fail? → No error handling
- Why no handling? → Pattern not established
- **ROOT CAUSE:** Missing error handling convention

---

## Output

Save to: `.agents/code-reviews/rca-[issue-name].md`

### Template

```markdown
# Root Cause Analysis: [Issue Title]

**Severity:** Critical / High / Medium / Low

---

## Issue Summary

### Expected Behavior
[What should happen]

### Actual Behavior
[What happens]

### Steps to Reproduce
1. [Step]
2. [Step]

---

## Root Cause

**Root cause:** [Clear statement]

**Why this occurred:**
1. [Factor]
2. [Factor]

---

## Proposed Fix

### Code Change
```typescript
// Proposed fix
```

### Testing Plan
1. [Verify fix]
2. [Verify no regression]

---

## Prevention

- [ ] Add to CLAUDE.md
- [ ] Update reference doc
```

---

## After RCA

Run `/github_bug_fix/implement-fix [rca-path]`
