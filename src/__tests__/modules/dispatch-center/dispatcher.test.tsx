import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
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

describe("Module 4 — Dispatch Center", () => {
  it("renders page title", async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce({ ok: true, json: async () => [] } as Response)     // tickets
      .mockResolvedValueOnce({ ok: true, json: async () => [] } as Response);    // completers

    const { default: Page } = await import("@/app/dispatch-center/page");
    render(<ToastProvider><Page /></ToastProvider>);
    await waitFor(() => expect(screen.getByText("调度员工作台")).toBeInTheDocument());
  });

  it("shows empty state for no pending tickets", async () => {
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
    const completers = [{ id: "3", displayName: "王五" }];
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
});
