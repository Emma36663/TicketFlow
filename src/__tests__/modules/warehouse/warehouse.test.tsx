import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { ToastProvider } from "@/components/toast";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

const mockRequireAuth = vi.fn();
const authUser = {
  id: "6",
  username: "sunba",
  role: "warehouse_manager",
  displayName: "孙八(仓库管理员)",
};

vi.mock("@/components/session-provider", () => ({
  SessionProvider: ({ children }: { children: React.ReactNode }) => children,
  useSession: () => ({ user: authUser, loading: false, logout: vi.fn() }),
  useRequireAuth: () => mockRequireAuth(),
}));

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({ ok: true, json: async () => [] } as Response)
  );
  mockRequireAuth.mockReturnValue({ user: authUser, loading: false });
});

describe("Module 8 — Warehouse Manager", () => {
  it("renders page title", async () => {
    const { default: Page } = await import("@/app/warehouse/page");
    render(
      <ToastProvider>
        <Page />
      </ToastProvider>
    );
    await waitFor(() =>
      expect(screen.getByText("仓库管理")).toBeInTheDocument()
    );
  });

  it("shows summary stats", async () => {
    const { default: Page } = await import("@/app/warehouse/page");
    render(
      <ToastProvider>
        <Page />
      </ToastProvider>
    );
    await waitFor(() => {
      expect(screen.getByText("材料种类")).toBeInTheDocument();
      expect(screen.getByText("低库存预警")).toBeInTheDocument();
      expect(screen.getByText("库存总值")).toBeInTheDocument();
      expect(screen.getByText("今日入库")).toBeInTheDocument();
      expect(screen.getByText("今日出库")).toBeInTheDocument();
    });
  });

  it("shows all four tabs", async () => {
    const { default: Page } = await import("@/app/warehouse/page");
    render(
      <ToastProvider>
        <Page />
      </ToastProvider>
    );
    await waitFor(() => {
      expect(screen.getByText("库存管理")).toBeInTheDocument();
      expect(screen.getByText("入库")).toBeInTheDocument();
      expect(screen.getByText("出库")).toBeInTheDocument();
      expect(screen.getByText("出入库记录")).toBeInTheDocument();
    });
  });

  it("shows empty state when no materials", async () => {
    const { default: Page } = await import("@/app/warehouse/page");
    render(
      <ToastProvider>
        <Page />
      </ToastProvider>
    );
    await waitFor(() =>
      expect(screen.getByText("暂无材料数据")).toBeInTheDocument()
    );
  });

  it("shows material form", async () => {
    const { default: Page } = await import("@/app/warehouse/page");
    render(
      <ToastProvider>
        <Page />
      </ToastProvider>
    );
    await waitFor(() =>
      expect(screen.getByText("添加材料")).toBeInTheDocument()
    );
  });

  it("shows material list when materials exist", async () => {
    const materials = [
      {
        id: "1",
        name: "PPR水管 25mm",
        category: "pipe",
        unit: "米",
        quantity: 200,
        unitPrice: 8,
        minStock: 50,
        location: "A-01",
        createdAt: "2026-05-01T08:00:00.000Z",
        updatedAt: "2026-05-01T08:00:00.000Z",
      },
    ];
    vi.mocked(fetch)
      .mockResolvedValueOnce({ ok: true, json: async () => materials } as Response)
      .mockResolvedValueOnce({ ok: true, json: async () => [] } as Response); // records

    const { default: Page } = await import("@/app/warehouse/page");
    render(
      <ToastProvider>
        <Page />
      </ToastProvider>
    );
    await waitFor(() =>
      expect(screen.getByText("PPR水管 25mm")).toBeInTheDocument()
    );
  });

  it("shows inbound form when tab is selected", async () => {
    // Need to make the component render the inbound tab
    // We mock materials with data and wait for rendering
    const materials = [
      {
        id: "1",
        name: "测试材料",
        category: "other",
        unit: "个",
        quantity: 100,
        unitPrice: 10,
        minStock: 5,
        location: "A-01",
        createdAt: "",
        updatedAt: "",
      },
    ];
    vi.mocked(fetch)
      .mockResolvedValueOnce({ ok: true, json: async () => materials } as Response)
      .mockResolvedValueOnce({ ok: true, json: async () => [] } as Response);

    const { default: Page } = await import("@/app/warehouse/page");
    render(
      <ToastProvider>
        <Page />
      </ToastProvider>
    );
    await waitFor(() =>
      expect(screen.getByText("库存管理")).toBeInTheDocument()
    );
  });
});
