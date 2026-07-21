import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";
import { Users } from "lucide-react";
import EmptyState from "../EmptyState.jsx";

describe("EmptyState", () => {
  it("renders the title and description", () => {
    render(<EmptyState icon={Users} title="No patients yet" description="Add your first patient." />);

    expect(screen.getByText("No patients yet")).toBeInTheDocument();
    expect(screen.getByText("Add your first patient.")).toBeInTheDocument();
  });

  it("does not render an action button when no actionLabel/onAction is given", () => {
    render(<EmptyState icon={Users} title="No patients yet" />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("renders the action button and calls onAction when clicked", async () => {
    const user = userEvent.setup();
    const onAction = jest.fn();

    render(<EmptyState icon={Users} title="No patients yet" actionLabel="Add Patient" onAction={onAction} />);

    const button = screen.getByRole("button", { name: "Add Patient" });
    await user.click(button);

    expect(onAction).toHaveBeenCalledTimes(1);
  });
});
