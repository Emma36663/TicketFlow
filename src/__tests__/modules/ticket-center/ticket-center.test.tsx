import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { ToastProvider } from "@/components/toast";

const mockPush = vi.fn();
const mockReplace = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace, refresh: vi.fn() }),
  default: undefined,
}));

const mockUseSession = vi.fn();
vi.mock("@/components/session-provider", () => ({
  SessionProvider: ({ children }: { children: React.ReactNode }) => children,
  useSession: () => mockUseSession(),
  useRequireAuth: () => () => ({ user: authUser, loading: false }),
}));

const authUser = { id: "2", username: "lisi", role: "dispatcher", displayName: "李四" };

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal("fetch", vi.fn());
  mockUseSession.mockReturnValue({ user: authUser, loading: false, logout: vi.fn() });
});

describe("Module 3 — Ticket Center", () => {
  it("renders page with title and nav links", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: async () => [] } as Response);
    const { default: Page } = await import("@/app/ticket-center/page");
    render(<ToastProvider><Page /></ToastProvider>);
    await waitFor(() => {
      expect(screen.getByText("工单中心")).toBeInTheDocument();
      expect(screen.getByText("调度中心")).toBeInTheDocument();
      expect(screen.getByText("技师门户")).toBeInTheDocument();
    });
  });

  it("shows ticket list", async () => {
    const tickets = [{
      id: "1", title: "VPN连接超时", description: "", status: "dispatched", priority: "high",
      assignee: "王五", assigneeId: "3", submitter: "张三", submitterId: "1", dueDate: "2026-05-25",
      createdAt: "2026-05-22T09:00:00Z", updatedAt: "2026-05-22T11:00:00Z",
      materialCost: 0, laborCost: 0, paymentStatus: "unpaid",
    }];
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: async () => tickets } as Response);
    const { default: Page } = await import("@/app/ticket-center/page");
    render(<ToastProvider><Page /></ToastProvider>);
    await waitFor(() => expect(screen.getByText("VPN连接超时")).toBeInTheDocument());
  });

  it("shows empty state for no matches", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: async () => [] } as Response);
    const { default: Page } = await import("@/app/ticket-center/page");
    render(<ToastProvider><Page /></ToastProvider>);
    await waitFor(() => expect(screen.getByText("暂无匹配的工单")).toBeInTheDocument());
  });

  it("shows result count", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: async () => [] } as Response);
    const { default: Page } = await import("@/app/ticket-center/page");
    render(<ToastProvider><Page /></ToastProvider>);
    await waitFor(() => expect(screen.getByText(/0 \/ 0/)).toBeInTheDocument());
  });
});
