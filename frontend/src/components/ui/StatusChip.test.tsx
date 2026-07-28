import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StatusChip } from "./StatusChip";

describe("StatusChip", () => {
  it("renders the human-readable label for a status", () => {
    render(<StatusChip status="under_investigation" />);
    expect(screen.getByText("Under Investigation")).toBeInTheDocument();
  });

  it("renders closed status distinctly", () => {
    render(<StatusChip status="closed" />);
    expect(screen.getByText("Closed")).toBeInTheDocument();
  });
});
