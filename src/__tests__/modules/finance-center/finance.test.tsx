import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ToastProvider } from "@/components/toast";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

const mockRequireAuth = vi.fn();
const authUser = { id: "4", username: "zhaoliu", role: "finance_staff", displayName: "赵六" };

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

describe("Module 7 — Finance Center", () => {
  it("renders page title", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: async () => [] } as Response);
    const { default: Page } = await import("@/app/finance-center/page");
    render(<ToastProvider><Page /></ToastProvider>);
    await waitFor(() => expect(screen.getByText("财务中心")).toBeInTheDocument());
  });

  it("shows empty state with no completed tickets", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: async () => [] } as Response);
    const { default: Page } = await import("@/app/finance-center/page");
    render(<ToastProvider><Page /></ToastProvider>);
    await waitFor(() => expect(screen.getByText(/没有已完成的工单/)).toBeInTheDocument());
  });

  it("shows monthly summary cards for done tickets", async () => {
    const now = new Date();
    const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const tickets = [{
      id: "1", title: "完成工单", description: "", status: "completed", priority: "medium",
      assignee: "王五", assigneeId: "3", submitter: "张三", submitterId: "1", dueDate: "",
      createdAt: ym + "-15T10:00:00Z", updatedAt: ym + "-15T10:00:00Z",
      materialCost: 100, laborCost: 50, paymentStatus: "unpaid",
    }];
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: async () => tickets } as Response);
    const { default: Page } = await import("@/app/finance-center/page");
    render(<ToastProvider><Page /></ToastProvider>);
    await waitFor(() => {
      expect(screen.getByText("材料费用")).toBeInTheDocument();
      expect(screen.getByText("人工费用")).toBeInTheDocument();
      expect(screen.getByText("费用总计")).toBeInTheDocument();
    });
  });

  it("shows mark as paid button for unpaid tickets", async () => {
    const now = new Date();
    const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const tickets = [{
      id: "1", title: "完成工单", description: "", status: "completed", priority: "medium",
      assignee: "王五", assigneeId: "3", submitter: "张三", submitterId: "1", dueDate: "",
      createdAt: ym + "-15T10:00:00Z", updatedAt: ym + "-15T10:00:00Z",
      materialCost: 100, laborCost: 50, paymentStatus: "unpaid",
    }];
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: async () => tickets } as Response);
    const { default: Page } = await import("@/app/finance-center/page");
    render(<ToastProvider><Page /></ToastProvider>);
    await waitFor(() => expect(screen.getByText("标记已支付")).toBeInTheDocument());
  });

  it("marks ticket as paid", async () => {
    const now = new Date();
    const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const tickets = [{
      id: "1", title: "完成工单", description: "", status: "completed", priority: "medium",
      assignee: "王五", assigneeId: "3", submitter: "张三", submitterId: "1", dueDate: "",
      createdAt: ym + "-15T10:00:00Z", updatedAt: ym + "-15T10:00:00Z",
      materialCost: 100, laborCost: 50, paymentStatus: "unpaid",
    }];
    vi.mocked(fetch)
      .mockResolvedValueOnce({ ok: true, json: async () => tickets } as Response)
      .mockResolvedValueOnce({ ok: true, json: async () => ({}), headers: new Headers() } as Response);

    const { default: Page } = await import("@/app/finance-center/page");
    render(<ToastProvider><Page /></ToastProvider>);

    await waitFor(() => expect(screen.getByText("标记已支付")).toBeInTheDocument());
    // Click "标记已支付" opens the confirmation dialog
    await userEvent.setup().click(screen.getByText("标记已支付"));
    // Click "确认支付" in the dialog to execute
    await userEvent.setup().click(screen.getByRole("button", { name: "确认支付" }));

    expect(fetch).toHaveBeenCalledWith(
      expect.stringMatching(/\/api\/tickets\/1$/),
      expect.objectContaining({ method: "PATCH" })
    );
  });
});
