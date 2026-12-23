import { Routes, Route } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute.jsx';
import RoleRoute from './RoleRoute.jsx';
import { ROLES } from '../utils/constants.js';

import Home from '../pages/public/Home.jsx';
import DoctorProfile from '../pages/public/DoctorProfile.jsx';
import Login from '../pages/public/Login.jsx';
import Register from '../pages/public/Register.jsx';
import NotFound from '../pages/public/NotFound.jsx';

import PatientDashboard from '../pages/patient/PatientDashboard.jsx';
import BookAppointment from '../pages/patient/BookAppointment.jsx';
import MyAppointments from '../pages/patient/MyAppointments.jsx';
import AppointmentDetail from '../pages/patient/AppointmentDetail.jsx';
import MedicalRecords from '../pages/patient/MedicalRecords.jsx';
import MyPrescriptions from '../pages/patient/MyPrescriptions.jsx';
import PrescriptionView from '../pages/patient/PrescriptionView.jsx';
import WriteReview from '../pages/patient/WriteReview.jsx';
import PatientProfile from '../pages/patient/PatientProfile.jsx';

import DoctorDashboard from '../pages/doctor/DoctorDashboard.jsx';
import DoctorAppointments from '../pages/doctor/DoctorAppointments.jsx';
import DoctorAppointmentDetail from '../pages/doctor/DoctorAppointmentDetail.jsx';
import WritePrescription from '../pages/doctor/WritePrescription.jsx';
import EditDoctorProfile from '../pages/doctor/EditDoctorProfile.jsx';
import AvailabilityManager from '../pages/doctor/AvailabilityManager.jsx';

import AdminDashboard from '../pages/admin/AdminDashboard.jsx';
import AdminUsers from '../pages/admin/AdminUsers.jsx';
import AdminDoctors from '../pages/admin/AdminDoctors.jsx';
import AdminAppointments from '../pages/admin/AdminAppointments.jsx';
import AdminSpecializations from '../pages/admin/AdminSpecializations.jsx';
import Profile from '../pages/Profile.jsx';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/doctors/:id" element={<DoctorProfile />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/profile" element={<Profile />} />

        <Route element={<RoleRoute allow={ROLES.PATIENT} />}>
          <Route path="/patient/dashboard" element={<PatientDashboard />} />
          <Route path="/patient/book/:doctorId" element={<BookAppointment />} />
          <Route path="/patient/appointments" element={<MyAppointments />} />
          <Route path="/patient/appointments/:id" element={<AppointmentDetail />} />
          <Route path="/patient/records" element={<MedicalRecords />} />
          <Route path="/patient/prescriptions" element={<MyPrescriptions />} />
          <Route path="/patient/prescriptions/:id" element={<PrescriptionView />} />
          <Route path="/patient/reviews/:appointmentId" element={<WriteReview />} />
          <Route path="/patient/profile" element={<PatientProfile />} />
        </Route>

        <Route element={<RoleRoute allow={ROLES.DOCTOR} />}>
          <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
          <Route path="/doctor/appointments" element={<DoctorAppointments />} />
          <Route path="/doctor/appointments/:id" element={<DoctorAppointmentDetail />} />
          <Route path="/doctor/prescription/:appointmentId" element={<WritePrescription />} />
          <Route path="/doctor/profile" element={<EditDoctorProfile />} />
          <Route path="/doctor/availability" element={<AvailabilityManager />} />
        </Route>

        <Route element={<RoleRoute allow={ROLES.ADMIN} />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/admin/doctors" element={<AdminDoctors />} />
          <Route path="/admin/appointments" element={<AdminAppointments />} />
          <Route path="/admin/specializations" element={<AdminSpecializations />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}