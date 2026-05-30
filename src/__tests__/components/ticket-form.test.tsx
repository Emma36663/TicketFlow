import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TicketForm } from "@/components/ticket-form";

describe("TicketForm", () => {
  it("renders form fields", () => {
    render(<TicketForm onSubmit={() => {}} />);
    expect(screen.getByPlaceholderText("描述你要提交的事项")).toBeInTheDocument();
    expect(screen.getByText("提交 Ticket")).toBeInTheDocument();
  });

  it("calls onSubmit with form data when submitted", async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();

    render(<TicketForm onSubmit={onSubmit} />);

    await user.type(screen.getByPlaceholderText("描述你要提交的事项"), "新增工单");
    await user.clear(screen.getByPlaceholderText("描述你要提交的事项"));

    await user.type(screen.getByPlaceholderText("描述你要提交的事项"), "测试标题");
    await user.click(screen.getByText("提交 Ticket"));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ title: "测试标题" })
    );
  });

  it("shows error message when error prop is set", () => {
    render(<TicketForm onSubmit={() => {}} error="提交失败，请重试" />);
    expect(screen.getByText("提交失败，请重试")).toBeInTheDocument();
  });

  it("resets form after submission", async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();

    render(<TicketForm onSubmit={onSubmit} />);

    await user.type(screen.getByPlaceholderText("描述你要提交的事项"), "标题");
    await user.click(screen.getByText("提交 Ticket"));

    expect(screen.getByPlaceholderText("描述你要提交的事项")).toHaveValue("");
  });
});
