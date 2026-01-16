---
description: Execute an implementation plan
argument-hint: [path-to-plan]
---

# Execute: Implement from Plan

## Plan to Execute

Read plan file: `$ARGUMENTS`

If no argument provided, list available plans:
```bash
dir .claude\plans
```

---

## Execution Process

### 1. Read and Understand the Plan

**Read the ENTIRE plan file carefully.**

Extract:
- All files to read BEFORE implementing
- All files to create
- All files to modify
- Step-by-step tasks
- Validation commands
- Acceptance criteria

### 2. Read Mandatory Files

Read every file listed in "MANDATORY READING" section.

This gives you:
- Patterns to follow
- Naming conventions
- Code style
- Error handling approach

### 3. Execute Tasks in Order

For EACH task in "STEP-BY-STEP IMPLEMENTATION":

#### a. Understand the task
- What file am I working on?
- What exactly needs to be done?
- What pattern should I follow?

#### b. Implement the task
- Follow specifications exactly
- Match existing code patterns
- Include TypeScript types
- Add comments for complex logic

#### c. Validate immediately
```bash
npx tsc --noEmit
```

**If validation fails:** Fix immediately, re-run, only proceed when passing.

### 4. Run Full Validation

After all tasks complete:
```bash
npx tsc --noEmit
npx expo start
```

### 5. Manual Testing

Follow "Manual Testing Steps" from the plan.

### 6. Verify Acceptance Criteria

Check each criterion from the plan.

---

## Output Report

After execution, provide:

### Implementation Summary

**Feature:** [Name from plan]
**Plan:** [Path to plan file]

### Files Created
```
path/to/new/file1.tsx
path/to/new/file2.tsx
```

### Files Modified
```
path/to/modified/file1.tsx
```

### Validation Results
```bash
# TypeScript: ✓ No errors
# App Start: ✓ Starts without crash
```

### Acceptance Criteria
- [x] Feature works
- [x] No TypeScript errors
- [x] App starts

### Issues Encountered
[List any problems and solutions]

### Divergences from Plan
[List anything done differently and WHY]

---

## After Execution

Run these commands in sequence:
1. `/validate` - Run all checks
2. `/code-review` - Review changes
3. `/execution-report` - Document what was done
4. `/commit` - Create git commit
