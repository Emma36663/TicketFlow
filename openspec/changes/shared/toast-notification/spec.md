# Spec: shared/toast-notification

## Overview
Public Toast notification component — the infrastructure layer for user feedback across all role-based modules. Provides a React Context-based notification system with a minimal API surface.

## Data Models

```ts
type ToastType = "success" | "error" | "info";

interface ToastItem {
  id: string;           // crypto.randomUUID()
  type: ToastType;
  message: string;
  createdAt: number;    // Date.now()
}

type ToastAction =
  | { type: "ADD"; toast: ToastItem }
  | { type: "REMOVE"; id: string };

interface ToastAPI {
  success: (message: string) => void;
  error:   (message: string) => void;
  info:    (message: string) => void;
}
```

### State Shape
```ts
interface ToastState {
  toasts: ToastItem[];
}
```

### Reducer Logic
- **ADD**: append `toast` to `toasts` array
- **REMOVE**: filter out toast by `id`

## Pages / Components
- **ToastProvider** — context provider, holds reducer state, renders toast container + list
- **ToastItem** — single toast UI: emoji icon, message text, X close button
- **useToast()** — hook returning `ToastAPI`, reads dispatch from context

## Workflows
1. **Trigger**: downstream code calls `toast.success(msg)` → context dispatches ADD → toast appears with slide-in
2. **Auto-dismiss**: `useEffect` sets 3s `setTimeout` → dispatches REMOVE → fade-out triggers → `onAnimationEnd` removes from array
3. **Manual dismiss**: user clicks X → dispatches REMOVE → same exit flow
4. **Cleanup**: component unmount → `useEffect` cleanup clears all `setTimeout` handles
