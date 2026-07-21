import { jest } from "@jest/globals";

// This microservice no longer has its own Patient model - patient data
// lives in the backend service and is fetched over HTTP. We mock that
// HTTP client so these tests exercise the appointment logic in isolation,
// the same way the real service would handle a reachable/unreachable
// patients service.
jest.unstable_mockModule("../utils/patientsClient.js", () => ({
  fetchPatientById: jest.fn(),
}));

const { fetchPatientById } = await import("../utils/patientsClient.js");
const { default: request } = await import("supertest");
const { default: app } = await import("../app.js");
const { default: Appointment } = await import("../models/Appointment.js");

const KNOWN_PATIENT_ID = "64b64b64b64b64b64b64b64b";
const UNKNOWN_PATIENT_ID = "64b64b64b64b64b64b64b64c";

const samplePatient = {
  _id: KNOWN_PATIENT_ID,
  name: "Laila Mostafa",
  age: 29,
  gender: "Female",
  phone: "01098765432",
};

const buildAppointment = (patientId) => ({
  patient: patientId,
  doctorName: "Dr. Omar Fathy",
  date: "2026-08-01",
  time: "10:30",
  reason: "Follow-up consultation",
  status: "Scheduled",
});

// Resolves with samplePatient for the known id, and null (not found)
// for anything else - mirroring fetchPatientById's real behavior.
const mockPatientLookup = () => {
  fetchPatientById.mockImplementation(async (id) =>
    id === KNOWN_PATIENT_ID ? samplePatient : null
  );
};

beforeEach(() => {
  jest.clearAllMocks();
  mockPatientLookup();
});

describe("Appointment API", () => {
  describe("GET /api/appointments", () => {
    it("returns an empty list when there are no appointments", async () => {
      const res = await request(app).get("/api/appointments");

      expect(res.statusCode).toBe(200);
      expect(res.body.data).toEqual([]);
    });

    it("returns all appointments enriched with patient info from the patients service", async () => {
      await Appointment.create(buildAppointment(KNOWN_PATIENT_ID));

      const res = await request(app).get("/api/appointments");

      expect(res.statusCode).toBe(200);
      expect(res.body.count).toBe(1);
      expect(res.body.data[0].patient.name).toBe(samplePatient.name);
    });
  });

  describe("GET /api/appointments/:id", () => {
    it("returns a single appointment by id", async () => {
      const created = await Appointment.create(buildAppointment(KNOWN_PATIENT_ID));

      const res = await request(app).get(`/api/appointments/${created._id}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.data._id).toBe(created._id.toString());
    });

    it("returns 404 for a non-existent appointment", async () => {
      const res = await request(app).get("/api/appointments/64b64b64b64b64b64b64b64b");

      expect(res.statusCode).toBe(404);
    });
  });

  describe("POST /api/appointments", () => {
    it("creates a new appointment for an existing patient", async () => {
      const res = await request(app)
        .post("/api/appointments")
        .send(buildAppointment(KNOWN_PATIENT_ID));

      expect(res.statusCode).toBe(201);
      expect(res.body.data.doctorName).toBe("Dr. Omar Fathy");
      expect(res.body.data.status).toBe("Scheduled");
      expect(fetchPatientById).toHaveBeenCalledWith(KNOWN_PATIENT_ID);
    });

    it("returns 404 when the referenced patient does not exist in the patients service", async () => {
      const res = await request(app)
        .post("/api/appointments")
        .send(buildAppointment(UNKNOWN_PATIENT_ID));

      expect(res.statusCode).toBe(404);
    });

    it("returns 400 when required fields are missing", async () => {
      const res = await request(app).post("/api/appointments").send({ doctorName: "Dr. X" });

      expect(res.statusCode).toBe(400);
    });
  });

  describe("PUT /api/appointments/:id", () => {
    it("updates the status of an existing appointment", async () => {
      const created = await Appointment.create(buildAppointment(KNOWN_PATIENT_ID));

      const res = await request(app)
        .put(`/api/appointments/${created._id}`)
        .send({ status: "Completed" });

      expect(res.statusCode).toBe(200);
      expect(res.body.data.status).toBe("Completed");
    });

    it("returns 404 when updating a non-existent appointment", async () => {
      const res = await request(app)
        .put("/api/appointments/64b64b64b64b64b64b64b64b")
        .send({ status: "Completed" });

      expect(res.statusCode).toBe(404);
    });
  });

  describe("DELETE /api/appointments/:id", () => {
    it("deletes an existing appointment", async () => {
      const created = await Appointment.create(buildAppointment(KNOWN_PATIENT_ID));

      const res = await request(app).delete(`/api/appointments/${created._id}`);

      expect(res.statusCode).toBe(200);

      const inDb = await Appointment.findById(created._id);
      expect(inDb).toBeNull();
    });

    it("returns 404 when deleting a non-existent appointment", async () => {
      const res = await request(app).delete("/api/appointments/64b64b64b64b64b64b64b64b");

      expect(res.statusCode).toBe(404);
    });
  });
});
