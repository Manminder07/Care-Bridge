# CareBridge — 2-Developer Project Plan & Work Distribution

> **Reference:** [CareBridge - MERN Group Project Assignment (Healthcare).md](./CareBridge%20-%20MERN%20Group%20Project%20Assignment%20(Healthcare).md)

## 1. Team Distribution Strategy (Vertical Slices)

Both developers build **end-to-end vertical slices** (MongoDB models, Express controllers/routes/validators, and React pages/components) so every member can explain the full flow of their modules in interviews and viva.

| Dimension | Developer A — Platform, Discovery & Scheduling | Developer B — Care Delivery, Records & Outcomes |
| :--- | :--- | :--- |
| **Modules** | M1 (Auth & Users), M2 (Profiles & Uploads), M3 (Specializations), M4 (Doctor Discovery & Verification), M5 (Availability & Slot Engine), M11 (Admin Core) | M6 (Appointments), M7 (Prescriptions), M8 (Medical Records & Sharing), M9 (Reviews & Ratings), M10 (Dashboards), M11 (Admin Appointments) |
| **Collections** | `User`, `Specialization`, `DoctorProfile`, `Availability` | `Appointment`, `Prescription`, `MedicalRecord`, `Review` |
| **API Routes (49)** | **25 routes:** `#1–16`, `#18–21`, `#44–48` | **24 routes:** `#17`, `#22–43`, `#49` |
| **Business Rules** | BR3 (slot generation), BR4, BR11 (role guards), BR14 | BR1, BR2, BR3 (booking checks), BR5, BR6, BR7, BR8, BR9, BR10, BR11, BR12, BR13 |
| **Ops & Docs** | Repo setup, MongoDB Atlas, Backend deploy (Render/Railway), Seed Pt 1, Postman Pt 1 | Frontend deploy (Vercel/Netlify), ER Diagram, Seed Pt 2, Postman Pt 2 |

---

## 2. Exact Route Assignment (49 Routes)

### Developer A (25 Routes)
- **Auth & Users:** `#1` `POST /api/auth/register`, `#2` `POST /api/auth/login`, `#3` `GET /api/auth/me`, `#4` `PUT /api/auth/change-password`, `#5` `PUT /api/users/profile`, `#6` `PUT /api/users/avatar`, `#7` `DELETE /api/users/avatar`
- **Specializations:** `#8` `GET /api/specializations`, `#9` `POST /api/specializations`, `#10` `PUT /api/specializations/:id`, `#11` `DELETE /api/specializations/:id`
- **Doctors:** `#12` `GET /api/doctors`, `#13` `GET /api/doctors/:id`, `#14` `PUT /api/doctors/profile`, `#15` `PUT /api/doctors/license`, `#16` `GET /api/doctors/:id/slots?date=YYYY-MM-DD`
- **Availability:** `#18` `GET /api/availability/my`, `#19` `PUT /api/availability`, `#20` `POST /api/availability/leaves`, `#21` `DELETE /api/availability/leaves/:leaveId`
- **Admin Core:** `#44` `GET /api/admin/stats`, `#45` `GET /api/admin/users`, `#46` `PATCH /api/admin/users/:id/status`, `#47` `GET /api/admin/doctors`, `#48` `PATCH /api/admin/doctors/:id/verify`

