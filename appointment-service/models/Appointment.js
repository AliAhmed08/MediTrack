import mongoose from "mongoose";

const appointmentSchema = new mongoose.Schema(
  {
    patient: {
      // Stores the patient's id from the backend (patients) microservice.
      // No `ref`/`.populate()` here on purpose: patients live in a
      // separate service, so patient details are fetched over HTTP
      // (see utils/patientsClient.js) instead of a Mongoose join.
      type: mongoose.Schema.Types.ObjectId,
      required: [true, "Patient reference is required"],
    },
    doctorName: {
      type: String,
      required: [true, "Doctor name is required"],
      trim: true,
    },
    date: {
      type: Date,
      required: [true, "Appointment date is required"],
    },
    time: {
      type: String,
      required: [true, "Appointment time is required"],
      trim: true,
    },
    reason: {
      type: String,
      required: [true, "Reason for the appointment is required"],
      trim: true,
    },
    status: {
      type: String,
      enum: {
        values: ["Scheduled", "Completed", "Cancelled"],
        message: "Status must be Scheduled, Completed, or Cancelled",
      },
      default: "Scheduled",
    },
  },
  {
    timestamps: true,
  }
);

const Appointment = mongoose.model("Appointment", appointmentSchema);

export default Appointment;
