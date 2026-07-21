import { useEffect, useState } from "react";
import { patientsSocket, appointmentsSocket } from "../lib/sockets.js";
import { queryClient } from "../lib/queryClient.js";
import { patientKeys } from "./usePatients.js";
import { appointmentKeys } from "./useAppointments.js";

/**
 * Subscribes to real-time patient/appointment events broadcast by the
 * backend and appointment services, and invalidates the matching React
 * Query caches whenever one arrives. This is what makes edits made on
 * one device show up on every other connected dashboard within seconds,
 * with no manual refresh:
 *
 *   nurse edits a patient on Device A
 *     -> backend saves it, then emits "patient:updated" over Socket.IO
 *     -> every OTHER connected browser (Device B, C, ...) receives it here
 *     -> that browser's "patients" queries are invalidated
 *     -> React Query refetches them in the background and re-renders
 *
 * Mount this once, near the root of the app (see App.jsx) - it doesn't
 * render anything itself, it just keeps the cache in sync for as long
 * as the app is open.
 */
const useRealtimeSync = () => {
  const [patientsConnected, setPatientsConnected] = useState(patientsSocket.connected);
  const [appointmentsConnected, setAppointmentsConnected] = useState(appointmentsSocket.connected);

  useEffect(() => {
    const invalidatePatients = () => queryClient.invalidateQueries({ queryKey: patientKeys.all });
    const invalidateAppointments = () =>
      queryClient.invalidateQueries({ queryKey: appointmentKeys.all });

    patientsSocket.on("connect", () => setPatientsConnected(true));
    patientsSocket.on("disconnect", () => setPatientsConnected(false));
    patientsSocket.on("patient:created", invalidatePatients);
    patientsSocket.on("patient:updated", invalidatePatients);
    patientsSocket.on("patient:deleted", invalidatePatients);

    appointmentsSocket.on("connect", () => setAppointmentsConnected(true));
    appointmentsSocket.on("disconnect", () => setAppointmentsConnected(false));
    appointmentsSocket.on("appointment:created", invalidateAppointments);
    appointmentsSocket.on("appointment:updated", invalidateAppointments);
    appointmentsSocket.on("appointment:deleted", invalidateAppointments);

    // An appointment change also affects the Dashboard's "recent
    // appointments" list, which already lives under appointmentKeys.all,
    // and the appointment payload always carries the patient's basic
    // info too - no separate patients refetch is needed here.

    return () => {
      patientsSocket.off("connect");
      patientsSocket.off("disconnect");
      patientsSocket.off("patient:created", invalidatePatients);
      patientsSocket.off("patient:updated", invalidatePatients);
      patientsSocket.off("patient:deleted", invalidatePatients);

      appointmentsSocket.off("connect");
      appointmentsSocket.off("disconnect");
      appointmentsSocket.off("appointment:created", invalidateAppointments);
      appointmentsSocket.off("appointment:updated", invalidateAppointments);
      appointmentsSocket.off("appointment:deleted", invalidateAppointments);
    };
  }, []);

  return {
    isLive: patientsConnected && appointmentsConnected,
    patientsConnected,
    appointmentsConnected,
  };
};

export default useRealtimeSync;