### Developer B (24 Routes)
- **Appointments:** `#22` `POST /api/appointments`, `#23` `GET /api/appointments/my`, `#24` `GET /api/appointments/doctor`, `#25` `GET /api/appointments/:id`, `#26` `PATCH /api/appointments/:id/cancel`, `#27` `PATCH /api/appointments/:id/confirm`, `#28` `PATCH /api/appointments/:id/complete`, `#29` `PATCH /api/appointments/:id/no-show`, `#30` `PATCH /api/appointments/:id/share-records`, `#49` `GET /api/admin/appointments`
- **Prescriptions:** `#31` `POST /api/appointments/:id/prescription`, `#32` `PUT /api/prescriptions/:id`, `#33` `GET /api/prescriptions/my`, `#34` `GET /api/prescriptions/:id`
- **Medical Records:** `#35` `POST /api/records`, `#36` `GET /api/records/my`, `#37` `GET /api/records/:id`, `#38` `DELETE /api/records/:id`
- **Reviews:** `#17` `GET /api/doctors/:id/reviews`, `#39` `POST /api/appointments/:id/review`, `#40` `PUT /api/reviews/:id`, `#41` `DELETE /api/reviews/:id`
- **Dashboards:** `#42` `GET /api/dashboard/patient`, `#43` `GET /api/dashboard/doctor`

---

## 3. Screen Ownership (Section 10)

### Developer A Screens
- **Public:** Home (doctor search, filters, sort, pagination), Doctor Public Profile (embeds Dev A's `SlotPicker` + Dev B's `ReviewList`), Login, Register, 404 Page
- **Logged In / Doctor:** User Profile & Avatar + Change Password, Doctor Profile & License Upload, Doctor Availability & Leave Management
- **Admin:** Admin Dashboard, Manage Users, Doctor Verification Queue (with license viewer), Specializations

### Developer B Screens
- **Patient:** Patient Dashboard, Book Appointment (uses Dev A's `SlotPicker`), My Appointments, Appointment Detail (attach/view shared records), Medical Records, My Prescriptions, Printable Prescription View, Write/Edit Review
- **Doctor:** Doctor Dashboard, Appointments (Today & Upcoming), Appointment Detail (confirm/complete/no-show/cancel + shared records), Write/Edit Prescription
- **Admin:** All Appointments (read-only with filters)

---

## 4. 2-Week (14-Day) Sprint Plan

- **Days 1–2 (Shared Foundation & Contracts):** Repo & branch protection, Express app + security middleware + error handler + Multer/Cloudinary, all 8 Mongoose models, `constants.js`, `timeUtils.js`, React/Vite/Tailwind/Router/Axios/`AuthContext` + Educational Banner + reusable UI primitives.
- **Days 3–5 (Core Backend APIs):**
  - Dev A: Auth/Users (`#1–7`), Specializations (`#8–11`), Doctor Profile/License/Search (`#12–15`), Availability & `slotService.js` (`#16, #18–21`).
  - Dev B: Medical Records (`#35–38`), Appointments booking & lifecycle (`#22–30`).
- **Days 6–8 (Remaining APIs + Primary UI):**
  - Dev A: Admin endpoints (`#44–48`), Login/Register, Home Search, Doctor Public Profile + `SlotPicker`, Doctor Availability UI.
  - Dev B: Prescriptions (`#31–34`), Reviews + rating recalculation (`#17, #39–41`), Dashboards (`#42–43`), Admin Appointments (`#49`), Booking & My/Doctor Appointments UI.
- **Days 9–10 (Remaining Screens & Integration):** Complete Profile/License/Admin UIs (Dev A) and Records/Appointment Detail/Printable Prescription/Reviews/Dashboards/Admin Appointments UIs (Dev B).
- **Days 11–12 (Seed, BR1–BR14 Audit & Postman):** Build `server/seed.js`, verify every business rule BR1–BR14, export full Postman collection with negative tests (`400`, `401`, `403`, `404`, `409`).
- **Days 13–14 (Deploy, Docs & Demo):** Deploy Atlas + Render/Railway (Dev A) and Vercel/Netlify (Dev B), finalize `README.md` (with test credentials & AI Usage Declaration), ER Diagram, and 3–5 min demo video.

---

## 5. Git & Security Rules

1. Protect `main`: work in `feature/<module-name>` branches and merge only via PR reviewed by the other developer.
2. Aim for **25–35+ meaningful commits** per developer.
3. Never log passwords, JWTs, or medical record/license file links.
4. Keep the `"Educational project. Not for real medical use."` banner visible across all pages.
