import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ToastProvider } from "@/components/toast";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

const mockUseSession = vi.fn();
const mockRequireAuth = vi.fn();
const authUser = { id: "3", username: "wangwu", role: "technician", displayName: "王五" };

vi.mock("@/components/session-provider", () => ({
  SessionProvider: ({ children }: { children: React.ReactNode }) => children,
  useSession: () => mockUseSession(),
  useRequireAuth: () => mockRequireAuth(),
}));

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => [] } as Response));
  mockUseSession.mockReturnValue({ user: authUser, loading: false, logout: vi.fn(), setUser: vi.fn() });
  mockRequireAuth.mockReturnValue({ user: authUser, loading: false });
});

describe("Module 5 — Technician Portal", () => {
  it("renders page title", async () => {
    const { default: Page } = await import("@/app/technician-portal/page");
    render(<ToastProvider><Page /></ToastProvider>);
    await waitFor(() => expect(screen.getByText(/王五/)).toBeInTheDocument());
  });

  it("shows empty state for no assigned tickets", async () => {
    const { default: Page } = await import("@/app/technician-portal/page");
    render(<ToastProvider><Page /></ToastProvider>);
    await waitFor(() => expect(screen.getByText("没有分配给你的工单")).toBeInTheDocument());
  });

  it("shows '接单' for dispatched tickets", async () => {
    const tickets = [{
      id: "1", title: "修理水管", description: "", status: "dispatched", priority: "high",
      assignee: "王五", assigneeId: "3", submitter: "张三", submitterId: "1", dueDate: "",
      createdAt: "2026-05-30T10:00:00Z", updatedAt: "2026-05-30T10:00:00Z",
      materialCost: 0, laborCost: 0, paymentStatus: "unpaid",
    }];
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: async () => tickets } as Response);
    const { default: Page } = await import("@/app/technician-portal/page");
    render(<ToastProvider><Page /></ToastProvider>);
    await waitFor(() => expect(screen.getByText("接单")).toBeInTheDocument());
  });

  it("shows '标记完成' for doing tickets", async () => {
    const tickets = [{
      id: "1", title: "修理水管", description: "", status: "doing", priority: "high",
      assignee: "王五", assigneeId: "3", submitter: "张三", submitterId: "1", dueDate: "",
      createdAt: "2026-05-30T10:00:00Z", updatedAt: "2026-05-30T10:00:00Z",
      materialCost: 0, laborCost: 0, paymentStatus: "unpaid",
    }];
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: async () => tickets } as Response);
    const { default: Page } = await import("@/app/technician-portal/page");
    render(<ToastProvider><Page /></ToastProvider>);
    await waitFor(() => expect(screen.getByText("标记完成")).toBeInTheDocument());
  });

  it("shows cost input after clicking '标记完成'", async () => {
    const tickets = [{
      id: "1", title: "修理水管", description: "", status: "doing", priority: "high",
      assignee: "王五", assigneeId: "3", submitter: "张三", submitterId: "1", dueDate: "",
      createdAt: "2026-05-30T10:00:00Z", updatedAt: "2026-05-30T10:00:00Z",
      materialCost: 0, laborCost: 0, paymentStatus: "unpaid",
    }];
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: async () => tickets } as Response);
    const { default: Page } = await import("@/app/technician-portal/page");
    render(<ToastProvider><Page /></ToastProvider>);

    await waitFor(() => expect(screen.getByText("标记完成")).toBeInTheDocument());
    await userEvent.setup().click(screen.getByText("标记完成"));

    expect(screen.getByText("确认完成")).toBeInTheDocument();
    expect(screen.getByText("取消")).toBeInTheDocument();
  });

  // ── Photo upload tests ──────────────────────────────────

  it("shows photo upload area for completed tickets", async () => {
    const tickets = [{
      id: "1", title: "已完工单", description: "", status: "completed", priority: "medium",
      assignee: "王五", assigneeId: "3", submitter: "张三", submitterId: "1", dueDate: "",
      createdAt: "2026-05-30T10:00:00Z", updatedAt: "2026-05-30T10:00:00Z",
      materialCost: 100, laborCost: 50, paymentStatus: "unpaid",
    }];
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: async () => tickets } as Response);
    const { default: Page } = await import("@/app/technician-portal/page");
    render(<ToastProvider><Page /></ToastProvider>);

    await waitFor(() => {
      expect(screen.getByText("维修前")).toBeInTheDocument();
      expect(screen.getByText("维修后")).toBeInTheDocument();
    });
  });

  it("shows photo upload buttons when no photos exist", async () => {
    const tickets = [{
      id: "1", title: "已完工单", description: "", status: "completed", priority: "medium",
      assignee: "王五", assigneeId: "3", submitter: "张三", submitterId: "1", dueDate: "",
      createdAt: "2026-05-30T10:00:00Z", updatedAt: "2026-05-30T10:00:00Z",
      materialCost: 100, laborCost: 50, paymentStatus: "unpaid",
    }];
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: async () => tickets } as Response);
    const { default: Page } = await import("@/app/technician-portal/page");
    render(<ToastProvider><Page /></ToastProvider>);

    await waitFor(() => {
      const uploadButtons = screen.getAllByText("上传照片");
      expect(uploadButtons.length).toBeGreaterThanOrEqual(2);
    });
  });

  it("shows photo thumbnails when photos exist", async () => {
    const tickets = [{
      id: "1", title: "已完工单", description: "", status: "completed", priority: "medium",
      assignee: "王五", assigneeId: "3", submitter: "张三", submitterId: "1", dueDate: "",
      createdAt: "2026-05-30T10:00:00Z", updatedAt: "2026-05-30T10:00:00Z",
      materialCost: 100, laborCost: 50, paymentStatus: "unpaid",
      beforePhoto: "data:image/png;base64,iVBORw0KGgo=",
      afterPhoto: "data:image/png;base64,AAAAB3NzaC1yc=",
    }];
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: async () => tickets } as Response);
    const { default: Page } = await import("@/app/technician-portal/page");
    render(<ToastProvider><Page /></ToastProvider>);

    await waitFor(() => {
      // Should show images instead of "上传照片" buttons
      const images = screen.getAllByRole("img");
      expect(images.length).toBeGreaterThanOrEqual(2);
    });
  });

  // ── Section tabs ───────────────────────────────────────

  it("renders section headers for 待处理, 进行中, 已完成", async () => {
    const tickets = [
      { id: "1", title: "待处理工单", description: "", status: "dispatched", priority: "high",
        assignee: "王五", assigneeId: "3", submitter: "张三", submitterId: "1", dueDate: "",
        createdAt: "2026-05-30T10:00:00Z", updatedAt: "2026-05-30T10:00:00Z",
        materialCost: 0, laborCost: 0, paymentStatus: "unpaid" },
      { id: "2", title: "进行中工单", description: "", status: "doing", priority: "high",
        assignee: "王五", assigneeId: "3", submitter: "张三", submitterId: "1", dueDate: "",
        createdAt: "2026-05-30T10:00:00Z", updatedAt: "2026-05-30T10:00:00Z",
        materialCost: 0, laborCost: 0, paymentStatus: "unpaid" },
      { id: "3", title: "已完工单", description: "", status: "completed", priority: "high",
        assignee: "王五", assigneeId: "3", submitter: "张三", submitterId: "1", dueDate: "",
        createdAt: "2026-05-30T10:00:00Z", updatedAt: "2026-05-30T10:00:00Z",
        materialCost: 100, laborCost: 50, paymentStatus: "unpaid" },
    ];
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: async () => tickets } as Response);
    const { default: Page } = await import("@/app/technician-portal/page");
    render(<ToastProvider><Page /></ToastProvider>);

    await waitFor(() => {
      const headers = screen.getAllByText("待处理");
      expect(headers.length).toBeGreaterThanOrEqual(1);
      const doingHeaders = screen.getAllByText("进行中");
      expect(doingHeaders.length).toBeGreaterThanOrEqual(1);
      const completedHeaders = screen.getAllByText("已完成");
      expect(completedHeaders.length).toBeGreaterThanOrEqual(1);
    });
  });
});
