import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const mockPush = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: mockPush, refresh: vi.fn() }) }));

const mockUseSession = vi.fn();
const mockRequireAuth = vi.fn();
const authUser = { id: "1", username: "zhangsan", role: "submitter", displayName: "张三" };

vi.mock("@/components/session-provider", () => ({
  SessionProvider: ({ children }: { children: React.ReactNode }) => children,
  useSession: () => mockUseSession(),
  useRequireAuth: () => mockRequireAuth(),
}));

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => [] } as Response));
  mockUseSession.mockReturnValue({ user: authUser, loading: false, logout: vi.fn() });
  mockRequireAuth.mockReturnValue({ user: authUser, loading: false });
});

describe("Module 2 — Resident Portal", () => {
  it("renders page title with user name", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: async () => [] } as Response);
    const { default: Page } = await import("@/app/submitter/page");
    render(<Page />);
    await waitFor(() => expect(screen.getByText(/提交者工作台/)).toBeInTheDocument());
  });

  it("shows empty state when no tickets", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: async () => [] } as Response);
    const { default: Page } = await import("@/app/submitter/page");
    render(<Page />);
    await waitFor(() => expect(screen.getByText("还没有提交过 ticket")).toBeInTheDocument());
  });

  it("displays submitted tickets", async () => {
    const tickets = [{
      id: "1", title: "卫生间漏水", description: "", status: "submitted", priority: "high",
      assignee: "", assigneeId: "", submitter: "张三", submitterId: "1", dueDate: "",
      createdAt: "2026-05-30T10:00:00Z", updatedAt: "2026-05-30T10:00:00Z",
      materialCost: 0, laborCost: 0, paymentStatus: "unpaid",
    }];
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: async () => tickets } as Response);
    const { default: Page } = await import("@/app/submitter/page");
    render(<Page />);
    await waitFor(() => expect(screen.getByText("卫生间漏水")).toBeInTheDocument());
  });

  it("submits new ticket via POST", async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce({ ok: true, json: async () => [] } as Response)
      .mockResolvedValueOnce({ ok: true, json: async () => ({ id: "new" }) } as Response);

    const { default: Page } = await import("@/app/submitter/page");
    render(<Page />);
    const user = userEvent.setup();

    await waitFor(() => expect(screen.getByPlaceholderText("描述你要提交的事项")).toBeInTheDocument());
    await user.type(screen.getByPlaceholderText("描述你要提交的事项"), "新工单");
    await user.click(screen.getByText("提交 Ticket"));

    expect(fetch).toHaveBeenCalledWith("/api/tickets", expect.objectContaining({ method: "POST" }));
  });
});
