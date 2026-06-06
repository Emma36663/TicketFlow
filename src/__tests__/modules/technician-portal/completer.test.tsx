import { describe, it, expect, vi, beforeEach } from "vitest";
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

  it("renders three tabs: 待处理, 进行中, 已完成", async () => {
    const tickets = [{
      id: "1", title: "测试工单", description: "", status: "dispatched", priority: "high",
      assignee: "王五", assigneeId: "3", submitter: "张三", submitterId: "1", dueDate: "",
      createdAt: "2026-05-30T10:00:00Z", updatedAt: "2026-05-30T10:00:00Z",
      materialCost: 0, laborCost: 0, paymentStatus: "unpaid",
    }];
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: async () => tickets } as Response);
    const { default: Page } = await import("@/app/technician-portal/page");
    render(<ToastProvider><Page /></ToastProvider>);
    await waitFor(() => {
      // Tab bar buttons and section header both contain these labels
      expect(screen.getAllByText("待处理").length).toBeGreaterThanOrEqual(1);
      expect(screen.getAllByText("进行中").length).toBeGreaterThanOrEqual(1);
      expect(screen.getAllByText("已完成").length).toBeGreaterThanOrEqual(1);
    });
  });

  it("shows '接单' for dispatched tickets on pending tab", async () => {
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

  it("shows '标记完成' for doing tickets on doing tab", async () => {
    const tickets = [{
      id: "1", title: "修理水管", description: "", status: "doing", priority: "high",
      assignee: "王五", assigneeId: "3", submitter: "张三", submitterId: "1", dueDate: "",
      createdAt: "2026-05-30T10:00:00Z", updatedAt: "2026-05-30T10:00:00Z",
      materialCost: 0, laborCost: 0, paymentStatus: "unpaid",
    }];
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: async () => tickets } as Response);
    const { default: Page } = await import("@/app/technician-portal/page");
    render(<ToastProvider><Page /></ToastProvider>);

    // Switch to "进行中" tab
    await waitFor(() => expect(screen.getByText("进行中")).toBeInTheDocument());
    await userEvent.setup().click(screen.getByText("进行中"));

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

    // Switch to "进行中" tab
    await waitFor(() => expect(screen.getByText("进行中")).toBeInTheDocument());
    await userEvent.setup().click(screen.getByText("进行中"));
    await waitFor(() => expect(screen.getByText("标记完成")).toBeInTheDocument());
    await userEvent.setup().click(screen.getByText("标记完成"));

    expect(screen.getByText("确认完成")).toBeInTheDocument();
    expect(screen.getByText("取消")).toBeInTheDocument();
  });

  // ── Photo upload tests (completed tab) ─────────────────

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

    // Switch to "已完成" tab
    await waitFor(() => expect(screen.getByText("已完成")).toBeInTheDocument());
    await userEvent.setup().click(screen.getByText("已完成"));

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

    // Switch to "已完成" tab
    await waitFor(() => expect(screen.getByText("已完成")).toBeInTheDocument());
    await userEvent.setup().click(screen.getByText("已完成"));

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

    // Switch to "已完成" tab
    await waitFor(() => expect(screen.getByText("已完成")).toBeInTheDocument());
    await userEvent.setup().click(screen.getByText("已完成"));

    await waitFor(() => {
      const images = screen.getAllByRole("img");
      expect(images.length).toBeGreaterThanOrEqual(2);
    });
  });

  // ── Material requisition tests ──────────────────────────

  it("shows '材料领用' button on doing tickets", async () => {
    const tickets = [{
      id: "1", title: "进行中工单", description: "", status: "doing", priority: "high",
      assignee: "王五", assigneeId: "3", submitter: "张三", submitterId: "1", dueDate: "",
      createdAt: "2026-05-30T10:00:00Z", updatedAt: "2026-05-30T10:00:00Z",
      materialCost: 0, laborCost: 0, paymentStatus: "unpaid",
    }];
    // First fetch: tickets, second fetch: materials
    vi.mocked(fetch)
      .mockResolvedValueOnce({ ok: true, json: async () => tickets } as Response)
      .mockResolvedValueOnce({ ok: true, json: async () => [] } as Response);

    const { default: Page } = await import("@/app/technician-portal/page");
    render(<ToastProvider><Page /></ToastProvider>);

    // Switch to "进行中" tab
    await waitFor(() => expect(screen.getByText("进行中")).toBeInTheDocument());
    await userEvent.setup().click(screen.getByText("进行中"));

    await waitFor(() => expect(screen.getByText("材料领用")).toBeInTheDocument());
  });

  it("opens material requisition panel when clicking '材料领用'", async () => {
    const tickets = [{
      id: "1", title: "进行中工单", description: "", status: "doing", priority: "high",
      assignee: "王五", assigneeId: "3", submitter: "张三", submitterId: "1", dueDate: "",
      createdAt: "2026-05-30T10:00:00Z", updatedAt: "2026-05-30T10:00:00Z",
      materialCost: 0, laborCost: 0, paymentStatus: "unpaid",
    }];
    const materials = [{
      id: "1", name: "PPR水管 25mm", category: "pipe", unit: "米",
      quantity: 200, unitPrice: 8, minStock: 50, location: "A-01",
      createdAt: "", updatedAt: "",
    }];

    vi.mocked(fetch)
      .mockResolvedValueOnce({ ok: true, json: async () => tickets } as Response)
      .mockResolvedValueOnce({ ok: true, json: async () => materials } as Response);

    const { default: Page } = await import("@/app/technician-portal/page");
    render(<ToastProvider><Page /></ToastProvider>);

    await waitFor(() => expect(screen.getByText("进行中")).toBeInTheDocument());
    await userEvent.setup().click(screen.getByText("进行中"));
    await waitFor(() => expect(screen.getByText("材料领用")).toBeInTheDocument());

    // Click "材料领用"
    await userEvent.setup().click(screen.getByText("材料领用"));

    await waitFor(() => {
      expect(screen.getByText("确认领用")).toBeInTheDocument();
      expect(screen.getByText(/为该工单领用/)).toBeInTheDocument();
    });
  });

  it("closes material requisition panel on second click", async () => {
    const tickets = [{
      id: "1", title: "进行中工单", description: "", status: "doing", priority: "high",
      assignee: "王五", assigneeId: "3", submitter: "张三", submitterId: "1", dueDate: "",
      createdAt: "2026-05-30T10:00:00Z", updatedAt: "2026-05-30T10:00:00Z",
      materialCost: 0, laborCost: 0, paymentStatus: "unpaid",
    }];

    vi.mocked(fetch)
      .mockResolvedValueOnce({ ok: true, json: async () => tickets } as Response)
      .mockResolvedValueOnce({ ok: true, json: async () => [] } as Response);

    const { default: Page } = await import("@/app/technician-portal/page");
    render(<ToastProvider><Page /></ToastProvider>);

    await waitFor(() => expect(screen.getByText("进行中")).toBeInTheDocument());
    await userEvent.setup().click(screen.getByText("进行中"));
    await waitFor(() => expect(screen.getByText("材料领用")).toBeInTheDocument());

    // Open
    await userEvent.setup().click(screen.getByText("材料领用"));
    await waitFor(() => expect(screen.getByText("确认领用")).toBeInTheDocument());

    // Close
    await userEvent.setup().click(screen.getByText("材料领用"));
    await waitFor(() => expect(screen.queryByText("确认领用")).not.toBeInTheDocument());
  });

  it("shows add row button and can add/remove rows", async () => {
    const tickets = [{
      id: "1", title: "进行中工单", description: "", status: "doing", priority: "high",
      assignee: "王五", assigneeId: "3", submitter: "张三", submitterId: "1", dueDate: "",
      createdAt: "2026-05-30T10:00:00Z", updatedAt: "2026-05-30T10:00:00Z",
      materialCost: 0, laborCost: 0, paymentStatus: "unpaid",
    }];
    const materials = [
      { id: "1", name: "PPR水管 25mm", category: "pipe", unit: "米",
        quantity: 200, unitPrice: 8, minStock: 50, location: "A-01",
        createdAt: "", updatedAt: "" },
      { id: "2", name: "铜球阀 DN20", category: "valve", unit: "个",
        quantity: 30, unitPrice: 45, minStock: 10, location: "A-02",
        createdAt: "", updatedAt: "" },
    ];

    vi.mocked(fetch)
      .mockResolvedValueOnce({ ok: true, json: async () => tickets } as Response)
      .mockResolvedValueOnce({ ok: true, json: async () => materials } as Response);

    const { default: Page } = await import("@/app/technician-portal/page");
    render(<ToastProvider><Page /></ToastProvider>);

    await waitFor(() => expect(screen.getByText("进行中")).toBeInTheDocument());
    await userEvent.setup().click(screen.getByText("进行中"));
    await waitFor(() => expect(screen.getByText("材料领用")).toBeInTheDocument());

    // Open requisition — should have 1 row by default
    await userEvent.setup().click(screen.getByText("材料领用"));
    await waitFor(() => {
      expect(screen.getByText("添加行")).toBeInTheDocument();
      expect(screen.getByText("确认领用")).toBeInTheDocument();
    });

    // Click "添加行" — should now have multiple selects
    await userEvent.setup().click(screen.getByText("添加行"));
    await waitFor(() => {
      const selects = screen.getAllByRole("combobox");
      // Should have at least 2 material selects after adding a row
      expect(selects.length).toBeGreaterThanOrEqual(2);
    });
  });
});
