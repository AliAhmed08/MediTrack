import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import PatientStatusBadge from "../PatientStatusBadge.jsx";

describe("PatientStatusBadge", () => {
  it("renders the given status label", () => {
    render(<PatientStatusBadge status="Critical" />);
    expect(screen.getByText("Critical")).toBeInTheDocument();
  });

  it("applies the matching CSS class for a known status", () => {
    render(<PatientStatusBadge status="Improving" />);
    expect(screen.getByText("Improving")).toHaveClass("improving");
  });

  it("defaults to 'Stable' when no status is provided", () => {
    render(<PatientStatusBadge />);
    const badge = screen.getByText("Stable");
    expect(badge).toBeInTheDocument();
    expect(badge).toHaveClass("stable");
  });

  it("falls back to 'stable' styling for an unrecognized status value", () => {
    render(<PatientStatusBadge status="SomethingUnexpected" />);
    const badge = screen.getByText("SomethingUnexpected");
    expect(badge).toHaveClass("stable");
  });
});
