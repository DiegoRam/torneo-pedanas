# UI Components

Base UI component library for Torneo Tiro App using React 19, TypeScript, and Tailwind CSS v4.

## Components

### Button
Button component with variant support.

```tsx
import { Button } from './components/ui';

<Button variant="primary" onClick={handleClick}>
  Primary Button
</Button>
<Button variant="secondary">Secondary</Button>
<Button variant="danger">Delete</Button>
<Button variant="success">Save</Button>
<Button disabled>Disabled</Button>
```

**Props:**
- `variant`: 'primary' | 'secondary' | 'danger' | 'success'
- `children`: React.ReactNode
- `onClick`: () => void
- `disabled`: boolean
- `type`: 'button' | 'submit' | 'reset'
- `className`: string

### Input
Input field with label and error message support.

```tsx
import { Input } from './components/ui';

<Input
  label="Nombre"
  value={value}
  onChange={setValue}
  placeholder="Ingrese su nombre"
  required
  error={errors.nombre}
/>
```

**Props:**
- `label`: string
- `value`: string | number
- `onChange`: (value: string) => void
- `error`: string (optional)
- `placeholder`: string
- `type`: string (default: 'text')
- `required`: boolean
- `disabled`: boolean

### Select
Dropdown select component with options.

```tsx
import { Select } from './components/ui';

const categorias = [
  { value: 'light', label: 'Arma Liviana (.22 LR)' },
  { value: 'heavy', label: 'Arma Pesada (.380-.45 ACP)' }
];

<Select
  label="Categoría"
  value={categoria}
  onChange={setCategoria}
  options={categorias}
  placeholder="Seleccione categoría"
  required
/>
```

**Props:**
- `label`: string
- `value`: string
- `onChange`: (value: string) => void
- `options`: Array<{ value: string, label: string }>
- `error`: string (optional)
- `placeholder`: string
- `required`: boolean
- `disabled`: boolean

### Modal
Modal dialog with overlay and escape key support.

```tsx
import { Modal } from './components/ui';

<Modal
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  title="Agregar Participante"
  size="md"
>
  <p>Modal content goes here</p>
</Modal>
```

**Props:**
- `isOpen`: boolean
- `onClose`: () => void
- `title`: string
- `children`: React.ReactNode
- `size`: 'sm' | 'md' | 'lg'

**Features:**
- Click outside to close
- ESC key to close
- Body scroll lock when open
- Smooth animations

### Alert
Alert messages with different variants.

```tsx
import { Alert } from './components/ui';

<Alert variant="success" message="Datos guardados correctamente" />
<Alert variant="error" message="Error al procesar" onClose={handleClose} />
<Alert variant="warning" message="Advertencia importante" />
<Alert variant="info" message="Información relevante" />
```

**Props:**
- `variant`: 'success' | 'error' | 'warning' | 'info'
- `message`: string
- `onClose`: () => void (optional)

### Table
Responsive table component with header support.

```tsx
import { Table, TableRow, TableCell } from './components/ui';

<Table headers={['Nombre', 'DNI', 'Categoría', 'Acciones']}>
  <TableRow>
    <TableCell>Juan Pérez</TableCell>
    <TableCell>12345678</TableCell>
    <TableCell>Light</TableCell>
    <TableCell align="right">
      <Button variant="secondary" size="sm">Editar</Button>
    </TableCell>
  </TableRow>
</Table>
```

**Props:**
- `headers`: string[]
- `children`: React.ReactNode
- `className`: string

**TableRow Props:**
- `children`: React.ReactNode
- `onClick`: () => void (optional, makes row clickable)
- `className`: string

**TableCell Props:**
- `children`: React.ReactNode
- `align`: 'left' | 'center' | 'right'
- `className`: string

## Theme Variables

The following CSS variables are available in `src/index.css`:

```css
--color-light: #3b82f6       /* Primary blue for Light category */
--color-light-dark: #2563eb
--color-light-light: #93c5fd

--color-heavy: #ef4444       /* Red for Heavy category */
--color-heavy-dark: #dc2626
--color-heavy-light: #fca5a5

--color-gold: #fbbf24        /* Medal colors */
--color-silver: #9ca3af
--color-bronze: #d97706
```

## Accessibility

All components include:
- Proper ARIA labels and roles
- Keyboard navigation support
- Focus states with visible outlines
- Semantic HTML elements
- Screen reader friendly error messages

## Styling

Components use Tailwind CSS v4 with:
- Utility-first approach
- Responsive design
- Smooth transitions and animations
- Focus-visible states
- Disabled states

---

## New Components (v2.0)

### Toast Notifications
Auto-dismissing notifications with animations and stacking support.

```tsx
import { ToastProvider, useToast } from './components/ui';

// 1. Wrap your app
<ToastProvider>
  <App />
</ToastProvider>

// 2. Use in components
function MyComponent() {
  const { addToast } = useToast();

  const handleSuccess = () => {
    addToast('Operación exitosa', 'success');
  };

  const handleError = () => {
    addToast('Error al procesar', 'error', 7000); // Custom duration
  };
}
```

