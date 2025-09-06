# Zentro Development Guidelines

## Build/Configuration Instructions

### Project Stack
- **Next.js 15.5.2** with **Turbopack** for faster builds and development
- **React 19.1.0** with **TypeScript 5**
- **TailwindCSS v4** with PostCSS configuration
- **shadcn/ui** components with "new-york" style variant
- **Radix UI** primitives for accessible components

### Development Setup
```bash
# Install dependencies
npm install

# Start development server with Turbopack
npm run dev

# Build for production with Turbopack
npm run build

# Start production server
npm start

# Lint code
npm run lint
```

### Key Configuration Files
- `next.config.ts`: Minimal Next.js configuration (uses defaults)
- `tsconfig.json`: TypeScript config with `@/*` path alias pointing to project root
- `components.json`: shadcn/ui configuration with path aliases for components, utils, ui, lib, and hooks
- `postcss.config.mjs`: TailwindCSS PostCSS integration
- `eslint.config.mjs`: ESLint configuration

### TailwindCSS v4 Specifics
- CSS variables enabled for theming (`cssVariables: true`)
- Base color: zinc
- Global styles in `app/globals.css`
- Custom animate utilities via `tw-animate-css`

## Testing Information

### Framework: Playwright
The project uses Playwright for end-to-end testing with the following scripts:

```bash
# Run tests headlessly
npm test

# Run tests with UI mode for debugging
npm run test:ui

# Run tests with browser visible (headed mode)
npm run test:headed
```

### Test Configuration
- **No custom Playwright config**: Uses default settings
- Tests located in `/tests` directory
- Test files follow `*.spec.ts` pattern

### Adding New Tests
1. Create test files in `/tests` directory with `.spec.ts` extension
2. Import Playwright test utilities: `import { test, expect } from '@playwright/test';`
3. Follow existing patterns in `tests/example.spec.ts` and `tests/demo-test.spec.ts`

### Test Example Patterns
```typescript
import { test, expect } from '@playwright/test';

test('component functionality', async ({ page }) => {
  await page.goto('/');
  
  // Test page loads
  await expect(page).toHaveTitle(/zentro/i);
  
  // Test component interactions
  const button = page.getByRole('button', { name: 'Click me' });
  await expect(button).toBeVisible();
  await button.click();
  
  // Test styling classes
  await expect(button).toHaveClass(/bg-primary/);
});

// Responsive design testing
test('responsive behavior', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto('/');
  // Test mobile behavior
  
  await page.setViewportSize({ width: 1920, height: 1080 });
  // Test desktop behavior
});
```

## Code Style and Architecture

### Component Architecture
The project follows a **modular component structure** with clear separation of concerns:

```
components/
  ui/
    Button/
      Button.tsx          # Component implementation
      Button.styles.ts    # Styling with class-variance-authority
      index.ts           # Barrel export
```

### Component Patterns

#### 1. Component Structure
```typescript
import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { ButtonVariantProps, buttonVariants } from "./Button.styles"
import { cn } from "@/lib/common/shared/utils"

export const Button = ({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> & ButtonVariantProps & {
  asChild?: boolean
}) => {
  const Comp = asChild ? Slot : "button"
  return (
    <Comp
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}
```

#### 2. Styling with class-variance-authority
```typescript
import { cva, type VariantProps } from 'class-variance-authority';

export const buttonVariants = cva(
  "base-classes-here",
  {
    variants: {
      variant: {
        default: "variant-classes",
        destructive: "destructive-classes",
        // ... more variants
      },
      size: {
        default: "size-classes",
        sm: "small-classes",
        // ... more sizes
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export type ButtonVariantProps = VariantProps<typeof buttonVariants>
```

### Utility Functions

#### cn() Function
Located in `lib/common/shared/utils/cn.ts`:
```typescript
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export const cn = (...inputs: ClassValue[]) => {
  return twMerge(clsx(inputs))
}
```

**Purpose**: Combines `clsx` for conditional classes with `tailwind-merge` for optimal TailwindCSS class deduplication and conflict resolution.

### Directory Structure Conventions

```
lib/
  common/
    shared/
      utils/          # Shared utilities (cn, etc.)
    client/
      components/     # Client-side components (ThemeProvider, ThemeToggle)
```

### Key Dependencies and Their Usage

- **@radix-ui/react-slot**: Polymorphic components via `asChild` prop
- **@radix-ui/react-***: Accessible UI primitives (dialog, dropdown-menu, navigation-menu)
- **class-variance-authority**: Type-safe component variants
- **clsx + tailwind-merge**: Optimal class name handling
- **next-themes**: Theme management system
- **lucide-react**: Icon library (configured in components.json)

### Theme System
- Uses `next-themes` for dark/light mode
- CSS variables for theming (enabled in components.json)
- Theme components in `lib/common/client/components/`

### Path Aliases (tsconfig.json)
- `@/*`: Points to project root
- Additional aliases in components.json:
  - `@/components`: Components directory
  - `@/lib`: Library directory  
  - `@/components/ui`: UI components
  - `@/hooks`: Custom hooks

### Development Best Practices

1. **Component Organization**: Each UI component gets its own directory with separate files for logic, styles, and exports
2. **Styling**: Use class-variance-authority for variant-based styling with TailwindCSS
3. **Accessibility**: Leverage Radix UI primitives for accessible components
4. **Type Safety**: Full TypeScript integration with proper variant typing
5. **Testing**: Write comprehensive Playwright tests covering functionality, styling, and responsiveness
6. **Theme Support**: Design components with dark/light mode support using CSS variables

### Debugging Notes
- **Turbopack**: Faster builds but may have different behavior than Webpack in edge cases
- **TailwindCSS v4**: Latest version may have breaking changes from v3
- **React 19**: Bleeding edge - watch for compatibility issues with dependencies
- **shadcn/ui**: Components are copied locally, not imported from npm package