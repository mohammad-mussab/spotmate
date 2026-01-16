---
description: "Create comprehensive feature plan with deep codebase analysis"
---

# Plan a New Feature

## Feature: $ARGUMENTS

## Mission

Transform a feature request into a **comprehensive implementation plan** through systematic codebase analysis and strategic planning.

**Core Principle:** We do NOT write code in this phase. We create a context-rich plan that enables one-pass implementation success.

**Key Philosophy:** Context is King. The plan must contain ALL information needed for implementation.

---

## Planning Process

### Phase 1: Feature Understanding

**Analyze the feature:**
- What problem does this solve?
- Who benefits from it?
- What type: New Screen / Enhancement / Bug Fix / Refactor?
- Complexity: Low / Medium / High?
- Which app areas are affected?

**Create User Story:**
```
As a [type of user]
I want to [action/goal]
So that [benefit/value]
```

### Phase 2: Codebase Analysis

**1. Project Structure Check**
- Review `app/` folder for existing screens
- Check `components/` for reusable UI
- Look at `contexts/` for state management
- Examine `types/database.ts` for data models

**2. Pattern Recognition**
Search for similar implementations:
- How are other screens structured?
- What naming conventions are used?
- How is navigation handled?
- What's the error handling pattern?

**3. Design System Check**
Read `constants/Colors.ts` and `.claude/reference/design-system.md`:
- Which colors to use?
- What spacing values?
- Border radius patterns?

**4. Supabase Integration**
Check `lib/supabase.ts` and existing queries:
- Which tables are involved?
- What RLS policies exist?
- Are real-time subscriptions needed?

### Phase 3: Clarify Ambiguities

**Before continuing, ask the user:**
- Any unclear requirements?
- Specific design preferences?
- Edge cases to handle?

### Phase 4: Create Implementation Plan

**Save to:** `.claude/plans/{kebab-case-feature-name}.md`

---

## Plan Template

The plan file MUST include these sections:

```markdown
# Feature: [Feature Name]

**Created:** [Date]
**Status:** Ready for Implementation
**Complexity:** Low / Medium / High

---

## Feature Description

[Detailed description of what this feature does]

## User Story

As a [user type]
I want to [action]
So that [benefit]

---

## MANDATORY READING

### Files to Read BEFORE Implementing

| File | Why Read It |
|------|-------------|
| `app/_layout.tsx` | Understand auth flow |
| `constants/Colors.ts` | Use correct theme |
| `types/database.ts` | Understand data structures |
| [Add relevant files] | [Reason] |

---

## FILES TO CREATE

| File Path | Purpose |
|-----------|---------|
| `app/(tabs)/newscreen.tsx` | Main screen |
| `components/NewComponent.tsx` | Reusable component |

## FILES TO MODIFY

| File Path | What to Change |
|-----------|----------------|
| `types/database.ts` | Add new types |

---

## DATABASE CHANGES (if any)

```sql
-- SQL for new tables or modifications
```

---

## STEP-BY-STEP IMPLEMENTATION

### Task 1: [Action] [Target]

**File:** `path/to/file.tsx`

**What to do:**
1. Step 1
2. Step 2
3. Step 3

**Pattern to follow:**
```typescript
// Example from existing codebase
```

**Validation:**
```bash
npx tsc --noEmit
```

### Task 2: [Action] [Target]

[Continue for all tasks...]

---

## TESTING STRATEGY

### Manual Testing Steps
1. [Step to test]
2. [Another step]
3. [Edge case]

### Validation Commands
```bash
npx tsc --noEmit
npx expo start
```

---

## ACCEPTANCE CRITERIA

- [ ] Feature works as described
- [ ] No TypeScript errors
- [ ] App starts without crash
- [ ] UI matches design system
- [ ] Handles loading states
- [ ] Handles error states
```

---

## Quality Checklist Before Finalizing

### Context Completeness
- [ ] All necessary files to read are listed
- [ ] Patterns from existing code identified
- [ ] Design system values documented
- [ ] Database changes specified

### Implementation Ready
- [ ] Tasks are in dependency order
- [ ] Each task is atomic and testable
- [ ] Validation commands provided
- [ ] Edge cases identified

### Beginner Friendly
- [ ] Complex terms explained
- [ ] Code examples provided
- [ ] WHY explained, not just WHAT

---

## Output

After creating the plan, provide:
1. **Summary:** Brief feature description
2. **Plan Location:** Full path to saved plan
3. **Complexity:** Low / Medium / High
4. **Key Risks:** What could go wrong

---

## IMPORTANT REMINDER

**DO NOT IMPLEMENT YET!**

This command only creates the plan. After review:
1. User approves the plan
2. Context is cleared (new conversation)
3. Run `/execute [plan-path]` to implement
