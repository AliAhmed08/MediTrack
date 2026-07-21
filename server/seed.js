/**
 * seed.js
 *
 * Populates the local MongoDB database with mock patients and
 * appointments so the app has something to look at without manually
 * clicking through "Add Patient"/"Add Appointment" a dozen times.
 *
 * Patients and appointments are two separate microservices/collections
 * (server/models/Patient.js vs appointment-service/models/Appointment.js)
 * but share the SAME underlying MongoDB database in local/dev setups
 * (MONGO_URI points both services at the same DB - see docker-compose.yml
 * and infra/k8s/*-deployment.yaml). This script seeds both collections
 * in one run for convenience. The Appointment schema is intentionally
 * redefined here (not imported from ../appointment-service) so this
 * script has zero dependency on that service's codebase - it talks to
 * the database directly, the same way any other seed/migration tool
 * would in a microservice architecture.
 *
 * Usage:
 *   cd server
 *   npm run seed
 *
 * By default this WIPES existing patients/appointments first so the
 * script is idempotent - safe to run repeatedly against a scratch dev
 * database. Pass --keep to add mock data without clearing first.
 */
import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import Patient from "./models/Patient.js";

const shouldKeepExisting = process.argv.includes("--keep");

// Redefined locally on purpose - see file header comment.
const appointmentSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, required: true },
    doctorName: { type: String, required: true, trim: true },
    date: { type: Date, required: true },
    time: { type: String, required: true, trim: true },
    reason: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["Scheduled", "Completed", "Cancelled"],
      default: "Scheduled",
    },
  },
  { timestamps: true }
);
const Appointment = mongoose.models.Appointment || mongoose.model("Appointment", appointmentSchema);

const MOCK_PATIENTS = [
  {
    name: "Ahmed Hassan",
    age: 34,
    gender: "Male",
    phone: "01012345678",
    email: "ahmed.hassan@example.com",
    medicalCondition: "Hypertension",
    status: "Stable",
    notes: "Blood pressure well controlled on current medication.",
  },
  {
    name: "Laila Mostafa",
    age: 29,
    gender: "Female",
    phone: "01098765432",
    email: "laila.mostafa@example.com",
    medicalCondition: "Chronic Migraine",
    status: "Monitoring",
    notes: "Tracking frequency/triggers ahead of next neurology review.",
  },
  {
    name: "Youssef Ibrahim",
    age: 52,
    gender: "Male",
    phone: "01055512345",
    email: "youssef.ibrahim@example.com",
    medicalCondition: "Type 2 Diabetes",
    status: "Improving",
    notes: "HbA1c trending down since diet plan started.",
  },
  {
    name: "Mona Adel",
    age: 41,
    gender: "Female",
    phone: "01122233344",
    email: "mona.adel@example.com",
    medicalCondition: "Post-operative recovery (appendectomy)",
    status: "Critical",
    notes: "Admitted for observation; watching for signs of infection.",
  },
  {
    name: "Karim Fathy",
    age: 8,
    gender: "Male",
    phone: "01234567890",
    email: "karim.guardian@example.com",
    medicalCondition: "Seasonal Asthma",
    status: "Stable",
    notes: "Inhaler as needed; no attacks in the last 3 months.",
  },
  {
    name: "Nourhan Sami",
    age: 67,
    gender: "Female",
    phone: "01199988877",
    email: "nourhan.sami@example.com",
    medicalCondition: "Osteoarthritis",
    status: "Monitoring",
    notes: "Physical therapy twice weekly; reassess mobility next visit.",
  },
];

// Appointment dates/times are generated relative to "now" so the seeded
// data always includes a believable mix of past visit history and
// upcoming scheduled appointments, no matter when the script is run.
const daysFromNow = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
};

const buildMockAppointments = (patientIds) => [
  {
    patient: patientIds[0], // Ahmed Hassan
    doctorName: "Dr. Omar Fathy",
    date: daysFromNow(-30),
    time: "09:00",
    reason: "Routine blood pressure check-up",
    status: "Completed",
  },
  {
    patient: patientIds[0],
    doctorName: "Dr. Omar Fathy",
    date: daysFromNow(7),
    time: "09:30",
    reason: "Follow-up consultation",
    status: "Scheduled",
  },
  {
    patient: patientIds[1], // Laila Mostafa
    doctorName: "Dr. Heba Nasser",
    date: daysFromNow(-14),
    time: "11:00",
    reason: "Migraine trigger review",
    status: "Completed",
  },
  {
    patient: patientIds[1],
    doctorName: "Dr. Heba Nasser",
    date: daysFromNow(3),
    time: "11:30",
    reason: "Neurology follow-up",
    status: "Scheduled",
  },
  {
    patient: patientIds[2], // Youssef Ibrahim
    doctorName: "Dr. Sameh Adly",
    date: daysFromNow(-7),
    time: "14:00",
    reason: "HbA1c results review",
    status: "Completed",
  },
  {
    patient: patientIds[3], // Mona Adel
    doctorName: "Dr. Rania Kamel",
    date: daysFromNow(-2),
    time: "08:00",
    reason: "Post-operative check",
    status: "Completed",
  },
  {
    patient: patientIds[3],
    doctorName: "Dr. Rania Kamel",
    date: daysFromNow(1),
    time: "08:30",
    reason: "Wound healing follow-up",
    status: "Scheduled",
  },
  {
    patient: patientIds[4], // Karim Fathy
    doctorName: "Dr. Mostafa Younis",
    date: daysFromNow(10),
    time: "16:00",
    reason: "Seasonal asthma review",
    status: "Scheduled",
  },
  {
    patient: patientIds[5], // Nourhan Sami
    doctorName: "Dr. Rania Kamel",
    date: daysFromNow(-1),
    time: "10:00",
    reason: "Physical therapy progress check",
    status: "Cancelled",
  },
];

const seed = async () => {
  if (!process.env.MONGO_URI) {
    console.error("MONGO_URI is not set - copy .env.example to .env first.");
    process.exit(1);
  }

  console.log(`Connecting to ${process.env.MONGO_URI} ...`);
  await mongoose.connect(process.env.MONGO_URI);

  if (!shouldKeepExisting) {
    console.log("Clearing existing patients and appointments...");
    await Patient.deleteMany({});
    await Appointment.deleteMany({});
  }

  console.log(`Inserting ${MOCK_PATIENTS.length} patients...`);
  const patients = await Patient.insertMany(MOCK_PATIENTS);
  const patientIds = patients.map((p) => p._id);

  const mockAppointments = buildMockAppointments(patientIds);
  console.log(`Inserting ${mockAppointments.length} appointments...`);
  await Appointment.insertMany(mockAppointments);

  console.log("\nSeed complete:");
  console.log(`  Patients:     ${patients.length}`);
  console.log(`  Appointments: ${mockAppointments.length}`);
  console.log(
    `  Visit history: ${mockAppointments.filter((a) => a.status === "Completed").length} completed, ` +
      `${mockAppointments.filter((a) => a.status === "Scheduled").length} scheduled, ` +
      `${mockAppointments.filter((a) => a.status === "Cancelled").length} cancelled`
  );

  await mongoose.disconnect();
  process.exit(0);
};

seed().catch((error) => {
  console.error("Seeding failed:", error);
  process.exit(1);
});
