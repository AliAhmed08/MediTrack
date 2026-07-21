import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";
import AppointmentCard from "../AppointmentCard.jsx";

const appointment = {
  _id: "appt1",
  patient: { _id: "p1", name: "Ahmed Hassan" },
  doctorName: "Dr. Omar Fathy",
  date: "2026-08-01T00:00:00.000Z",
  time: "10:30",
  reason: "Follow-up consultation",
  status: "Scheduled",
};

describe("AppointmentCard", () => {
  it("renders the patient name, doctor, and status", () => {
    render(<AppointmentCard appointment={appointment} onDelete={jest.fn()} onEdit={jest.fn()} />);

    expect(screen.getByText("Ahmed Hassan")).toBeInTheDocument();
    expect(screen.getByText("Dr. Omar Fathy")).toBeInTheDocument();
    expect(screen.getByText("Scheduled")).toBeInTheDocument();
  });

  it("falls back to 'Unknown patient' when patient data is missing", () => {
    render(
      <AppointmentCard appointment={{ ...appointment, patient: null }} onDelete={jest.fn()} onEdit={jest.fn()} />
    );
    expect(screen.getByText("Unknown patient")).toBeInTheDocument();
  });

  it("calls onEdit and onDelete with the appointment when their buttons are clicked", async () => {
    const user = userEvent.setup();
    const onEdit = jest.fn();
    const onDelete = jest.fn();

    render(<AppointmentCard appointment={appointment} onDelete={onDelete} onEdit={onEdit} />);

    await user.click(screen.getByRole("button", { name: /edit appointment/i }));
    expect(onEdit).toHaveBeenCalledWith(appointment);

    await user.click(screen.getByRole("button", { name: /delete appointment/i }));
    expect(onDelete).toHaveBeenCalledWith(appointment);
  });

  it("hides the edit/delete actions when showActions is false (used on the Dashboard)", () => {
    render(<AppointmentCard appointment={appointment} showActions={false} />);
    expect(screen.queryByRole("button", { name: /edit appointment/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /delete appointment/i })).not.toBeInTheDocument();
  });
});
