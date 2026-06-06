import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ToastProvider } from "@/components/toast";

const mockPush = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: mockPush, refresh: vi.fn() }) }));

const mockUseSession = vi.fn();
const mockRequireAuth = vi.fn();
const authUser = { id: "1", username: "zhangsan", role: "resident", displayName: "张三" };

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

describe("Module 2 — Resident Portal", () => {
  it("renders page title with user name", async () => {
    const { default: Page } = await import("@/app/resident/page");
    render(<ToastProvider><Page /></ToastProvider>);
    await waitFor(() => expect(screen.getByText(/张三/)).toBeInTheDocument());
  });

  it("shows link to my tickets page", async () => {
    const { default: Page } = await import("@/app/resident/page");
    render(<ToastProvider><Page /></ToastProvider>);
    await waitFor(() => expect(screen.getByText("查看全部")).toBeInTheDocument());
  });

  it("my tickets page shows empty state when no tickets", async () => {
    const { default: MyTicketsPage } = await import("@/app/resident/my-tickets/page");
    render(<ToastProvider><MyTicketsPage /></ToastProvider>);
    await waitFor(() => expect(screen.getByText("还没有提交过报修工单")).toBeInTheDocument());
  });

  it("my tickets page displays submitted tickets after expanding group", async () => {
    const tickets = [{
      id: "1", title: "卫生间漏水", description: "", status: "submitted", priority: "high",
      assignee: "", assigneeId: "", submitter: "张三", submitterId: "1", dueDate: "",
      createdAt: "2026-05-30T10:00:00Z", updatedAt: "2026-05-30T10:00:00Z",
      materialCost: 0, laborCost: 0, paymentStatus: "unpaid",
    }];
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: async () => tickets } as Response);
    const { default: MyTicketsPage } = await import("@/app/resident/my-tickets/page");
    render(<ToastProvider><MyTicketsPage /></ToastProvider>);
    const expandBtn = await screen.findByText("待调度");
    await userEvent.setup().click(expandBtn);
    await waitFor(() => expect(screen.getByText("卫生间漏水")).toBeInTheDocument());
  });
});
