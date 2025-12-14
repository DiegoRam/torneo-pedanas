# UI Components - Usage Examples

## Toast Notifications

### Setup
Wrap your app with `ToastProvider`:

```tsx
import { ToastProvider } from '@/components/ui';

function App() {
  return (
    <ToastProvider>
      <YourAppContent />
    </ToastProvider>
  );
}
```

### Usage in Components

```tsx
import { useToast } from '@/components/ui';

function MyComponent() {
  const { addToast } = useToast();

  const handleSuccess = () => {
    addToast('Participante agregado exitosamente', 'success');
  };

  const handleError = () => {
    addToast('Error al guardar los datos', 'error', 7000); // Custom duration
  };

  const handleWarning = () => {
    addToast('Revisa los campos marcados', 'warning');
  };

  const handleInfo = () => {
    addToast('Los cambios se guardan automáticamente', 'info');
  };

  return (
    <div>
      <button onClick={handleSuccess}>Show Success</button>
      <button onClick={handleError}>Show Error</button>
      <button onClick={handleWarning}>Show Warning</button>
      <button onClick={handleInfo}>Show Info</button>
    </div>
  );
}
```

---

## Skeleton Loaders

### Loading States for Different Components

```tsx
import {
  SkeletonCard,
  SkeletonTable,
  SkeletonText,
  SkeletonList
} from '@/components/ui';

function ParticipantsList({ isLoading, participants }) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  return <div>{/* Render actual participants */}</div>;
}

function ScoresTable({ isLoading, scores }) {
  if (isLoading) {
    return <SkeletonTable rows={8} columns={6} />;
  }

  return <table>{/* Render actual scores */}</table>;
}

function DetailView({ isLoading, data }) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        <SkeletonText lines={1} className="w-1/2" />
        <SkeletonText lines={3} />
      </div>
    );
  }

  return <div>{/* Render actual content */}</div>;
}
```

---

## Tooltips

### Basic Usage

```tsx
import { Tooltip, Button } from '@/components/ui';

function ActionButtons() {
  return (
    <div className="flex gap-2">
      <Tooltip content="Eliminar participante" position="top">
        <Button variant="danger">
          🗑️
        </Button>
      </Tooltip>

      <Tooltip content="Editar información" position="bottom">
        <Button variant="secondary">
          ✏️
        </Button>
      </Tooltip>

      <Tooltip
        content="Esta acción no se puede deshacer"
        position="right"
        delay={500}
      >
        <Button variant="danger">
          Confirmar
        </Button>
      </Tooltip>
    </div>
  );
}
```

### With Icons and Info

```tsx
import { Tooltip } from '@/components/ui';

function InfoLabel() {
  return (
    <div className="flex items-center gap-2">
      <span>Cantidad de X</span>
      <Tooltip
        content="El número de tiros que dieron exactamente en el centro"
        position="top"
      >
        <button className="text-gray-400 hover:text-gray-600 transition-colors">
          ℹ️
        </button>
      </Tooltip>
    </div>
  );
}
```

---

## Enhanced Animations

### Hover Effects

Apply utility classes for consistent hover effects:

```tsx
// Lift effect (shadow + translate)
<div className="hover-lift bg-white p-4 rounded-lg">
  Card Content
</div>

// Scale effect
<button className="hover-scale">
  Click me
</button>

// Custom smooth transitions
<div className="transition-smooth bg-blue-500 hover:bg-blue-600">
  Smooth color change
</div>
```

### Entry Animations

```tsx
// Fade in
<div className="animate-fadeIn">Content</div>

// Scale in (for modals)
<div className="animate-scaleIn">Modal Content</div>

// Slide in (for dropdowns)
<div className="animate-slideIn">Dropdown Menu</div>
```

---

## Complete Example: Participant Card

```tsx
import {
  Button,
  Tooltip,
  SkeletonCard,
  useToast
} from '@/components/ui';

function ParticipantCard({ participant, isLoading, onDelete }) {
  const { addToast } = useToast();

  if (isLoading) {
    return <SkeletonCard />;
  }

  const handleDelete = async () => {
    try {
      await onDelete(participant.id);
      addToast('Participante eliminado exitosamente', 'success');
    } catch (error) {
      addToast('Error al eliminar el participante', 'error');
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-4 hover-lift">
      <h3 className="text-lg font-semibold mb-2">{participant.nombre}</h3>
      <p className="text-sm text-gray-600 mb-4">DNI: {participant.dni}</p>

      <div className="flex gap-2">
        <Tooltip content="Editar participante">
          <Button variant="secondary" className="flex-1">
            Editar
          </Button>
        </Tooltip>

        <Tooltip
          content="Eliminar participante de forma permanente"
          position="top"
        >
          <Button variant="danger" onClick={handleDelete}>
            🗑️
          </Button>
        </Tooltip>
      </div>
    </div>
  );
}
```

---

## Accessibility Notes

All components include:
- Proper ARIA labels and roles
- Keyboard navigation support
- Screen reader friendly announcements
- Focus management
- Semantic HTML

Make sure to:
- Test with keyboard navigation
- Verify with screen readers
- Maintain color contrast ratios
- Provide alternative text for icons
