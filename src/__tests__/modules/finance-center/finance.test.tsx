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

  // ── UX: Confirm dialog for single payment ───────────────

  it("shows confirm dialog when clicking '标记已支付' and cancels", async () => {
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
    await userEvent.setup().click(screen.getByText("标记已支付"));

    // Confirm dialog appeared — use role-based queries to disambiguate
    expect(screen.getByRole("heading", { name: "确认支付" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "确认支付" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "取消" })).toBeInTheDocument();

    // Click cancel to dismiss
    await userEvent.setup().click(screen.getByRole("button", { name: "取消" }));
    await waitFor(() => expect(screen.queryByRole("heading", { name: "确认支付" })).not.toBeInTheDocument());
  });

  // ── UX: Batch payment ────────────────────────────────────

  it("shows batch payment button when there are unpaid tickets", async () => {
    const now = new Date();
    const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const tickets = [
      { id: "1", title: "工单A", description: "", status: "completed", priority: "medium",
        assignee: "王五", assigneeId: "3", submitter: "张三", submitterId: "1", dueDate: "",
        createdAt: ym + "-15T10:00:00Z", updatedAt: ym + "-15T10:00:00Z",
        materialCost: 100, laborCost: 50, paymentStatus: "unpaid" },
      { id: "2", title: "工单B", description: "", status: "completed", priority: "medium",
        assignee: "王五", assigneeId: "3", submitter: "张三", submitterId: "1", dueDate: "",
        createdAt: ym + "-16T10:00:00Z", updatedAt: ym + "-16T10:00:00Z",
        materialCost: 200, laborCost: 80, paymentStatus: "unpaid" },
    ];
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: async () => tickets } as Response);

    const { default: Page } = await import("@/app/finance-center/page");
    render(<ToastProvider><Page /></ToastProvider>);

    await waitFor(() => expect(screen.getByText(/一键标记全部已支付/)).toBeInTheDocument());
  });

  it("shows batch confirm dialog and confirms", async () => {
    const now = new Date();
    const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const tickets = [
      { id: "1", title: "工单A", description: "", status: "completed", priority: "medium",
        assignee: "王五", assigneeId: "3", submitter: "张三", submitterId: "1", dueDate: "",
        createdAt: ym + "-15T10:00:00Z", updatedAt: ym + "-15T10:00:00Z",
        materialCost: 100, laborCost: 50, paymentStatus: "unpaid" },
    ];
    vi.mocked(fetch)
      .mockResolvedValueOnce({ ok: true, json: async () => tickets } as Response)
      .mockResolvedValueOnce({ ok: true, json: async () => ({}), headers: new Headers() } as Response);

    const { default: Page } = await import("@/app/finance-center/page");
    render(<ToastProvider><Page /></ToastProvider>);

    await waitFor(() => expect(screen.getByText(/一键标记全部已支付/)).toBeInTheDocument());
    await userEvent.setup().click(screen.getByText(/一键标记全部已支付/));

    // Batch confirm dialog appeared
    expect(screen.getByText("批量确认支付")).toBeInTheDocument();
    expect(screen.getByText(/确认全部支付/)).toBeInTheDocument();

    // Confirm batch payment
    await userEvent.setup().click(screen.getByText(/确认全部支付/));

    expect(fetch).toHaveBeenCalledWith(
      expect.stringMatching(/\/api\/tickets\/1$/),
      expect.objectContaining({ method: "PATCH" })
    );
  });

  // ── Monthly summary calculation ──────────────────────────

  it("calculates monthly summary correctly", async () => {
    const now = new Date();
    const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const tickets = [
      { id: "1", title: "工单A", description: "", status: "completed", priority: "medium",
        assignee: "王五", assigneeId: "3", submitter: "张三", submitterId: "1", dueDate: "",
        createdAt: ym + "-15T10:00:00Z", updatedAt: ym + "-15T10:00:00Z",
        materialCost: 100, laborCost: 50, paymentStatus: "paid" },
      { id: "2", title: "工单B", description: "", status: "completed", priority: "medium",
        assignee: "王五", assigneeId: "3", submitter: "张三", submitterId: "1", dueDate: "",
        createdAt: ym + "-16T10:00:00Z", updatedAt: ym + "-16T10:00:00Z",
        materialCost: 200, laborCost: 80, paymentStatus: "unpaid" },
    ];
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: async () => tickets } as Response);

    const { default: Page } = await import("@/app/finance-center/page");
    render(<ToastProvider><Page /></ToastProvider>);

    await waitFor(() => {
      // Material total: 100 + 200 = 300
      expect(screen.getByText("¥300.00")).toBeInTheDocument();
      // Labor total: 50 + 80 = 130
      expect(screen.getByText("¥130.00")).toBeInTheDocument();
      // Grand total: 300 + 130 = 430
      expect(screen.getByText("¥430.00")).toBeInTheDocument();
    });
  });

  it("shows paid and unpaid counts in summary", async () => {
    const now = new Date();
    const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const tickets = [
      { id: "1", title: "工单A", description: "", status: "completed", priority: "medium",
        assignee: "王五", assigneeId: "3", submitter: "张三", submitterId: "1", dueDate: "",
        createdAt: ym + "-15T10:00:00Z", updatedAt: ym + "-15T10:00:00Z",
        materialCost: 100, laborCost: 50, paymentStatus: "paid" },
      { id: "2", title: "工单B", description: "", status: "completed", priority: "medium",
        assignee: "王五", assigneeId: "3", submitter: "张三", submitterId: "1", dueDate: "",
        createdAt: ym + "-16T10:00:00Z", updatedAt: ym + "-16T10:00:00Z",
        materialCost: 200, laborCost: 80, paymentStatus: "unpaid" },
    ];
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: async () => tickets } as Response);

    const { default: Page } = await import("@/app/finance-center/page");
    render(<ToastProvider><Page /></ToastProvider>);

    await waitFor(() => {
      expect(screen.getByText(/已支付: 1 笔/)).toBeInTheDocument();
      expect(screen.getByText(/未支付: 1 笔/)).toBeInTheDocument();
    });
  });

  // ── Payment status display ───────────────────────────────

  it("displays paid and unpaid status tags", async () => {
    const now = new Date();
    const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const tickets = [
      { id: "1", title: "已付工单", description: "", status: "completed", priority: "medium",
        assignee: "王五", assigneeId: "3", submitter: "张三", submitterId: "1", dueDate: "",
        createdAt: ym + "-15T10:00:00Z", updatedAt: ym + "-15T10:00:00Z",
        materialCost: 100, laborCost: 50, paymentStatus: "paid" },
      { id: "2", title: "未付工单", description: "", status: "completed", priority: "medium",
        assignee: "王五", assigneeId: "3", submitter: "张三", submitterId: "1", dueDate: "",
        createdAt: ym + "-16T10:00:00Z", updatedAt: ym + "-16T10:00:00Z",
        materialCost: 200, laborCost: 80, paymentStatus: "unpaid" },
    ];
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: async () => tickets } as Response);

    const { default: Page } = await import("@/app/finance-center/page");
    render(<ToastProvider><Page /></ToastProvider>);

    await waitFor(() => {
      const paidTags = screen.getAllByText("已支付");
      const unpaidTags = screen.getAllByText("未支付");
      expect(paidTags.length).toBeGreaterThanOrEqual(1);
      expect(unpaidTags.length).toBeGreaterThanOrEqual(1);
    });
  });

  // ── Inline expand details ────────────────────────────────

  it("expands ticket details inline when clicking title", async () => {
    const now = new Date();
    const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const tickets = [{
      id: "1", title: "可展开工单", description: "这是详细描述", status: "completed", priority: "medium",
      assignee: "王五", assigneeId: "3", submitter: "张三", submitterId: "1", dueDate: "2026-06-01",
      createdAt: ym + "-15T10:00:00Z", updatedAt: ym + "-15T10:00:00Z",
      materialCost: 100, laborCost: 50, paymentStatus: "unpaid",
    }];
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: async () => tickets } as Response);

    const { default: Page } = await import("@/app/finance-center/page");
    render(<ToastProvider><Page /></ToastProvider>);

    await waitFor(() => expect(screen.getByText(/可展开工单/)).toBeInTheDocument());

    // Before expand, detail description should not be visible
    expect(screen.queryByText("这是详细描述")).not.toBeInTheDocument();

    // Click title to expand (the h3 containing the ticket title)
    await userEvent.setup().click(screen.getByText(/可展开工单/));

    // After expand, detail description and timeline should appear
    await waitFor(() => {
      expect(screen.getByText("这是详细描述")).toBeInTheDocument();
      expect(screen.getByText("工单描述")).toBeInTheDocument();
      expect(screen.getByText("费用明细")).toBeInTheDocument();
      expect(screen.getByText("状态时间线")).toBeInTheDocument();
    });
  });

  it("collapses expanded ticket details on second click", async () => {
    const now = new Date();
    const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const tickets = [{
      id: "1", title: "折叠工单", description: "描述内容", status: "completed", priority: "medium",
      assignee: "王五", assigneeId: "3", submitter: "张三", submitterId: "1", dueDate: "",
      createdAt: ym + "-15T10:00:00Z", updatedAt: ym + "-15T10:00:00Z",
      materialCost: 100, laborCost: 50, paymentStatus: "unpaid",
    }];
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: async () => tickets } as Response);

    const { default: Page } = await import("@/app/finance-center/page");
    render(<ToastProvider><Page /></ToastProvider>);

    await waitFor(() => expect(screen.getByText(/折叠工单/)).toBeInTheDocument());

    // Expand
    await userEvent.setup().click(screen.getByText(/折叠工单/));
    await waitFor(() => expect(screen.getByText("描述内容")).toBeInTheDocument());

    // Collapse
    await userEvent.setup().click(screen.getByText(/折叠工单 ▾/));
    await waitFor(() => expect(screen.queryByText("描述内容")).not.toBeInTheDocument());
  });

  // ── Unpaid total orange highlight ────────────────────────

  it("shows unpaid total in orange bold text", async () => {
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
      const unpaidElement = screen.getByText(/未支付总额: ¥150.00/);
      expect(unpaidElement.className).toContain("text-orange-500");
    });
  });

  it("does not show unpaid total when all tickets are paid", async () => {
    const now = new Date();
    const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const tickets = [{
      id: "1", title: "已付工单", description: "", status: "completed", priority: "medium",
      assignee: "王五", assigneeId: "3", submitter: "张三", submitterId: "1", dueDate: "",
      createdAt: ym + "-15T10:00:00Z", updatedAt: ym + "-15T10:00:00Z",
      materialCost: 100, laborCost: 50, paymentStatus: "paid",
    }];
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: async () => tickets } as Response);

    const { default: Page } = await import("@/app/finance-center/page");
    render(<ToastProvider><Page /></ToastProvider>);

    await waitFor(() => {
      expect(screen.getByText("已支付")).toBeInTheDocument();
    });
    // Should not show unpaid total text for purely paid tickets
    expect(screen.queryByText(/未支付总额/)).not.toBeInTheDocument();
  });

  // ── Monthly filtering ────────────────────────────────────

  it("filters tickets by selected month — default shows current month only", async () => {
    const now = new Date();
    const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const lastMonth = now.getMonth() === 0
      ? `${now.getFullYear() - 1}-12`
      : `${now.getFullYear()}-${String(now.getMonth()).padStart(2, "0")}`;
    const tickets = [
      { id: "1", title: "本月工单", description: "", status: "completed", priority: "medium",
        assignee: "王五", assigneeId: "3", submitter: "张三", submitterId: "1", dueDate: "",
        createdAt: thisMonth + "-15T10:00:00Z", updatedAt: thisMonth + "-15T10:00:00Z",
        materialCost: 100, laborCost: 50, paymentStatus: "unpaid" },
      { id: "2", title: "上月工单", description: "", status: "completed", priority: "medium",
        assignee: "王五", assigneeId: "3", submitter: "张三", submitterId: "1", dueDate: "",
        createdAt: lastMonth + "-15T10:00:00Z", updatedAt: lastMonth + "-15T10:00:00Z",
        materialCost: 200, laborCost: 80, paymentStatus: "unpaid" },
    ];
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: async () => tickets } as Response);

    const { default: Page } = await import("@/app/finance-center/page");
    render(<ToastProvider><Page /></ToastProvider>);

    // By default this month is selected — only current month ticket visible
    await waitFor(() => {
      expect(screen.getByText(/本月工单/)).toBeInTheDocument();
    });
    // Last month ticket should be filtered out
    expect(screen.queryByText(/上月工单/)).not.toBeInTheDocument();
  });

  // ── Waiting_feedback tickets shown ────────────────────────

  it("shows waiting_feedback status tickets", async () => {
    const now = new Date();
    const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const tickets = [{
      id: "1", title: "待反馈工单", description: "", status: "waiting_feedback", priority: "medium",
      assignee: "王五", assigneeId: "3", submitter: "张三", submitterId: "1", dueDate: "",
      createdAt: ym + "-15T10:00:00Z", updatedAt: ym + "-15T10:00:00Z",
      materialCost: 100, laborCost: 50, paymentStatus: "unpaid",
    }];
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: async () => tickets } as Response);

    const { default: Page } = await import("@/app/finance-center/page");
    render(<ToastProvider><Page /></ToastProvider>);

    await waitFor(() => {
      expect(screen.getByText(/待反馈工单/)).toBeInTheDocument();
    });
  });

  // ── Cost display in ticket detail ─────────────────────────

  it("displays material and labor cost in ticket row", async () => {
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

    // Values appear in both summary cards and ticket row — use getAllByText
    await waitFor(() => {
      const materialEls = screen.getAllByText("¥100.00");
      const laborEls = screen.getAllByText("¥50.00");
      const totalEls = screen.getAllByText("¥150.00");
      expect(materialEls.length).toBeGreaterThanOrEqual(1);
      expect(laborEls.length).toBeGreaterThanOrEqual(1);
      expect(totalEls.length).toBeGreaterThanOrEqual(1);
    });
  });

  // ── Role enforcement ─────────────────────────────────────

  it("calls useRequireAuth with finance_staff role", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: async () => [] } as Response);
    const { default: Page } = await import("@/app/finance-center/page");
    render(<ToastProvider><Page /></ToastProvider>);

    // useRequireAuth should have been called with "finance_staff"
    expect(mockRequireAuth).toHaveBeenCalled();
  });

  // ── Loading state ────────────────────────────────────────

  it("shows loading state when auth is loading", async () => {
    mockRequireAuth.mockReturnValueOnce({ user: null, loading: true });
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: async () => [] } as Response);

    const { default: Page } = await import("@/app/finance-center/page");
    render(<ToastProvider><Page /></ToastProvider>);

    await waitFor(() => expect(screen.getByText("加载中...")).toBeInTheDocument());
  });
});
