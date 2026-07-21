import mongoose from "mongoose";

const patientSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters long"],
    },
    age: {
      type: Number,
      required: [true, "Age is required"],
      min: [0, "Age cannot be negative"],
      max: [120, "Age must be realistic"],
    },
    gender: {
      type: String,
      required: [true, "Gender is required"],
      enum: {
        values: ["Male", "Female", "Other"],
        message: "Gender must be Male, Female, or Other",
      },
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email address"],
    },
    medicalCondition: {
      type: String,
      required: [true, "Medical condition is required"],
      trim: true,
    },
    status: {
      // Drives the status badge on the Medical Records page - a quick
      // at-a-glance read on the patient, distinct from the free-text
      // medicalCondition description.
      type: String,
      enum: {
        values: ["Stable", "Improving", "Monitoring", "Critical"],
        message: "Status must be Stable, Improving, Monitoring, or Critical",
      },
      default: "Stable",
    },
    notes: {
      // Freeform clinical notes, editable from the Medical Records page -
      // separate from medicalCondition so the short diagnosis label and
      // longer running notes don't have to share one field.
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt automatically
  }
);

const Patient = mongoose.model("Patient", patientSchema);

export default Patient;
