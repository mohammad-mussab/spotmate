---
description: Generate report after implementing a feature
---

# Execution Report: Document Implementation

## Purpose

Create detailed report of what was implemented after running `/execute`.

---

## Generate Report

Save to: `.agents/execution-reports/[feature-name].md`

### Report Template

```markdown
# Execution Report: [Feature Name]

**Date:** [Date]
**Plan File:** [Path to plan]

---

## Summary

[2-3 sentence summary]

## Files Changed

### Created
| File | Purpose | Lines |
|------|---------|-------|
| `path/file.tsx` | [Purpose] | ~X |

### Modified
| File | Changes |
|------|---------|
| `path/file.tsx` | [What changed] |

---

## Validation Results

- TypeScript: ✓ / ✗
- App Start: ✓ / ✗

---

## What Went Well

1. [Positive]
2. [Positive]

## Challenges Encountered

1. **[Challenge]**
   - Problem: [What]
   - Solution: [How resolved]

---

## Divergences from Plan

### Divergence 1: [Title]
- **Planned:** [What plan said]
- **Actual:** [What was done]
- **Reason:** [Why changed]

---

## Lessons Learned

1. **[Lesson]**
   - Context: [What happened]
   - Learning: [What to remember]
   - Action: [Update docs?]

---

## Recommendations

### For CLAUDE.md
- [Pattern to add]

### For Reference Docs
- [New pattern discovered]
```

---

## After Creating Report

1. Run `/code-review`
2. Run `/commit`
3. Consider `/system-review` if there were divergences
