import { Routes, Route, useLocation } from "react-router-dom";
import Sidebar from "./components/Sidebar.jsx";
import Navbar from "./components/Navbar.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Patients from "./pages/Patients.jsx";
import AddPatient from "./pages/AddPatient.jsx";
import EditPatient from "./pages/EditPatient.jsx";
import Appointments from "./pages/Appointments.jsx";
import AddAppointment from "./pages/AddAppointment.jsx";
import EditAppointment from "./pages/EditAppointment.jsx";
import MedicalRecords from "./pages/MedicalRecords.jsx";
import NotFound from "./pages/NotFound.jsx";
import useRealtimeSync from "./hooks/useRealtimeSync.js";
import "./styles/layout.css";

const PAGE_TITLES = {
  "/": "Dashboard",
  "/patients": "Patients",
  "/patients/add": "Add Patient",
  "/appointments": "Appointments",
  "/appointments/add": "Add Appointment",
  "/medical-records": "Medical Records",
};

const getTitle = (pathname) => {
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname];
  if (pathname.startsWith("/patients/edit")) return "Edit Patient";
  if (pathname.startsWith("/appointments/edit")) return "Edit Appointment";
  return "MediTrack";
};

function App() {
  const location = useLocation();
  // Mounted once here so the socket listeners (and the cache
  // invalidation they trigger) stay active for the app's whole lifetime,
  // regardless of which page is currently showing.
  const { isLive } = useRealtimeSync();

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="app-main">
        <Navbar title={getTitle(location.pathname)} isLive={isLive} />
        <main className="app-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/patients" element={<Patients />} />
            <Route path="/patients/add" element={<AddPatient />} />
            <Route path="/patients/edit/:id" element={<EditPatient />} />
            <Route path="/appointments" element={<Appointments />} />
            <Route path="/appointments/add" element={<AddAppointment />} />
            <Route path="/appointments/edit/:id" element={<EditAppointment />} />
            <Route path="/medical-records" element={<MedicalRecords />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default App;
