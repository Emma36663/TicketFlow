import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const mockPush = vi.fn();
const mockRefresh = vi.fn();
const mockSetUser = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush, refresh: mockRefresh }),
  useSearchParams: () => new URLSearchParams(),
}));

const mockUseSession = vi.fn();
vi.mock("@/components/session-provider", () => ({
  SessionProvider: ({ children }: { children: React.ReactNode }) => children,
  useSession: () => mockUseSession(),
  useRequireAuth: () => ({ user: null, loading: false }),
}));

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal("fetch", vi.fn());
  mockUseSession.mockReturnValue({
    user: null, loading: false, logout: vi.fn(), setUser: mockSetUser,
  });
});

describe("Auth — Login", () => {
  it("renders form fields and test accounts", async () => {
    const { default: LoginPage } = await import("@/app/login/page");
    render(<LoginPage />);
    expect(screen.getByText("智慧物业管理平台")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("请输入用户名")).toBeInTheDocument();
    expect(screen.getByText(/zhangsan/)).toBeInTheDocument();
  });

  it("shows error on failed login", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: false, json: async () => ({ error: "密码错误" }),
    } as Response);

    const { default: LoginPage } = await import("@/app/login/page");
    render(<LoginPage />);
    const u = userEvent.setup();
    await u.type(screen.getByPlaceholderText("请输入用户名"), "u");
    await u.type(screen.getByPlaceholderText("请输入密码"), "p");
    await u.selectOptions(screen.getByRole("combobox"), "resident");
    await u.click(screen.getByText("登录"));

    await waitFor(() => expect(screen.getByText("密码错误")).toBeInTheDocument());
  });

  it("calls setUser and redirects on success", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true, json: async () => ({ role: "resident", displayName: "张三" }),
    } as Response);

    const { default: LoginPage } = await import("@/app/login/page");
    render(<LoginPage />);
    const u = userEvent.setup();
    await u.type(screen.getByPlaceholderText("请输入用户名"), "zhangsan");
    await u.type(screen.getByPlaceholderText("请输入密码"), "123456");
    await u.selectOptions(screen.getByRole("combobox"), "resident");
    await u.click(screen.getByText("登录"));

    await waitFor(() => {
      expect(mockSetUser).toHaveBeenCalled();
      expect(mockPush).toHaveBeenCalledWith("/resident");
    });
  });

  it("shows loading state", async () => {
    vi.mocked(fetch).mockImplementationOnce(() => new Promise(() => {}));

    const { default: LoginPage } = await import("@/app/login/page");
    render(<LoginPage />);
    const u = userEvent.setup();
    await u.type(screen.getByPlaceholderText("请输入用户名"), "u");
    await u.type(screen.getByPlaceholderText("请输入密码"), "p");
    await u.selectOptions(screen.getByRole("combobox"), "resident");
    await u.click(screen.getByText("登录"));

    expect(screen.getByText("登录中...")).toBeInTheDocument();
  });
});
