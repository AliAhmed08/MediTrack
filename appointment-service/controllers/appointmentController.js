import Appointment from "../models/Appointment.js";
import asyncHandler from "../middleware/asyncHandler.js";
import { isValidObjectId } from "../utils/validators.js";
import { fetchPatientById } from "../utils/patientsClient.js";
import { emitAppointmentEvent } from "../utils/realtime.js";

/**
 * Attaches lightweight patient info to an appointment (or list of
 * appointments) by calling the backend (patients) microservice. This
 * replaces Mongoose's .populate(), since patients now live in a
 * different service/container.
 */
const attachPatient = async (appointment) => {
  const plain = appointment.toObject ? appointment.toObject() : appointment;
  const patient = await fetchPatientById(plain.patient);
  return { ...plain, patient: patient || { _id: plain.patient, name: "Unknown patient" } };
};

const attachPatients = async (appointments) => {
  // Avoid calling the patients service once per appointment when several
  // appointments share the same patient.
  const uniqueIds = [...new Set(appointments.map((a) => a.patient.toString()))];
  const patientEntries = await Promise.all(
    uniqueIds.map(async (id) => [id, await fetchPatientById(id)])
  );
  const patientMap = new Map(patientEntries);

  return appointments.map((appointment) => {
    const plain = appointment.toObject ? appointment.toObject() : appointment;
    const patient = patientMap.get(plain.patient.toString());
    return { ...plain, patient: patient || { _id: plain.patient, name: "Unknown patient" } };
  });
};

/**
 * @desc    Get all appointments, enriched with patient details fetched
 *          from the backend (patients) microservice
 * @route   GET /api/appointments
 * @access  Public
 */
export const getAppointments = asyncHandler(async (req, res) => {
  const appointments = await Appointment.find().sort({ date: -1 });
  const enriched = await attachPatients(appointments);

  res.status(200).json({
    success: true,
    count: enriched.length,
    data: enriched,
  });
});

/**
 * @desc    Get a single appointment by id
 * @route   GET /api/appointments/:id
 * @access  Public
 */
export const getAppointmentById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return res.status(404).json({ success: false, message: "Appointment not found" });
  }

  const appointment = await Appointment.findById(id);

  if (!appointment) {
    return res.status(404).json({ success: false, message: "Appointment not found" });
  }

  const enriched = await attachPatient(appointment);

  res.status(200).json({ success: true, data: enriched });
});

/**
 * @desc    Create a new appointment
 * @route   POST /api/appointments
 * @access  Public
 */
export const createAppointment = asyncHandler(async (req, res) => {
  const { patient, doctorName, date, time, reason, status } = req.body;

  if (!isValidObjectId(patient)) {
    return res.status(400).json({ success: false, message: "A valid patient must be selected" });
  }

  // Cross-service check: confirm the patient exists by calling the
  // backend (patients) microservice over the internal Docker network.
  const patientExists = await fetchPatientById(patient);
  if (!patientExists) {
    return res.status(404).json({ success: false, message: "Selected patient does not exist" });
  }

  const appointment = await Appointment.create({
    patient,
    doctorName,
    date,
    time,
    reason,
    status,
  });

  const enriched = await attachPatient(appointment);

  // Broadcasts to every connected dashboard session so appointment lists
  // and the dashboard's counters refresh without a manual reload.
  emitAppointmentEvent("appointment:created", enriched);

  res.status(201).json({ success: true, data: enriched });
});

/**
 * @desc    Update an existing appointment
 * @route   PUT /api/appointments/:id
 * @access  Public
 */
export const updateAppointment = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return res.status(404).json({ success: false, message: "Appointment not found" });
  }

  if (req.body.patient) {
    if (!isValidObjectId(req.body.patient)) {
      return res.status(400).json({ success: false, message: "A valid patient must be selected" });
    }
    const patientExists = await fetchPatientById(req.body.patient);
    if (!patientExists) {
      return res.status(404).json({ success: false, message: "Selected patient does not exist" });
    }
  }

  const appointment = await Appointment.findByIdAndUpdate(id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!appointment) {
    return res.status(404).json({ success: false, message: "Appointment not found" });
  }

  const enriched = await attachPatient(appointment);

  emitAppointmentEvent("appointment:updated", enriched);

  res.status(200).json({ success: true, data: enriched });
});

/**
 * @desc    Delete an appointment
 * @route   DELETE /api/appointments/:id
 * @access  Public
 */
export const deleteAppointment = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return res.status(404).json({ success: false, message: "Appointment not found" });
  }

  const appointment = await Appointment.findByIdAndDelete(id);

  if (!appointment) {
    return res.status(404).json({ success: false, message: "Appointment not found" });
  }

  emitAppointmentEvent("appointment:deleted", { _id: id });

  res.status(200).json({ success: true, data: {} });
});
