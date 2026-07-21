import axios from "axios";

// The patients (backend) and appointments services are separate
// containers, each published on its own host port. The browser calls
// those published ports directly - it never talks to internal Docker
// service names (that resolution only works container-to-container).
const PATIENTS_API_URL = import.meta.env.VITE_PATIENTS_API_URL || "http://localhost:5000/api";
const APPOINTMENTS_API_URL = import.meta.env.VITE_APPOINTMENTS_API_URL || "http://localhost:5001/api";

const patientsClient = axios.create({
  baseURL: PATIENTS_API_URL,
  headers: { "Content-Type": "application/json" },
});

const appointmentsClient = axios.create({
  baseURL: APPOINTMENTS_API_URL,
  headers: { "Content-Type": "application/json" },
});

// Normalizes Axios/network errors into a single readable message so
// components don't need to know about Axios's error shape.
const handleError = (error) => {
  const message =
    error?.response?.data?.message ||
    error?.message ||
    "Something went wrong. Please try again.";
  throw new Error(message);
};

/* ---------------------------- Patients API ---------------------------- */

export const patientApi = {
  getAll: async (search = "") => {
    try {
      const query = search ? `?search=${encodeURIComponent(search)}` : "";
      const { data } = await patientsClient.get(`/patients${query}`);
      return data.data;
    } catch (error) {
      handleError(error);
    }
  },

  getById: async (id) => {
    try {
      const { data } = await patientsClient.get(`/patients/${id}`);
      return data.data;
    } catch (error) {
      handleError(error);
    }
  },

  create: async (payload) => {
    try {
      const { data } = await patientsClient.post("/patients", payload);
      return data.data;
    } catch (error) {
      handleError(error);
    }
  },

  update: async (id, payload) => {
    try {
      const { data } = await patientsClient.put(`/patients/${id}`, payload);
      return data.data;
    } catch (error) {
      handleError(error);
    }
  },

  remove: async (id) => {
    try {
      await patientsClient.delete(`/patients/${id}`);
    } catch (error) {
      handleError(error);
    }
  },
};

/* -------------------------- Appointments API --------------------------- */

export const appointmentApi = {
  getAll: async () => {
    try {
      const { data } = await appointmentsClient.get("/appointments");
      return data.data;
    } catch (error) {
      handleError(error);
    }
  },

  getById: async (id) => {
    try {
      const { data } = await appointmentsClient.get(`/appointments/${id}`);
      return data.data;
    } catch (error) {
      handleError(error);
    }
  },

  create: async (payload) => {
    try {
      const { data } = await appointmentsClient.post("/appointments", payload);
      return data.data;
    } catch (error) {
      handleError(error);
    }
  },

  update: async (id, payload) => {
    try {
      const { data } = await appointmentsClient.put(`/appointments/${id}`, payload);
      return data.data;
    } catch (error) {
      handleError(error);
    }
  },

  remove: async (id) => {
    try {
      await appointmentsClient.delete(`/appointments/${id}`);
    } catch (error) {
      handleError(error);
    }
  },
};

export { patientsClient, appointmentsClient };
