# Quick Start - New UI Components

## 1. Toast Notifications (5 min)

### Step 1: Wrap your app
```tsx
// In your main App.tsx or main.tsx
import { ToastProvider } from './components/ui';

function App() {
  return (
    <ToastProvider>
      {/* Your existing app */}
    </ToastProvider>
  );
}
```

### Step 2: Use anywhere
```tsx
import { useToast } from './components/ui';

function MyComponent() {
  const { addToast } = useToast();

  const handleSave = () => {
    // Your save logic
    addToast('Guardado exitosamente', 'success');
  };

  const handleError = () => {
    addToast('Error al procesar', 'error');
  };

  return <button onClick={handleSave}>Guardar</button>;
}
```

---

## 2. Skeleton Loaders (2 min)

### Replace loading spinners
```tsx
import { SkeletonTable, SkeletonCard } from './components/ui';

function ParticipantsList({ isLoading, data }) {
  if (isLoading) {
    return <SkeletonTable rows={8} columns={5} />;
  }

  return <Table data={data} />;
}
```

### Common patterns
```tsx
// Card grid
{isLoading ? (
  <div className="grid grid-cols-3 gap-4">
    <SkeletonCard />
    <SkeletonCard />
    <SkeletonCard />
  </div>
) : (
  <CardGrid data={data} />
)}

// Table
{isLoading ? <SkeletonTable rows={10} columns={6} /> : <ActualTable />}

// Text content
{isLoading ? <SkeletonText lines={3} /> : <Content />}
```

---

## 3. Tooltips (1 min)

### Add helpful hints
```tsx
import { Tooltip, Button } from './components/ui';

// Icon buttons
<Tooltip content="Eliminar participante">
  <Button variant="danger">🗑️</Button>
</Tooltip>

// Help text
<div className="flex items-center gap-2">
  <span>Cantidad de X</span>
  <Tooltip content="Tiros que dieron en el centro exacto">
    <span className="cursor-help">ℹ️</span>
  </Tooltip>
</div>

// Form fields
<Tooltip content="Ingrese DNI sin puntos ni espacios" position="right">
  <Input label="DNI" value={dni} onChange={setDni} />
</Tooltip>
```

---

## 4. Hover Effects (30 sec)

### Add to existing components
```tsx
// Cards that lift on hover
<div className="hover-lift bg-white p-4 rounded-lg">
  Card content
</div>

// Buttons that scale
<button className="hover-scale px-4 py-2">
  Click me
</button>

// Smooth color transitions
<div className="transition-smooth bg-blue-500 hover:bg-blue-600">
  Hover me
</div>
```

---

## 5. View the Demo

### Option A: Add demo route
```tsx
import { UIDemo } from './components/ui/Demo';

<Route path="/ui-demo" element={<UIDemo />} />
```

### Option B: Temporary integration
```tsx
// In any component
import { UIDemo } from './components/ui/Demo';

function DevTools() {
  const [showDemo, setShowDemo] = useState(false);

  if (showDemo) return <UIDemo />;

  return <button onClick={() => setShowDemo(true)}>View UI Demo</button>;
}
```

---

## Component Checklist

### Toast Integration
- [ ] Wrap app with `<ToastProvider>`
- [ ] Replace Alert components with `addToast()`
- [ ] Add success toasts after save operations
- [ ] Add error toasts in catch blocks

### Skeleton Loaders
- [ ] Replace "Loading..." text with appropriate skeletons
- [ ] Use SkeletonTable for table views
- [ ] Use SkeletonCard for card grids
- [ ] Use SkeletonText for content areas

### Tooltips
- [ ] Add to icon-only buttons
- [ ] Add to form field labels (help text)
- [ ] Add to disabled buttons (explain why disabled)
- [ ] Add to complex UI elements

### Animations
- [ ] Add hover-lift to cards
- [ ] Add hover-scale to buttons/clickable items
- [ ] Add transition-smooth to color changes
- [ ] Test animations on mobile devices

---

## Migration Priority

1. **High Priority** (User-facing improvements)
   - Add toasts for save/delete/error operations
   - Add skeletons to participant lists
   - Add skeletons to score tables

2. **Medium Priority** (UX polish)
   - Add tooltips to icon buttons
   - Add hover effects to cards
   - Add tooltips to form fields

3. **Low Priority** (Nice to have)
   - Add tooltips to all help text
   - Fine-tune animation timings
   - Add skeleton to all loading states

---

## Common Patterns

### Save Operation
```tsx
const handleSave = async () => {
  try {
    await saveData(participant);
    addToast('Participante guardado', 'success');
  } catch (error) {
    addToast('Error al guardar participante', 'error');
  }
};
```

### Delete Operation
```tsx
const handleDelete = async (id) => {
  try {
    await deleteParticipant(id);
    addToast('Participante eliminado', 'success');
  } catch (error) {
    addToast('Error al eliminar', 'error');
  }
};
```

### Loading State
```tsx
const [isLoading, setIsLoading] = useState(true);

useEffect(() => {
  fetchData().then(() => setIsLoading(false));
}, []);

return isLoading ? <SkeletonTable rows={5} columns={4} /> : <Table data={data} />;
```

---

## Testing

1. **Toast:** Click save/delete and verify toast appears
2. **Skeleton:** Refresh page and verify skeleton shows during load
3. **Tooltip:** Hover over buttons and verify tooltip appears
4. **Animations:** Hover over cards/buttons and verify smooth transitions
5. **Mobile:** Test all components on mobile viewport

---

## Need Help?

- Full API docs: `src/components/ui/README.md`
- Usage examples: `src/components/ui/USAGE_EXAMPLES.md`
- Live demo: `src/components/ui/Demo.tsx`
- Summary: `UI_IMPROVEMENTS_SUMMARY.md`
