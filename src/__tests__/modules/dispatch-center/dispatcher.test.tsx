import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ToastProvider } from "@/components/toast";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

const mockRequireAuth = vi.fn();
const authUser = { id: "2", username: "lisi", role: "dispatcher", displayName: "李四" };

vi.mock("@/components/session-provider", () => ({
  SessionProvider: ({ children }: { children: React.ReactNode }) => children,
  useSession: () => ({ user: authUser, loading: false, logout: vi.fn() }),
  useRequireAuth: () => mockRequireAuth(),
}));

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => [] } as Response));
  mockRequireAuth.mockReturnValue({ user: authUser, loading: false });
});

const completers = [{ id: "3", displayName: "王五" }];

describe("Module 4 — Dispatch Center", () => {
  it("renders page title", async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce({ ok: true, json: async () => [] } as Response)
      .mockResolvedValueOnce({ ok: true, json: async () => [] } as Response);

    const { default: Page } = await import("@/app/dispatch-center/page");
    render(<ToastProvider><Page /></ToastProvider>);
    await waitFor(() => expect(screen.getByText("调度员工作台")).toBeInTheDocument());
  });

  it("shows empty state for no pending tickets on pending tab", async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce({ ok: true, json: async () => [] } as Response)
      .mockResolvedValueOnce({ ok: true, json: async () => [] } as Response);

    const { default: Page } = await import("@/app/dispatch-center/page");
    render(<ToastProvider><Page /></ToastProvider>);
    await waitFor(() => expect(screen.getByText("没有待调度的工单")).toBeInTheDocument());
  });

  it("shows pending tickets with dispatch form", async () => {
    const tickets = [{
      id: "1", title: "空调不制冷", description: "", status: "submitted", priority: "medium",
      assignee: "", assigneeId: "", submitter: "张三", submitterId: "1", dueDate: "",
      createdAt: "2026-05-30T10:00:00Z", updatedAt: "2026-05-30T10:00:00Z",
      materialCost: 0, laborCost: 0, paymentStatus: "unpaid",
    }];
    vi.mocked(fetch)
      .mockResolvedValueOnce({ ok: true, json: async () => tickets } as Response)
      .mockResolvedValueOnce({ ok: true, json: async () => completers } as Response);

    const { default: Page } = await import("@/app/dispatch-center/page");
    render(<ToastProvider><Page /></ToastProvider>);
    await waitFor(() => {
      expect(screen.getByText("空调不制冷")).toBeInTheDocument();
      expect(screen.getByText("调度")).toBeInTheDocument();
    });
  });

  it("shows tabs with correct ticket counts", async () => {
    const tickets = [
      {
        id: "1", title: "待调度工单", description: "", status: "submitted", priority: "medium",
        assignee: "", assigneeId: "", submitter: "张三", submitterId: "1", dueDate: "",
        createdAt: "2026-05-30T10:00:00Z", updatedAt: "2026-05-30T10:00:00Z",
        materialCost: 0, laborCost: 0, paymentStatus: "unpaid",
      },
      {
        id: "2", title: "已调度工单", description: "", status: "dispatched", priority: "high",
        assignee: "王五", assigneeId: "3", submitter: "李四", submitterId: "2", dueDate: "2026-06-10",
        createdAt: "2026-05-28T10:00:00Z", updatedAt: "2026-05-29T10:00:00Z",
        materialCost: 0, laborCost: 0, paymentStatus: "unpaid",
      },
    ];
    vi.mocked(fetch)
      .mockResolvedValueOnce({ ok: true, json: async () => tickets } as Response)
      .mockResolvedValueOnce({ ok: true, json: async () => completers } as Response);

    const { default: Page } = await import("@/app/dispatch-center/page");
    render(<ToastProvider><Page /></ToastProvider>);
    await waitFor(() => {
      expect(screen.getByText("待调度 (1)")).toBeInTheDocument();
      expect(screen.getByText("已调度 (1)")).toBeInTheDocument();
    });
  });

  it("shows dispatched tickets with re-dispatch button on dispatched tab", async () => {
    const tickets = [{
      id: "2", title: "已调度工单", description: "", status: "dispatched", priority: "high",
      assignee: "王五", assigneeId: "3", submitter: "李四", submitterId: "2", dueDate: "2026-06-10",
      createdAt: "2026-05-28T10:00:00Z", updatedAt: "2026-05-29T10:00:00Z",
      materialCost: 0, laborCost: 0, paymentStatus: "unpaid",
    }];
    vi.mocked(fetch)
      .mockResolvedValueOnce({ ok: true, json: async () => tickets } as Response)
      .mockResolvedValueOnce({ ok: true, json: async () => completers } as Response);

    const { default: Page } = await import("@/app/dispatch-center/page");
    render(<ToastProvider><Page /></ToastProvider>);

    await waitFor(() => {
      expect(screen.getByText("已调度 (1)")).toBeInTheDocument();
    });

    // Switch to dispatched tab
    await userEvent.click(screen.getByText("已调度 (1)"));

    await waitFor(() => {
      expect(screen.getByText("已调度工单")).toBeInTheDocument();
      expect(screen.getByText("重新调度")).toBeInTheDocument();
    });
  });

  it("expands re-dispatch form when re-dispatch button is clicked", async () => {
    const tickets = [{
      id: "2", title: "已调度工单", description: "", status: "dispatched", priority: "high",
      assignee: "王五", assigneeId: "3", submitter: "李四", submitterId: "2", dueDate: "2026-06-10",
      createdAt: "2026-05-28T10:00:00Z", updatedAt: "2026-05-29T10:00:00Z",
      materialCost: 0, laborCost: 0, paymentStatus: "unpaid",
    }];
    vi.mocked(fetch)
      .mockResolvedValueOnce({ ok: true, json: async () => tickets } as Response)
      .mockResolvedValueOnce({ ok: true, json: async () => completers } as Response);

    const { default: Page } = await import("@/app/dispatch-center/page");
    render(<ToastProvider><Page /></ToastProvider>);

    await waitFor(() => {
      expect(screen.getByText("已调度 (1)")).toBeInTheDocument();
    });
    await userEvent.click(screen.getByText("已调度 (1)"));

    await waitFor(() => {
      expect(screen.getByText("重新调度")).toBeInTheDocument();
    });

    // Click re-dispatch button
    await userEvent.click(screen.getByText("重新调度"));

    await waitFor(() => {
      expect(screen.getByText("确认重新调度")).toBeInTheDocument();
      expect(screen.getByText("取消")).toBeInTheDocument();
    });
  });

  it("shows empty state for dispatched tab when no dispatched tickets", async () => {
    const tickets = [{
      id: "1", title: "待调度工单", description: "", status: "submitted", priority: "medium",
      assignee: "", assigneeId: "", submitter: "张三", submitterId: "1", dueDate: "",
      createdAt: "2026-05-30T10:00:00Z", updatedAt: "2026-05-30T10:00:00Z",
      materialCost: 0, laborCost: 0, paymentStatus: "unpaid",
    }];
    vi.mocked(fetch)
      .mockResolvedValueOnce({ ok: true, json: async () => tickets } as Response)
      .mockResolvedValueOnce({ ok: true, json: async () => completers } as Response);

    const { default: Page } = await import("@/app/dispatch-center/page");
    render(<ToastProvider><Page /></ToastProvider>);

    await waitFor(() => {
      expect(screen.getByText("已调度 (0)")).toBeInTheDocument();
    });

    await userEvent.click(screen.getByText("已调度 (0)"));

    await waitFor(() => {
      expect(screen.getByText("没有已调度的工单")).toBeInTheDocument();
    });
  });

  it("each ticket has independent form state", async () => {
    const tickets = [
      {
        id: "1", title: "工单A", description: "", status: "submitted", priority: "low",
        assignee: "", assigneeId: "", submitter: "张三", submitterId: "1", dueDate: "",
        createdAt: "2026-05-30T10:00:00Z", updatedAt: "2026-05-30T10:00:00Z",
        materialCost: 0, laborCost: 0, paymentStatus: "unpaid",
      },
      {
        id: "2", title: "工单B", description: "", status: "submitted", priority: "high",
        assignee: "", assigneeId: "", submitter: "李四", submitterId: "2", dueDate: "",
        createdAt: "2026-05-29T10:00:00Z", updatedAt: "2026-05-29T10:00:00Z",
        materialCost: 0, laborCost: 0, paymentStatus: "unpaid",
      },
    ];
    vi.mocked(fetch)
      .mockResolvedValueOnce({ ok: true, json: async () => tickets } as Response)
      .mockResolvedValueOnce({ ok: true, json: async () => completers } as Response);

    const { default: Page } = await import("@/app/dispatch-center/page");
    render(<ToastProvider><Page /></ToastProvider>);

    await waitFor(() => {
      expect(screen.getByText("工单A")).toBeInTheDocument();
      expect(screen.getByText("工单B")).toBeInTheDocument();
    });

    // Both tickets should have dispatch form with "调度" button
    const dispatchButtons = screen.getAllByText("调度");
    expect(dispatchButtons.length).toBe(2);
  });
});
