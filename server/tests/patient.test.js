import request from "supertest";
import app from "../app.js";
import Patient from "../models/Patient.js";

const samplePatient = {
  name: "Ahmed Hassan",
  age: 34,
  gender: "Male",
  phone: "01012345678",
  email: "ahmed.hassan@example.com",
  medicalCondition: "Hypertension",
};

describe("Patient API", () => {
  describe("GET /api/patients", () => {
    it("returns an empty list when there are no patients", async () => {
      const res = await request(app).get("/api/patients");

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toEqual([]);
    });

    it("returns all patients", async () => {
      await Patient.create(samplePatient);

      const res = await request(app).get("/api/patients");

      expect(res.statusCode).toBe(200);
      expect(res.body.count).toBe(1);
      expect(res.body.data[0].name).toBe(samplePatient.name);
    });

    it("filters patients by the search query parameter", async () => {
      await Patient.create(samplePatient);
      await Patient.create({ ...samplePatient, name: "Sara Youssef", email: "sara@example.com" });

      const res = await request(app).get("/api/patients?search=Sara");

      expect(res.statusCode).toBe(200);
      expect(res.body.count).toBe(1);
      expect(res.body.data[0].name).toBe("Sara Youssef");
    });
  });

  describe("GET /api/patients/:id", () => {
    it("returns a single patient by id", async () => {
      const created = await Patient.create(samplePatient);

      const res = await request(app).get(`/api/patients/${created._id}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.data._id).toBe(created._id.toString());
    });

    it("returns 404 for a non-existent patient", async () => {
      const res = await request(app).get("/api/patients/64b64b64b64b64b64b64b64b");

      expect(res.statusCode).toBe(404);
      expect(res.body.success).toBe(false);
    });
  });

  describe("POST /api/patients", () => {
    it("creates a new patient with valid data", async () => {
      const res = await request(app).post("/api/patients").send(samplePatient);

      expect(res.statusCode).toBe(201);
      expect(res.body.data.name).toBe(samplePatient.name);

      const inDb = await Patient.findOne({ email: samplePatient.email });
      expect(inDb).not.toBeNull();
    });

    it("returns 400 when required fields are missing", async () => {
      const res = await request(app).post("/api/patients").send({ name: "Incomplete Patient" });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe("PUT /api/patients/:id", () => {
    it("updates an existing patient", async () => {
      const created = await Patient.create(samplePatient);

      const res = await request(app)
        .put(`/api/patients/${created._id}`)
        .send({ medicalCondition: "Type 2 Diabetes" });

      expect(res.statusCode).toBe(200);
      expect(res.body.data.medicalCondition).toBe("Type 2 Diabetes");
    });

    it("returns 404 when updating a non-existent patient", async () => {
      const res = await request(app)
        .put("/api/patients/64b64b64b64b64b64b64b64b")
        .send({ medicalCondition: "Asthma" });

      expect(res.statusCode).toBe(404);
    });
  });

  describe("DELETE /api/patients/:id", () => {
    it("deletes an existing patient", async () => {
      const created = await Patient.create(samplePatient);

      const res = await request(app).delete(`/api/patients/${created._id}`);

      expect(res.statusCode).toBe(200);

      const inDb = await Patient.findById(created._id);
      expect(inDb).toBeNull();
    });

    it("returns 404 when deleting a non-existent patient", async () => {
      const res = await request(app).delete("/api/patients/64b64b64b64b64b64b64b64b");

      expect(res.statusCode).toBe(404);
    });
  });

  describe("status and notes (Medical Records)", () => {
    it("defaults status to 'Stable' and notes to an empty string when not provided", async () => {
      const res = await request(app).post("/api/patients").send(samplePatient);

      expect(res.statusCode).toBe(201);
      expect(res.body.data.status).toBe("Stable");
      expect(res.body.data.notes).toBe("");
    });

    it("accepts a valid status and notes on create", async () => {
      const res = await request(app)
        .post("/api/patients")
        .send({ ...samplePatient, status: "Critical", notes: "Admitted for observation." });

      expect(res.statusCode).toBe(201);
      expect(res.body.data.status).toBe("Critical");
      expect(res.body.data.notes).toBe("Admitted for observation.");
    });

    it("rejects an invalid status value", async () => {
      const res = await request(app)
        .post("/api/patients")
        .send({ ...samplePatient, status: "NotARealStatus" });

      expect(res.statusCode).toBe(400);
    });

    it("updates status and notes via PUT (the Medical Records 'Update Record' flow)", async () => {
      const created = await Patient.create(samplePatient);

      const res = await request(app)
        .put(`/api/patients/${created._id}`)
        .send({ status: "Monitoring", notes: "Follow-up scheduled in two weeks." });

      expect(res.statusCode).toBe(200);
      expect(res.body.data.status).toBe("Monitoring");
      expect(res.body.data.notes).toBe("Follow-up scheduled in two weeks.");
    });
  });
});
