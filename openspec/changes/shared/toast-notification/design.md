# Design: Toast Notification Component

## Architecture
Single-file component (`src/components/toast.tsx`) containing all toast logic. Follows existing project pattern where context + provider + hook co-locate (e.g., `session-provider.tsx`).

## Component Tree
```
ClientLayout (app-shell.tsx)                         ← modified: wraps ToastProvider
  └─ SessionProvider
      └─ ToastProvider                               ← NEW
          ├─ AppShell → {children}                   ← page content
          └─ <div fixed bottom-right z-50>           ← toast container
               └─ {toasts.map(t => (
                    <div key={t.id} animate-slide-in>
                      <span>{emoji}</span>
                      <p>{t.message}</p>
                      <button onClick={dismiss}>×</button>
                    </div>
                  ))}
```

## Data Flow
```
toast.success("xxx")
  → useToast().success calls context.dispatch({ type: "ADD", toast: {...} })
  → reducer appends toast to state.toasts[]
  → container re-renders, new toast slides in
  → useEffect starts 3s setTimeout
  → on timeout: dispatch({ type: "REMOVE", id })
  → mark toast as exiting → fade-out CSS animation
  → onAnimationEnd: actually filter from array (final cleanup)
```

### Manual dismiss
```
Click × → same REMOVE dispatch path → fade-out → remove
```

## State Management
- **Approach**: `useReducer` inside `ToastProvider`
- **Reducer**: pure function handling ADD/REMOVE actions
- **Context**: `React.createContext<{ dispatch: React.Dispatch<ToastAction> } | null>(null)`
- **Hook**: `useToast()` reads context, wraps dispatch into `.success()`, `.error()`, `.info()` methods
- **Timer management**: each toast manages its own `setTimeout` via `useEffect` with cleanup

## Animation
Pure CSS keyframes in `src/app/globals.css`:
```css
@keyframes toast-slide-in {
  from { transform: translateX(100%); opacity: 0; }
  to   { transform: translateX(0);    opacity: 1; }
}
@keyframes toast-fade-out {
  from { opacity: 1; }
  to   { opacity: 0; }
}
```

Toast item manages exit state internally:
- `show` state: renders with `animate-[toast-slide-in]`
- `!show` state: renders with `animate-[toast-fade-out]`, then `onAnimationEnd` calls `dispatch(REMOVE)` for real

## Visual Spec

| Property | Value |
|----------|-------|
| Position | `fixed bottom-4 right-4` |
| Width | `max-w-sm` (~384px) |
| Stack gap | `gap-2` (vertical) |
| z-index | `z-50` |
| Background | `bg-white shadow-lg rounded-lg border-l-4` |
| Left border | `green-500` (success) / `red-500` (error) / `blue-500` (info) |
| Icon | ✅ / ❌ / ℹ️ |
| Close button | top-right ×, `text-gray-400 hover:text-gray-600` |
| Animation duration | slide-in: 300ms, fade-out: 200ms |
