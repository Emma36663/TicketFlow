import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ToastProvider } from "@/components/toast";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

const mockRequireAuth = vi.fn();
const authUser = {
  id: "1",
  username: "zhangsan",
  role: "resident",
  displayName: "张三",
};

vi.mock("@/components/session-provider", () => ({
  SessionProvider: ({ children }: { children: React.ReactNode }) => children,
  useSession: () => ({ user: authUser, loading: false, logout: vi.fn() }),
  useRequireAuth: () => mockRequireAuth(),
}));

// Mock @radix-ui/react-dialog to render inline (no portals) for testability
vi.mock("@radix-ui/react-dialog", () => ({
  Root: ({
    children,
    open,
  }: {
    children: React.ReactNode;
    open: boolean;
  }) => {
    if (!open) return null;
    return <div data-testid="dialog-root">{children}</div>;
  },
  Portal: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  Overlay: ({ className }: { className?: string }) => (
    <div data-testid="dialog-overlay" className={className} />
  ),
  Content: ({
    children,
    ...props
  }: {
    children: React.ReactNode;
    [key: string]: unknown;
  }) => (
    <div data-testid="dialog-content" {...props}>
      {children}
    </div>
  ),
  Title: ({
    children,
    ...props
  }: {
    children: React.ReactNode;
    [key: string]: unknown;
  }) => <h2 {...props}>{children}</h2>,
  Description: ({
    children,
    ...props
  }: {
    children: React.ReactNode;
    [key: string]: unknown;
  }) => <p {...props}>{children}</p>,
  Close: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({ ok: true, json: async () => [] } as Response)
  );
  mockRequireAuth.mockReturnValue({ user: authUser, loading: false });
});

describe("Module 6 — Feedback Center", () => {
  it("renders page title", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => [],
    } as Response);
    const { default: Page } = await import("@/app/feedback-center/page");
    render(
      <ToastProvider>
        <Page />
      </ToastProvider>
    );
    await waitFor(() =>
      expect(screen.getByText("反馈中心")).toBeInTheDocument()
    );
  });

  it("shows empty state when no tickets awaiting feedback", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => [],
    } as Response);
    const { default: Page } = await import("@/app/feedback-center/page");
    render(
      <ToastProvider>
        <Page />
      </ToastProvider>
    );
    await waitFor(() =>
      expect(screen.getByText("暂无待评价工单")).toBeInTheDocument()
    );
  });

  it("shows ticket with '已解决' and '未解决' buttons", async () => {
    const tickets = [
      {
        id: "1",
        title: "修理完成",
        description: "",
        status: "waiting_feedback",
        priority: "medium",
        assignee: "王五",
        assigneeId: "3",
        submitter: "张三",
        submitterId: "1",
        dueDate: "",
        createdAt: "2026-05-30T10:00:00Z",
        updatedAt: "2026-05-30T10:00:00Z",
        materialCost: 100,
        laborCost: 50,
        paymentStatus: "unpaid",
      },
    ];
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => tickets,
    } as Response);
    const { default: Page } = await import("@/app/feedback-center/page");
    render(
      <ToastProvider>
        <Page />
      </ToastProvider>
    );
    await waitFor(() => {
      expect(screen.getByText("修理完成")).toBeInTheDocument();
      expect(screen.getByText("已解决")).toBeInTheDocument();
      expect(screen.getByText("未解决")).toBeInTheDocument();
    });
  });

  it("shows confirmation dialog and submits when confirmed", async () => {
    const tickets = [
      {
        id: "1",
        title: "修理完成",
        description: "",
        status: "waiting_feedback",
        priority: "medium",
        assignee: "王五",
        assigneeId: "3",
        submitter: "张三",
        submitterId: "1",
        dueDate: "",
        createdAt: "2026-05-30T10:00:00Z",
        updatedAt: "2026-05-30T10:00:00Z",
        materialCost: 100,
        laborCost: 50,
        paymentStatus: "unpaid",
      },
    ];
    vi.mocked(fetch)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => tickets,
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({}),
        headers: new Headers(),
      } as Response);

    const { default: Page } = await import("@/app/feedback-center/page");
    render(
      <ToastProvider>
        <Page />
      </ToastProvider>
    );

    await waitFor(() =>
      expect(screen.getByText("未解决")).toBeInTheDocument()
    );

    // Click "确认已解决" — should open confirmation dialog
    await userEvent
      .setup()
      .click(screen.getByRole("button", { name: "确认已解决" }));

    // Dialog should be visible with confirmation message
    await waitFor(() => {
      expect(screen.getByTestId("dialog-root")).toBeInTheDocument();
      expect(screen.getByText("确认工单已解决？")).toBeInTheDocument();
    });

    // Click "确认" in the dialog
    await userEvent.setup().click(screen.getByText("确认"));

    // Should now make the PATCH request
    expect(fetch).toHaveBeenNthCalledWith(
      2,
      expect.stringMatching(/\/api\/tickets\/1$/),
      expect.objectContaining({ method: "PATCH" })
    );
  });

  it("shows '查看全部' link pointing to ticket-center", async () => {
    const allTickets = [
      {
        id: "1",
        title: "修理完成",
        description: "",
        status: "completed" as const,
        priority: "medium",
        assignee: "王五",
        assigneeId: "3",
        submitter: "张三",
        submitterId: "1",
        dueDate: "",
        createdAt: "2026-05-30T10:00:00Z",
        updatedAt: "2026-05-30T12:00:00Z",
        materialCost: 100,
        laborCost: 50,
        paymentStatus: "unpaid",
        feedback: "很好",
        satisfied: true,
      },
      {
        id: "2",
        title: "待确认工单",
        description: "",
        status: "waiting_feedback" as const,
        priority: "medium",
        assignee: "王五",
        assigneeId: "3",
        submitter: "张三",
        submitterId: "1",
        dueDate: "",
        createdAt: "2026-05-30T10:00:00Z",
        updatedAt: "2026-05-30T12:00:00Z",
        materialCost: 0,
        laborCost: 0,
        paymentStatus: "unpaid",
      },
    ];
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => allTickets,
    } as Response);

    const { default: Page } = await import("@/app/feedback-center/page");
    render(
      <ToastProvider>
        <Page />
      </ToastProvider>
    );

    await waitFor(() => {
      const link = screen.getByText("查看全部 →");
      expect(link).toBeInTheDocument();
      expect(link.closest("a")).toHaveAttribute("href", "/ticket-center");
    });
  });

  it("shows '维修人员处理中' for returned tickets (doing + satisfied===false)", async () => {
    const allTickets = [
      {
        id: "1",
        title: "需返修工单",
        description: "",
        status: "doing" as const,
        priority: "high",
        assignee: "王五",
        assigneeId: "3",
        submitter: "张三",
        submitterId: "1",
        dueDate: "",
        createdAt: "2026-05-30T10:00:00Z",
        updatedAt: "2026-05-30T12:00:00Z",
        materialCost: 0,
        laborCost: 0,
        paymentStatus: "unpaid",
        satisfied: false,
      },
    ];
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => allTickets,
    } as Response);

    const { default: Page } = await import("@/app/feedback-center/page");
    render(
      <ToastProvider>
        <Page />
      </ToastProvider>
    );

    await waitFor(() => {
      // Should show the returned ticket section
      expect(screen.getByText("需返修工单")).toBeInTheDocument();
      // Should show the processing label
      const labels = screen.getAllByText("维修人员处理中");
      expect(labels.length).toBeGreaterThanOrEqual(1);
    });
  });
});