**Features:**
- 4 variants: success, error, warning, info
- Auto-dismiss (default 5s, configurable)
- Slide-in animation from right
- Multiple toasts stack vertically
- ARIA live regions for accessibility
- Position: top-right corner

**Props:**
- `message`: string
- `variant`: 'success' | 'error' | 'warning' | 'info'
- `duration`: number (milliseconds, optional)

### Skeleton Loaders
Loading placeholders with pulse animation.

```tsx
import {
  SkeletonCard,
  SkeletonTable,
  SkeletonText,
  SkeletonList
} from './components/ui';

// Conditional rendering
{isLoading ? (
  <SkeletonCard />
) : (
  <ParticipantCard data={participant} />
)}

// Table skeleton
<SkeletonTable rows={8} columns={6} />

// Text skeleton
<SkeletonText lines={3} />
```

**Components:**
- `Skeleton` - Base skeleton (use for custom shapes)
- `SkeletonText` - Multi-line text placeholder
- `SkeletonCard` - Card layout with title/content/actions
- `SkeletonTable` - Table with headers and rows
- `SkeletonList` - List items with avatars
- `SkeletonButton` - Button placeholder

**Props:**
- `className`: string (for custom sizing)
- `lines`: number (SkeletonText only)
- `rows`: number (SkeletonTable only)
- `columns`: number (SkeletonTable only)
- `items`: number (SkeletonList only)
- `size`: 'sm' | 'md' | 'lg' (SkeletonButton only)

### Tooltip
Contextual help on hover/focus with smart positioning.

```tsx
import { Tooltip } from './components/ui';

<Tooltip content="Eliminar permanentemente" position="top">
  <Button variant="danger">Delete</Button>
</Tooltip>

<Tooltip
  content="Esta acción no se puede deshacer"
  position="right"
  delay={500}
>
  <span>Campo importante</span>
</Tooltip>
```

**Props:**
- `content`: string (tooltip text)
- `children`: React.ReactElement (trigger element)
- `position`: 'top' | 'bottom' | 'left' | 'right' (default: 'top')
- `delay`: number (milliseconds, default: 300)
- `className`: string (optional)

**Features:**
- 4 position options with arrow indicator
- Configurable show delay
- Keyboard accessible (shows on focus)
- Auto-positioning to stay in viewport
- Fade-in animation
- ARIA-describedby for screen readers

## Animations & Utilities

### Keyframe Animations
Available in `src/index.css`:

```tsx
// Fade in
<div className="animate-fadeIn">Content</div>

// Scale in (for modals)
<div className="animate-scaleIn">Modal</div>

// Slide in (for dropdowns)
<div className="animate-slideIn">Dropdown</div>

// Toast slide (automatic in Toast component)
<div className="animate-toast-slide-in">Toast</div>

// Tooltip fade (automatic in Tooltip component)
<div className="animate-tooltip-fade-in">Tooltip</div>
```

### Hover Effects

```tsx
// Lift effect (shadow + translate-y)
<div className="hover-lift bg-white p-4 rounded-lg">
  Card Content
</div>

// Scale effect (105%)
<button className="hover-scale">
  Click me
</button>

// Smooth transitions
<div className="transition-smooth bg-blue-500 hover:bg-blue-600">
  Smooth color change
</div>
```

**Available utility classes:**
- `hover-lift` - Elevate with shadow on hover
- `hover-scale` - Scale to 105% on hover
- `transition-smooth` - Smooth cubic-bezier transitions

## Demo Component

A comprehensive demo showcasing all components:

```tsx
import { UIDemo } from './components/ui/Demo';

// Add to a route or page
<Route path="/demo" element={<UIDemo />} />
```

The demo includes:
- All toast variants
- Tooltip positions
- Skeleton loaders (toggle view)
- Hover effects
- Animation examples
- Combined component examples

## Migration Examples

### From Alert to Toast:
```tsx
// Before
<Alert variant="success">Guardado exitosamente</Alert>

// After
const { addToast } = useToast();
addToast('Guardado exitosamente', 'success');
```

### Adding Loading States:
```tsx
// Before
{isLoading && <div>Cargando...</div>}
{!isLoading && <ParticipantsList />}

// After
{isLoading ? <SkeletonTable rows={5} columns={4} /> : <ParticipantsList />}
```

### Adding Tooltips:
```tsx
// Before
<Button variant="danger" onClick={handleDelete}>
  🗑️
</Button>

// After
<Tooltip content="Eliminar participante" position="top">
  <Button variant="danger" onClick={handleDelete}>
    🗑️
  </Button>
</Tooltip>
```

## Browser Support
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS 14+, Android Chrome)

## Performance Notes
- Animations use CSS keyframes (GPU accelerated)
- Event handlers are memoized with useCallback
- Minimal re-renders with optimized state
- Small bundle impact: ~3KB gzipped (all new components)

## Accessibility Compliance
All components meet WCAG 2.1 Level AA standards:
- Keyboard navigation (Tab, Shift+Tab, Enter, Escape)
- Screen reader announcements (ARIA live regions)
- Focus management and trapping
- Color contrast ratios
- Semantic HTML structure

See `USAGE_EXAMPLES.md` for detailed usage patterns.
