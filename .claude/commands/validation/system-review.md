---
description: Analyze implementation vs plan for system improvements
argument-hint: [plan-path] [execution-report-path]
---

# System Review: Evolve the System

## Purpose

**System review is NOT code review.**

You're looking for bugs in the PROCESS, not the code.

**Your job:**
- Analyze why divergences happened
- Identify which were justified vs problematic
- Suggest improvements to CLAUDE.md, commands, reference docs
- Make the system smarter for next time

---

## Inputs

- **Plan file:** `$1` (first argument)
- **Execution report:** `$2` (second argument)

Also read:
- `.claude/commands/core_piv_loop/plan-feature.md`
- `.claude/commands/core_piv_loop/execute.md`
- `CLAUDE.md`

---

## Analysis Process

### Step 1: Understand What Was Planned
- What features were specified?
- What patterns were referenced?
- What validation was defined?

### Step 2: Understand What Happened
- What was implemented?
- What diverged and why?
- What challenges occurred?

### Step 3: Classify Each Divergence

**Good Divergence ✅ (Justified):**
- Plan assumed something incorrect
- Better pattern discovered
- Performance improvement found

**Bad Divergence ❌ (Problematic):**
- Ignored plan without reason
- Took shortcuts creating tech debt
- Didn't read mandatory files

### Step 4: Identify Root Causes

For problematic divergences:
- Plan was unclear
- Context was missing
- Validation was missing
- Pattern not documented

### Step 5: Generate Improvements

Suggest specific updates to:
- **CLAUDE.md** - New patterns, anti-patterns
- **Reference Docs** - New examples, better explanations
- **Commands** - Missing steps, clearer instructions

---

## Output

Save to: `.agents/system-reviews/[feature-name]-review.md`

### Report Template

```markdown
# System Review: [Feature Name]

**Date:** [Date]
**Alignment Score:** X/10

---

## Divergence Analysis

### Divergence 1: [Title]
- **Planned:** [What]
- **Actual:** [What]
- **Classification:** ✅ Good / ❌ Bad
- **Root Cause:** [If bad]

---

## System Improvements

### Update CLAUDE.md
```markdown
[Exact text to add]
```

### Update Reference Docs
**File:** `.claude/reference/[doc].md`
```markdown
[Content to add]
```

---

## Key Learnings

1. [What worked]
2. [What needs improvement]
```

---

## This is How the System Evolves

Each system review makes the workflow smarter:
- CLAUDE.md gets better patterns
- Reference docs get more examples
- Commands get clearer instructions
- Future implementations get easier
