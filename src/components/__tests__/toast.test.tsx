import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, act, cleanup, fireEvent } from "@testing-library/react";
import { ToastProvider, useToast } from "@/components/toast";

// ── Test Harness ─────────────────────────────────────────

function TestTrigger({ message, type }: { message: string; type: "success" | "error" | "info" }) {
  const toast = useToast();
  return (
    <button onClick={() => toast[type](message)} data-testid="trigger">
      Show Toast
    </button>
  );
}

function renderToast(ui: React.ReactElement = <span data-testid="child">hello</span>) {
  return render(
    <ToastProvider>
      {ui}
    </ToastProvider>,
  );
}

// ── Tests ────────────────────────────────────────────────

describe("ToastProvider", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders children", () => {
    renderToast();
    expect(screen.getByTestId("child")).toBeInTheDocument();
  });

  it("renders the notification container with aria-live polite", () => {
    renderToast();
    const container = screen.getByLabelText("通知");
    expect(container).toBeInTheDocument();
    expect(container).toHaveAttribute("aria-live", "polite");
  });
});

describe("useToast", () => {
  afterEach(() => {
    cleanup();
  });

  it("throws when used outside ToastProvider", () => {
    function BadComponent() {
      useToast();
      return null;
    }
    expect(() => render(<BadComponent />)).toThrow(
      "useToast must be used within a ToastProvider",
    );
  });

  it("returns success, error, and info methods", () => {
    function Inspector() {
      const toast = useToast();
      return (
        <span data-testid="types">
          {typeof toast.success}|{typeof toast.error}|{typeof toast.info}
        </span>
      );
    }
    renderToast(<Inspector />);
    expect(screen.getByTestId("types")).toHaveTextContent(
      "function|function|function",
    );
  });
});

describe("Toast display — fake timers", () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("renders a success toast with green border", () => {
    renderToast(<TestTrigger message="操作成功" type="success" />);
    fireEvent.click(screen.getByTestId("trigger"));

    const toast = screen.getByRole("alert");
    expect(toast).toHaveTextContent("操作成功");
    expect(toast).toHaveClass("border-green-500");
    expect(toast).toHaveTextContent("✅");
  });

  it("renders an error toast with red border", () => {
    renderToast(<TestTrigger message="操作失败" type="error" />);
    fireEvent.click(screen.getByTestId("trigger"));

    const toast = screen.getByRole("alert");
    expect(toast).toHaveTextContent("操作失败");
    expect(toast).toHaveClass("border-red-500");
    expect(toast).toHaveTextContent("❌");
  });

  it("renders an info toast with blue border", () => {
    renderToast(<TestTrigger message="提示信息" type="info" />);
    fireEvent.click(screen.getByTestId("trigger"));

    const toast = screen.getByRole("alert");
    expect(toast).toHaveTextContent("提示信息");
    expect(toast).toHaveClass("border-blue-500");
    expect(toast).toHaveTextContent("ℹ️");
  });

  it("renders multiple toasts at the same time", () => {
    function MultiTrigger() {
      const toast = useToast();
      return (
        <>
          <button onClick={() => toast.success("Toast 1")} data-testid="t1">
            T1
          </button>
          <button onClick={() => toast.error("Toast 2")} data-testid="t2">
            T2
          </button>
          <button onClick={() => toast.info("Toast 3")} data-testid="t3">
            T3
          </button>
        </>
      );
    }
    renderToast(<MultiTrigger />);
    fireEvent.click(screen.getByTestId("t1"));
    fireEvent.click(screen.getByTestId("t2"));
    fireEvent.click(screen.getByTestId("t3"));

    const alerts = screen.getAllByRole("alert");
    expect(alerts).toHaveLength(3);
    expect(alerts[0]).toHaveTextContent("✅");
    expect(alerts[1]).toHaveTextContent("❌");
    expect(alerts[2]).toHaveTextContent("ℹ️");
  });

  it("has slide-in animation on mount", () => {
    renderToast(<TestTrigger message="Hello" type="info" />);
    fireEvent.click(screen.getByTestId("trigger"));

    const toast = screen.getByRole("alert");
    expect(toast.style.animation).toContain("toast-slide-in");
  });

  it("switches to fade-out animation after 3 seconds", () => {
    renderToast(<TestTrigger message="Fading" type="info" />);
    fireEvent.click(screen.getByTestId("trigger"));
    expect(screen.getByRole("alert")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(3100);
    });

    const toast = screen.getByRole("alert");
    expect(toast.style.animation).toContain("toast-fade-out");
  });

  it("removes toast from DOM after timeout plus fade-out delay", () => {
    renderToast(<TestTrigger message="Gone" type="success" />);
    fireEvent.click(screen.getByTestId("trigger"));

    // Trigger auto-dismiss timeout
    act(() => {
      vi.advanceTimersByTime(3100);
    });

    const toast = screen.getByRole("alert");
    expect(toast.style.animation).toContain("toast-fade-out");

    // Advance past the fade-out removal delay (200ms)
    act(() => {
      vi.advanceTimersByTime(250);
    });

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("removes toast on X button click after fade-out delay", () => {
    renderToast(<TestTrigger message="Dismiss me" type="error" />);
    fireEvent.click(screen.getByTestId("trigger"));
    expect(screen.getByRole("alert")).toBeInTheDocument();

    // Click the close button to trigger fade-out
    const closeButton = screen.getByLabelText("关闭通知");
    fireEvent.click(closeButton);

    const toast = screen.getByRole("alert");
    expect(toast.style.animation).toContain("toast-fade-out");

    // Advance past the fade-out removal delay (200ms)
    act(() => {
      vi.advanceTimersByTime(250);
    });

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("clears timeout on unmount without errors", () => {
    const { unmount } = renderToast(
      <TestTrigger message="Unmount test" type="info" />,
    );
    unmount();
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    // No error thrown means cleanup worked
  });
});
