# Change: Public Toast Notification Component

## Goal
Create a universal Toast notification component (`ToastProvider` + `useToast()`) as the shared UX infrastructure layer. All downstream modules (dispatch-center, technician-portal, feedback-center, etc.) depend on this component for user feedback.

## Scope
- `src/components/toast.tsx` — single-file component: `ToastProvider`, `useToast()` hook, `ToastAPI` type
- Three methods: `toast.success(msg)`, `toast.error(msg)`, `toast.info(msg)`
- Toast display: bottom-right corner, auto-dismiss after 3 seconds, slide-in + fade-out animation
- Close button (×) to manually dismiss
- Support multiple concurrent toasts (stacked vertically)
- Emoji icons: ✅ success, ❌ error, ℹ️ info
- Integration: wrap `ToastProvider` in `src/components/app-shell.tsx`
- Animation: pure CSS `@keyframes` defined in `src/app/globals.css`
- Tests: `src/components/__tests__/toast.test.tsx` using vitest + @testing-library/react

## Out of Scope
- Toast position/layout customization (always bottom-right)
- Duration customization (always 3 seconds)
- Click-to-dismiss (only X button)
- Toast queuing / max-toast limit
- Action buttons inside toasts
- Progress bar indicator
- Sound effects

## Acceptance Criteria
- [ ] `const toast = useToast(); toast.success('test');` renders a toast
- [ ] `toast.error('msg')` and `toast.info('msg')` render correctly with respective styles
- [ ] Toast auto-dismisses after 3 seconds
- [ ] Clicking X button manually dismisses the toast
- [ ] Multiple concurrent toasts stack vertically without interfering
- [ ] Slide-in animation on appear, fade-out animation on dismiss
- [ ] Toast container fixed at bottom-right, does not affect page layout
- [ ] Component unmount cleans up all timers (no memory leaks)
- [ ] All tests pass with `npx vitest run`
