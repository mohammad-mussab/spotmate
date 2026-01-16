# Design System Reference

Spotmate's visual design language from `constants/Colors.ts`.

---

## Theme Colors

```typescript
const theme = {
  // Brand
  primary: '#B4FF00',        // Neon green
  
  // Text
  text: '#FFFFFF',
  textSecondary: '#9CA3AF',
  textMuted: '#6B7280',

  // Backgrounds
  background: '#0a0a0a',
  surface: '#1a1a1a',

  // Borders
  border: '#2a2a2a',

  // Status
  success: '#22c55e',
  error: '#ef4444',
  warning: '#f59e0b',
};
```

---

## Spacing Scale

```typescript
const spacing = {
  xs: 4,    // Tiny gaps
  sm: 8,    // Small gaps
  md: 16,   // Card padding
  lg: 24,   // Section gaps
  xl: 32,   // Screen padding
  xxl: 48,  // Large gaps
};
```

---

## Border Radius

```typescript
const radius = {
  sm: 8,      // Chips, badges
  md: 12,     // Cards, buttons
  lg: 16,     // Large cards
  xl: 24,     // Extra rounded
  full: 9999, // Circular
};
```

---

## Font Sizes

```typescript
const fontSize = {
  xs: 12,    // Captions
  sm: 14,    // Labels
  md: 16,    // Body
  lg: 18,    // Subtitles
  xl: 20,    // Titles
  xxl: 24,   // Page titles
};
```

---

## Common Patterns

### Card

```typescript
card: {
  backgroundColor: theme.surface,
  borderRadius: radius.md,
  padding: spacing.md,
  borderWidth: 1,
  borderColor: theme.border,
}
```

### Primary Button

```typescript
button: {
  backgroundColor: theme.primary,
  paddingVertical: spacing.md,
  paddingHorizontal: spacing.lg,
  borderRadius: radius.md,
  alignItems: 'center',
},
buttonText: {
  color: '#FFFFFF',
  fontSize: fontSize.md,
  fontWeight: '600',
}
```

### Text Input

```typescript
input: {
  backgroundColor: theme.surface,
  borderWidth: 1.5,
  borderColor: theme.border,
  borderRadius: radius.md,
  padding: spacing.md,
  fontSize: fontSize.md,
  color: theme.text,
}
```

---

## Import Pattern

```typescript
import { theme, spacing, radius, fontSize } from '@/constants/Colors';
```
