import Patient from "../models/Patient.js";
import asyncHandler from "../middleware/asyncHandler.js";
import { isValidObjectId, buildSearchRegex } from "../utils/validators.js";
import { emitPatientEvent } from "../utils/realtime.js";

/**
 * @desc    Get all patients (supports optional ?search=name query)
 * @route   GET /api/patients
 * @access  Public
 */
export const getPatients = asyncHandler(async (req, res) => {
  const { search } = req.query;

  const filter = search ? { name: buildSearchRegex(search) } : {};

  const patients = await Patient.find(filter).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: patients.length,
    data: patients,
  });
});

/**
 * @desc    Get a single patient by id
 * @route   GET /api/patients/:id
 * @access  Public
 */
export const getPatientById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return res.status(404).json({ success: false, message: "Patient not found" });
  }

  const patient = await Patient.findById(id);

  if (!patient) {
    return res.status(404).json({ success: false, message: "Patient not found" });
  }

  res.status(200).json({ success: true, data: patient });
});

/**
 * @desc    Create a new patient
 * @route   POST /api/patients
 * @access  Public
 */
export const createPatient = asyncHandler(async (req, res) => {
  const { name, age, gender, phone, email, medicalCondition, status, notes } = req.body;

  const patient = await Patient.create({
    name,
    age,
    gender,
    phone,
    email,
    medicalCondition,
    status,
    notes,
  });

  // Broadcasts to every connected dashboard session (any device/tab) so
  // patient lists refresh without a manual reload. See client/src/hooks
  // /useRealtimeSync.js for how the frontend reacts to this.
  emitPatientEvent("patient:created", patient);

  res.status(201).json({ success: true, data: patient });
});

/**
 * @desc    Update an existing patient
 * @route   PUT /api/patients/:id
 * @access  Public
 */
export const updatePatient = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return res.status(404).json({ success: false, message: "Patient not found" });
  }

  const patient = await Patient.findByIdAndUpdate(id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!patient) {
    return res.status(404).json({ success: false, message: "Patient not found" });
  }

  emitPatientEvent("patient:updated", patient);

  res.status(200).json({ success: true, data: patient });
});

/**
 * @desc    Delete a patient
 * @route   DELETE /api/patients/:id
 * @access  Public
 */
export const deletePatient = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return res.status(404).json({ success: false, message: "Patient not found" });
  }

  const patient = await Patient.findByIdAndDelete(id);

  if (!patient) {
    return res.status(404).json({ success: false, message: "Patient not found" });
  }

  emitPatientEvent("patient:deleted", { _id: id });

  res.status(200).json({ success: true, data: {} });
});
