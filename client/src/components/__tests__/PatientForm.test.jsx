import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import "@testing-library/jest-dom";
import PatientForm from "../PatientForm.jsx";

const renderForm = (props = {}) =>
  render(
    <MemoryRouter>
      <PatientForm onSubmit={jest.fn()} {...props} />
    </MemoryRouter>
  );

describe("PatientForm", () => {
  it("shows validation errors and does not call onSubmit when required fields are empty", async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn();
    renderForm({ onSubmit });

    await user.click(screen.getByRole("button", { name: /save patient/i }));

    expect(await screen.findByText("Full name is required.")).toBeInTheDocument();
    expect(screen.getByText("Age is required.")).toBeInTheDocument();
    expect(screen.getByText("Please select a gender.")).toBeInTheDocument();
    expect(screen.getByText("Phone number is required.")).toBeInTheDocument();
    expect(screen.getByText("Email is required.")).toBeInTheDocument();
    expect(screen.getByText("Medical condition is required.")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("flags an invalid email address", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.type(screen.getByLabelText("Email"), "not-an-email");
    await user.click(screen.getByRole("button", { name: /save patient/i }));

    expect(await screen.findByText("Enter a valid email address.")).toBeInTheDocument();
  });

  it("submits the form with the entered values, coercing age to a number", async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn().mockResolvedValue(undefined);
    renderForm({ onSubmit });

    await user.type(screen.getByLabelText("Full Name"), "Ahmed Hassan");
    await user.type(screen.getByLabelText("Age"), "34");
    await user.selectOptions(screen.getByLabelText("Gender"), "Male");
    await user.type(screen.getByLabelText("Phone Number"), "01012345678");
    await user.type(screen.getByLabelText("Email"), "ahmed@example.com");
    await user.type(screen.getByLabelText("Medical Condition"), "Hypertension");

    await user.click(screen.getByRole("button", { name: /save patient/i }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "Ahmed Hassan",
        age: 34,
        gender: "Male",
        phone: "01012345678",
        email: "ahmed@example.com",
        medicalCondition: "Hypertension",
        status: "Stable",
      })
    );
  });

  it("pre-fills fields from initialValues (the Edit Patient flow)", () => {
    renderForm({
      initialValues: {
        name: "Laila Mostafa",
        age: 29,
        gender: "Female",
        phone: "01098765432",
        email: "laila@example.com",
        medicalCondition: "Migraine",
        status: "Monitoring",
      },
    });

    expect(screen.getByLabelText("Full Name")).toHaveValue("Laila Mostafa");
    expect(screen.getByLabelText("Age")).toHaveValue(29);
    expect(screen.getByLabelText("Gender")).toHaveValue("Female");
  });

  it("shows an error message returned by a failed submission", async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn().mockRejectedValue(new Error("Email already in use"));
    renderForm({ onSubmit });

    await user.type(screen.getByLabelText("Full Name"), "Ahmed Hassan");
    await user.type(screen.getByLabelText("Age"), "34");
    await user.selectOptions(screen.getByLabelText("Gender"), "Male");
    await user.type(screen.getByLabelText("Phone Number"), "01012345678");
    await user.type(screen.getByLabelText("Email"), "ahmed@example.com");
    await user.type(screen.getByLabelText("Medical Condition"), "Hypertension");

    await user.click(screen.getByRole("button", { name: /save patient/i }));

    expect(await screen.findByText("Email already in use")).toBeInTheDocument();
  });
});
