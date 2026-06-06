import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ToastProvider } from "@/components/toast";

const mockReplace = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: mockReplace, push: vi.fn(), refresh: vi.fn() }) }));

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

  it("my tickets page redirects to ticket center", async () => {
    const { default: MyTicketsPage } = await import("@/app/resident/my-tickets/page");
    render(<ToastProvider><MyTicketsPage /></ToastProvider>);
    await waitFor(() => expect(screen.getByText("正在跳转到工单中心...")).toBeInTheDocument());
    expect(mockReplace).toHaveBeenCalledWith("/ticket-center");
  });
});
