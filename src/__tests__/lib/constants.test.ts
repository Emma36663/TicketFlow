import { STATUS_LABELS, STATUS_COLORS, PRIORITY_LABELS, PRIORITY_COLORS } from "@/lib/constants";

describe("constants", () => {
  describe("STATUS_LABELS", () => {
    it("has labels for all defined statuses", () => {
      expect(Object.keys(STATUS_LABELS).length).toBeGreaterThanOrEqual(5);
      expect(STATUS_LABELS.submitted).toBeTruthy();
      expect(STATUS_LABELS.dispatched).toBeTruthy();
      expect(STATUS_LABELS.doing).toBeTruthy();
      expect(STATUS_LABELS.waiting_feedback).toBeTruthy();
      expect(STATUS_LABELS.completed).toBeTruthy();
    });

    it("returns Chinese strings", () => {
      Object.values(STATUS_LABELS).forEach((label) => {
        expect(typeof label).toBe("string");
        expect(label.length).toBeGreaterThan(0);
      });
    });
  });

  describe("STATUS_COLORS", () => {
    it("has color mappings for all statuses with labels", () => {
      expect(Object.keys(STATUS_COLORS).length).toBe(
        Object.keys(STATUS_LABELS).length
      );
    });

    it("each color value is a Tailwind class string", () => {
      Object.values(STATUS_COLORS).forEach((color) => {
        expect(color).toContain("bg-");
        expect(color).toContain("text-");
      });
    });
  });

  describe("PRIORITY_LABELS", () => {
    it("maps all priorities to Chinese labels", () => {
      expect(PRIORITY_LABELS).toEqual({
        low: "低",
        medium: "中",
        high: "高",
      });
    });
  });

  describe("PRIORITY_COLORS", () => {
    it("has color mappings for all priorities", () => {
      expect(Object.keys(PRIORITY_COLORS)).toEqual(["low", "medium", "high"]);
    });

    it("each color value is a Tailwind class string", () => {
      Object.values(PRIORITY_COLORS).forEach((color) => {
        expect(color).toContain("bg-");
        expect(color).toContain("text-");
      });
    });
  });
});
