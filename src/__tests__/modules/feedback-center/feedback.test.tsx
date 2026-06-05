import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ToastProvider } from "@/components/toast";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

const mockRequireAuth = vi.fn();
const authUser = { id: "1", username: "zhangsan", role: "submitter", displayName: "张三" };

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

describe("Module 6 — Feedback Center", () => {
  it("renders page title", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: async () => [] } as Response);
    const { default: Page } = await import("@/app/feedback-center/page");
    render(<ToastProvider><Page /></ToastProvider>);
    await waitFor(() => expect(screen.getByText("反馈中心")).toBeInTheDocument());
  });

  it("shows empty state when no tickets awaiting feedback", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: async () => [] } as Response);
    const { default: Page } = await import("@/app/feedback-center/page");
    render(<ToastProvider><Page /></ToastProvider>);
    await waitFor(() => expect(screen.getByText("暂无待评价工单")).toBeInTheDocument());
  });

  it("shows ticket with '已解决' and '未解决' buttons", async () => {
    const tickets = [{
      id: "1", title: "修理完成", description: "", status: "waiting_feedback", priority: "medium",
      assignee: "王五", assigneeId: "3", submitter: "张三", submitterId: "1", dueDate: "",
      createdAt: "2026-05-30T10:00:00Z", updatedAt: "2026-05-30T10:00:00Z",
      materialCost: 100, laborCost: 50, paymentStatus: "unpaid",
    }];
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: async () => tickets } as Response);
    const { default: Page } = await import("@/app/feedback-center/page");
    render(<ToastProvider><Page /></ToastProvider>);
    await waitFor(() => {
      expect(screen.getByText("修理完成")).toBeInTheDocument();
      expect(screen.getByText("已解决")).toBeInTheDocument();
      expect(screen.getByText("未解决")).toBeInTheDocument();
    });
  });

  it("marks as completed when '已解决' is clicked", async () => {
    const tickets = [{
      id: "1", title: "修理完成", description: "", status: "waiting_feedback", priority: "medium",
      assignee: "王五", assigneeId: "3", submitter: "张三", submitterId: "1", dueDate: "",
      createdAt: "2026-05-30T10:00:00Z", updatedAt: "2026-05-30T10:00:00Z",
      materialCost: 100, laborCost: 50, paymentStatus: "unpaid",
    }];
    vi.mocked(fetch)
      .mockResolvedValueOnce({ ok: true, json: async () => tickets } as Response)
      .mockResolvedValueOnce({ ok: true, json: async () => ({}), headers: new Headers() } as Response);

    const { default: Page } = await import("@/app/feedback-center/page");
    render(<ToastProvider><Page /></ToastProvider>);

    await waitFor(() => expect(screen.getByText("未解决")).toBeInTheDocument());
    await userEvent.setup().click(screen.getByRole("button", { name: "确认已解决" }));

    expect(fetch).toHaveBeenNthCalledWith(
      2,
      expect.stringMatching(/\/api\/tickets\/1$/),
      expect.objectContaining({ method: "PATCH" })
    );
  });
});
