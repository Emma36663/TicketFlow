import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const mockPush = vi.fn();
const mockRefresh = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush, refresh: mockRefresh }),
}));

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal("fetch", vi.fn());
});

describe("Auth — Login", () => {
  it("renders form fields and test accounts", async () => {
    const { default: LoginPage } = await import("@/app/login/page");
    render(<LoginPage />);
    expect(screen.getByText("TicketFlow")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("请输入用户名")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("请输入密码")).toBeInTheDocument();
    expect(screen.getByText(/zhangsan/)).toBeInTheDocument();
  });

  it("shows error on failed login", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: false, json: async () => ({ error: "密码错误" }),
    } as Response);

    const { default: LoginPage } = await import("@/app/login/page");
    render(<LoginPage />);
    await userEvent.setup().type(screen.getByPlaceholderText("请输入用户名"), "u");
    await userEvent.setup().type(screen.getByPlaceholderText("请输入密码"), "p");
    await userEvent.setup().click(screen.getByText("登录"));

    await waitFor(() => expect(screen.getByText("密码错误")).toBeInTheDocument());
  });

  it("redirects on success", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true, json: async () => ({ role: "submitter" }),
    } as Response);

    const { default: LoginPage } = await import("@/app/login/page");
    render(<LoginPage />);
    await userEvent.setup().type(screen.getByPlaceholderText("请输入用户名"), "zhangsan");
    await userEvent.setup().type(screen.getByPlaceholderText("请输入密码"), "123456");
    await userEvent.setup().click(screen.getByText("登录"));

    await waitFor(() => expect(mockPush).toHaveBeenCalledWith("/submitter"));
  });

  it("shows loading state", async () => {
    vi.mocked(fetch).mockImplementationOnce(
      () => new Promise(() => {}) // never resolves
    );

    const { default: LoginPage } = await import("@/app/login/page");
    render(<LoginPage />);
    await userEvent.setup().type(screen.getByPlaceholderText("请输入用户名"), "u");
    await userEvent.setup().type(screen.getByPlaceholderText("请输入密码"), "p");
    await userEvent.setup().click(screen.getByText("登录"));

    expect(screen.getByText("登录中...")).toBeInTheDocument();
  });
});
