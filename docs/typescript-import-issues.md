# TypeScript Import Issues and Solutions

## Issue: Module Export Error with Types

### Problem Description
When running the React/TypeScript application with Vite, encountered the following error:

```
Uncaught SyntaxError: The requested module '/src/types.ts' does not provide an export named 'Balance' (at balanceCalculator.ts:1:33)
```

And later:
```
Uncaught SyntaxError: The requested module '/src/types.ts' does not provide an export named 'Balance' (at DataContext.tsx:4:33)
```

### Root Cause
The issue occurred because TypeScript interfaces and types were being imported using regular import syntax instead of type-only imports. In certain build environments (like Vite), this can cause module resolution issues where the bundler cannot properly distinguish between runtime values and compile-time types.

### Solution
Change the import statements from regular imports to **type-only imports**:

**Before:**
```typescript
import { RawItem, EnrichedItem, Balance } from '../types';
```

**After:**
```typescript
import type { RawItem, EnrichedItem, Balance } from '../types';
```

### Files Modified
1. `frontend/src/logic/balanceCalculator.ts` - Line 1
2. `frontend/src/contexts/DataContext.tsx` - Line 4

### Result
This resolved the module export errors and allowed the application to load correctly.

---

## Issue: NaN Cost Values in Dashboard

### Problem Description
All monetary values in the dashboard were displaying as `$NaN` instead of the actual currency amounts from the CSV file.

### Root Cause
The `parseMoney` function in `balanceCalculator.ts` had an incorrect regex pattern:
```typescript
const valueStr = moneyStr.replace(/[^\\d.]/g, ''); // WRONG: double backslash
```

The double backslash `\\d` was being interpreted as a literal backslash followed by the letter "d", not as the digit character class.

### Solution
Fixed the regex pattern to use a single backslash:
```typescript
const valueStr = moneyStr.replace(/[^\d.]/g, ''); // CORRECT: single backslash
```

### Testing
Verified the fix by testing with sample currency values:
- `parseMoney('$210.00')` = `210`
- `parseMoney('$1,759.65')` = `1759.65`
- `parseMoney('$422.00')` = `422`

### Result
All monetary values now display correctly in the dashboard tables and charts.

---

## Issue: MUI Grid Component Deprecation Warnings

### Problem Description
The console was showing warnings about deprecated MUI Grid component props:

```
MUI Grid: The `item` prop has been removed and is no longer necessary. You can safely remove it.
MUI Grid: The `xs` prop has been removed. See https://mui.com/material-ui/migration/upgrade-to-grid-v2/ for migration instructions.
MUI Grid: The `md` prop has been removed. See https://mui.com/material-ui/migration/upgrade-to-grid-v2/ for migration instructions.
```

### Root Cause
The application was using the deprecated MUI Grid v1 API with `item`, `xs`, and `md` props, which have been removed in MUI Grid v2.

### Solution
Updated the Grid components to use the new MUI Grid v2 API:

**Before:**
```tsx
<Grid item xs={12} md={4}>
  <Grid item xs={12} md={8}>
```

**After:**
```tsx
<Grid size={{ xs: 12, md: 4 }}>
  <Grid size={{ xs: 12, md: 8 }}>
```

### Key Changes
1. Removed the `item` prop (all Grid components are items by default in v2)
2. Replaced `xs={12} md={4}` with `size={{ xs: 12, md: 4 }}`
3. For uniform sizes, used `size={12}` instead of `xs={12}`

### Files Modified
- `frontend/src/pages/DashboardPage.tsx`

### Result
- Eliminated all Grid-related console warnings
- Improved component structure with proper Material-UI Card components
- Better responsive layout behavior

---

## Summary

All major issues have been resolved:
1. ✅ TypeScript import errors fixed with type-only imports
2. ✅ Currency parsing fixed with correct regex pattern
3. ✅ MUI Grid warnings eliminated with v2 API migration
4. ✅ Dashboard now displays proper Card components with clean layout

The application now runs without errors and displays data correctly.

---

*Last updated: 2025-01-07*
*Issue resolved by: Assistant* 