import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Users } from "lucide-react";
import DashboardCard from "../DashboardCard.jsx";

describe("DashboardCard", () => {
  it("renders the label and value", () => {
    render(<DashboardCard icon={Users} label="Total Patients" value={12} />);

    expect(screen.getByText("Total Patients")).toBeInTheDocument();
    expect(screen.getByText("12")).toBeInTheDocument();
  });

  it("renders a value of 0 correctly (not as an empty/falsy string)", () => {
    render(<DashboardCard icon={Users} label="Total Patients" value={0} />);
    expect(screen.getByText("0")).toBeInTheDocument();
  });

  it("applies the tone-specific class, defaulting to 'primary'", () => {
    const { container, rerender } = render(<DashboardCard icon={Users} label="X" value={1} />);
    expect(container.querySelector(".dash-card--primary")).toBeInTheDocument();

    rerender(<DashboardCard icon={Users} label="X" value={1} tone="warning" />);
    expect(container.querySelector(".dash-card--warning")).toBeInTheDocument();
  });
});
