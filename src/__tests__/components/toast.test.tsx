import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ToastProvider, useToast } from "@/components/toast";

// ── Test Helpers ──────────────────────────────────────────

/**
 * Renders a button that triggers a single toast of the given type/message
 * when clicked.  Requires a ToastProvider ancestor.
 */
function ToastTrigger({
  action,
  message,
}: {
  action: "success" | "error" | "info";
  message: string;
}) {
  const toast = useToast();
  return (
    <button onClick={() => toast[action](message)}>
      触发-{message}
    </button>
  );
}

/**
 * Renders a button that triggers multiple toasts at once when clicked.
 * Requires a ToastProvider ancestor.
 */
function MultiToastTrigger({
  toasts,
}: {
  toasts: Array<{ action: "success" | "error" | "info"; message: string }>;
}) {
  const toast = useToast();
  return (
    <button onClick={() => toasts.forEach((t) => toast[t.action](t.message))}>
      触发多个
    </button>
  );
}

/**
 * Dispatch a bubbling animationend event that React's synthetic event
 * system will recognize and route to onAnimationEnd handlers.
 *
 * React listens for native AnimationEvent at the root delegate, not
 * plain Event, so we must construct the correct event type.
 */
function dispatchAnimationEnd(element: HTMLElement) {
  const event = new AnimationEvent("animationend", {
    bubbles: true,
    cancelable: true,
    animationName: "toast-fade-out",
    elapsedTime: 0.2,
    pseudoElement: "",
  });
  element.dispatchEvent(event);
}

// ── Tests ─────────────────────────────────────────────────

describe("Toast", () => {
  beforeEach(() => {
    const counter = { value: 0 };
    // The component uses crypto.randomUUID() for toast IDs.
    // Stub it so we get predictable IDs in jsdom.
    vi.spyOn(crypto, "randomUUID").mockImplementation(
      () => `test-uuid-${++counter.value}`
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // ── 1. Render via success / error / info ─────────────────

  it("renders success toast with correct icon text", async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <ToastTrigger action="success" message="操作成功" />
      </ToastProvider>
    );

    await user.click(screen.getByText("触发-操作成功"));

    const toast = screen.getByRole("alert");
    expect(toast).toBeInTheDocument();
    expect(toast).toHaveTextContent("✅");
    expect(toast).toHaveTextContent("操作成功");
  });

  it("renders error toast with correct icon text", async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <ToastTrigger action="error" message="操作失败" />
      </ToastProvider>
    );

    await user.click(screen.getByText("触发-操作失败"));

    const toast = screen.getByRole("alert");
    expect(toast).toBeInTheDocument();
    expect(toast).toHaveTextContent("❌");
    expect(toast).toHaveTextContent("操作失败");
  });

  it("renders info toast with correct icon text", async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <ToastTrigger action="info" message="提示信息" />
      </ToastProvider>
    );

    await user.click(screen.getByText("触发-提示信息"));

    const toast = screen.getByRole("alert");
    expect(toast).toBeInTheDocument();
    expect(toast).toHaveTextContent("ℹ️");
    expect(toast).toHaveTextContent("提示信息");
  });

  // ── 2. Manual dismiss via X (close) button ───────────────

  it("manually dismisses toast via close button", async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <ToastTrigger action="success" message="手动关闭" />
      </ToastProvider>
    );

    await user.click(screen.getByText("触发-手动关闭"));
    expect(screen.getByText("手动关闭")).toBeInTheDocument();

    // Click the close button (×) which calls setVisible(false)
    const closeButton = screen.getByRole("button", { name: "关闭通知" });
    await user.click(closeButton);

    // After close: visible=false, animation="toast-fade-out"
    // Verify the state transition happened
    const toast = screen.getByRole("alert");
    expect(toast.style.animation).toContain("toast-fade-out");

    // Simulate animationend to trigger onAnimationEnd -> onRemove
    act(() => {
      dispatchAnimationEnd(toast);
    });

    expect(screen.queryByText("手动关闭")).not.toBeInTheDocument();
  });

  // ── 3. Multiple concurrent toasts stack ──────────────────

  it("stacks multiple concurrent toasts", async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <MultiToastTrigger
          toasts={[
            { action: "success", message: "第一条消息" },
            { action: "error", message: "第二条消息" },
            { action: "info", message: "第三条消息" },
          ]}
        />
      </ToastProvider>
    );

    await user.click(screen.getByText("触发多个"));

    const alerts = screen.getAllByRole("alert");
    expect(alerts).toHaveLength(3);
    expect(screen.getByText("第一条消息")).toBeInTheDocument();
    expect(screen.getByText("第二条消息")).toBeInTheDocument();
    expect(screen.getByText("第三条消息")).toBeInTheDocument();
  });

  // ── 4. Error when used outside ToastProvider ──────────────

  it("throws error when useToast used outside ToastProvider", () => {
    function BadComponent() {
      useToast();
      return <div>不应该渲染</div>;
    }

    expect(() => render(<BadComponent />)).toThrow(
      "useToast must be used within a ToastProvider"
    );
  });

  // ── 5. Container accessibility attributes ────────────────

  it("renders container with correct aria attributes", async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <ToastTrigger action="success" message="测试消息" />
      </ToastProvider>
    );

    await user.click(screen.getByText("触发-测试消息"));

    const container = screen.getByLabelText("通知");
    expect(container).toHaveAttribute("aria-live", "polite");
  });

  // ── 6. Auto-dismiss after 3 seconds ──────────────────────
  //
  // Placed last because vi.useFakeTimers() changes global timer
  // behaviour.  vi.useRealTimers() is called at the end.
  //
  // The test verifies two things:
  //   1. After 3000ms the toast transitions to fade-out state
  //      (proof the auto-dismiss timer fired).
  //   2. When animationend fires, the toast is removed from DOM.

  it("auto-dismisses toast after 3 seconds", () => {
    vi.useFakeTimers();

    render(
      <ToastProvider>
        <ToastTrigger action="success" message="自动关闭" />
      </ToastProvider>
    );

    // Trigger toast via direct click wrapped in act.
    // Avoid userEvent.setup — its internal async machinery hangs
    // when combined with fake timers.
    act(() => {
      screen.getByText("触发-自动关闭").click();
    });

    expect(screen.getByText("自动关闭")).toBeInTheDocument();

    // Advance past the 3000ms setTimeout that calls setVisible(false).
    // The component re-renders with the fade-out animation style.
    act(() => {
      vi.advanceTimersByTime(3000);
    });

    const toast = screen.getByRole("alert");
    expect(toast.style.animation).toContain("toast-fade-out");

    // Simulate animationend so onRemove dispatches REMOVE
    act(() => {
      dispatchAnimationEnd(toast);
    });

    expect(screen.queryByText("自动关闭")).not.toBeInTheDocument();

    vi.useRealTimers();
  });
});
