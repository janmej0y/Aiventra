import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SeverityChip } from "./SeverityChip";

describe("SeverityChip", () => {
  it("renders the severity label when provided", () => {
    render(<SeverityChip severity="critical" />);
    expect(screen.getByText("Critical")).toBeInTheDocument();
  });

  it("renders 'Unclassified' when severity is null", () => {
    render(<SeverityChip severity={null} />);
    expect(screen.getByText("Unclassified")).toBeInTheDocument();
  });

  it("renders 'Unclassified' when severity is undefined", () => {
    render(<SeverityChip severity={undefined} />);
    expect(screen.getByText("Unclassified")).toBeInTheDocument();
  });
});
