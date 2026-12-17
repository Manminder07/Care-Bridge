# CareBridge — 2-Developer Implementation & Work Distribution Plan

This plan adapts the [CareBridge MERN Assignment](file:///c:/Users/MSI%20GAMING/Documents/Web/Web%20Develpoment/Back-End/TEST/Carebridge/CareBridge%20-%20MERN%20Group%20Project%20Assignment%20(Healthcare).md) from a 3–4 person team to **2 developers** over the **2-week (14-day)** timeline while strictly obeying the assignment's **vertical-slice rule** (every developer builds both backend and frontend for their assigned modules).

> [!IMPORTANT]
> **Core Scope First:** Sections 5–12 (all 49 routes, 8 collections, BR1–BR14, Cloudinary uploads, seed script, and deployment) are **mandatory**. Bonus features (Section 16) should only be attempted after Day 11 if all core tests and deployment pass.

---

## 1. Distribution Strategy & Ownership Summary

The modules are split along natural domain boundaries so both developers own nearly identical workloads (**25 routes vs. 24 routes**), clear UI screens, and minimal merge conflicts:

| Dimension | Developer A — **Platform, Discovery & Scheduling** | Developer B — **Care Delivery, Records & Outcomes** |
| :--- | :--- | :--- |
| **Core Theme** | Identity, Doctor Supply, Availability/Slot Engine & Admin Moderation | Appointments Lifecycle, Prescriptions, Medical Records, Reviews & Dashboards |
| **Modules** | M1 (Auth & Users), M2 (Profiles & Uploads), M3 (Specializations), M4 (Doctor Discovery & Verification), M5 (Availability & Slots), M11 (Admin Core) | M6 (Appointments), M7 (Prescriptions), M8 (Medical Records & Sharing), M9 (Reviews & Ratings), M10 (Patient & Doctor Dashboards), M11 (Admin Appointments) |
| **Collections Owned** | `User`, `Specialization`, `DoctorProfile`, `Availability` | `Appointment`, `Prescription`, `MedicalRecord`, `Review` |
| **API Routes** | **25 routes** (`#1–16`, `#18–21`, `#44–48`) | **24 routes** (`#17`, `#22–43`, `#49`) |
| **Business Rules** | BR3 (slot generation), BR4, BR11 (role guards), BR14 | BR1, BR2, BR3 (booking checks), BR5, BR6, BR7, BR8, BR9, BR10, BR11, BR12, BR13 |
| **Deployment & Ops** | Repo/CI setup, MongoDB Atlas, Backend deploy (Render/Railway), Seed Pt 1 | Frontend deploy (Vercel/Netlify), Postman integration suite, ER Diagram, Seed Pt 2 |

---

## 2. Shared Contracts & Anti-Conflict Architecture (Days 1–2)

To allow both developers to work in parallel without blocking each other or duplicating logic, **all 8 Mongoose models and shared utilities are locked in during Days 1–2**:

1. **Shared Constants (`server/utils/constants.js`)**:
   - Roles: `patient`, `doctor`, `admin`
   - Doctor verification: `Pending`, `Approved`, `Rejected`
   - Appointment statuses: `Booked`, `Confirmed`, `Completed`, `Cancelled`, `NoShow`
   - Medical record types: `Lab Report`, `X-Ray`, `Scan`, `Prescription`, `Other`
   - Slot durations: `15`, `20`, `30`
2. **Unified API Response & Error Format (`server/middleware/errorHandler.js`)**:
   - Lists: `{ success: true, data: [], pagination: { page, limit, total, totalPages, hasNext, hasPrev } }`
   - Errors: `{ success: false, message, errors? }` handling Mongoose `CastError` (400), duplicate key `11000` (409), Joi/Zod/express-validator (400), and custom `AppError` (400/401/403/404/409).
3. **Shared Time Utility (`server/utils/timeUtils.js`)**:
   - Treats all `YYYY-MM-DD` and `HH:mm` values consistently in clinic local time (avoids UTC midnight drift for BR3, BR5, BR6).
4. **Cross-Module Service (`server/services/slotService.js`)**:
   - **Developer A** builds `getDoctorSlotsForDate(doctorProfileId, dateStr)` and `isSlotBookable(...)`.
   - **Developer B** calls this service directly inside `POST /api/appointments` so slot validation logic is never duplicated.
5. **Static vs. Dynamic Express Route Ordering**:
   - Always register static routes (`/my`, `/doctor`, `/profile`, `/license`) **before** `/:id` routes in every router file.

---

## 3. Detailed Module & Route Breakdown

### Developer A: Platform, Discovery & Scheduling (25 Routes)

#### Backend Ownership
- **Shared Server Foundation** (with Dev B review):
  - `server/app.js`, `server/server.js`, `server/config/db.js`, `server/config/cloudinary.js`
  - `server/middleware/auth.js` (`protect` checks JWT + `user.isBlocked` for **BR14**; `authorize(...roles)` for **BR11**)
  - `server/middleware/upload.js` (Multer memory/cloudinary filters: photos `JPG/PNG/WEBP`; license & records `PDF/JPG/PNG`, max 5 MB)
  - `server/middleware/rateLimiter.js` (on `/api/auth/login` and `/api/auth/register`)
  - `server/middleware/errorHandler.js`, `server/middleware/validate.js`
- **Module 1 & 2 — Auth & User Profiles (`User` model)**:
  - `#1` `POST /api/auth/register` (Public; reject `role: "admin"` with 400)
  - `#2` `POST /api/auth/login` (Public; block if `isBlocked` — **BR14**)
  - `#3` `GET /api/auth/me` (Logged in)
  - `#4` `PUT /api/auth/change-password` (Logged in)
  - `#5` `PUT /api/users/profile` (Logged in; common + patient fields)
  - `#6` `PUT /api/users/avatar` (Logged in; deletes previous Cloudinary `publicId`)
  - `#7` `DELETE /api/users/avatar` (Logged in; deletes Cloudinary `publicId`)
- **Module 3 — Specializations (`Specialization` model)**:
  - `#8` `GET /api/specializations` (Public)
  - `#9` `POST /api/specializations` (Admin)
  - `#10` `PUT /api/specializations/:id` (Admin)
  - `#11` `DELETE /api/specializations/:id` (Admin; fail with 409/400 if any `DoctorProfile` references it — **BR14**)
- **Module 4 & 5 — Doctors, Verification & Availability (`DoctorProfile`, `Availability` models)**:
  - `#12` `GET /api/doctors` (Public; `q`, `specialization`, `city`, `maxFee`, `minExperience`, `minRating`, `sort`, `page`, `limit <= 50`; Approved + non-blocked only — **BR4**)
  - `#13` `GET /api/doctors/:id` (Public; Approved + non-blocked only — **BR4**)
  - `#14` `PUT /api/doctors/profile` (Doctor)
  - `#15` `PUT /api/doctors/license` (Doctor; PDF/JPG/PNG, cleanup old Cloudinary file)
  - `#16` `GET /api/doctors/:id/slots?date=YYYY-MM-DD` (Public; generates slots from weekly schedule, marks booked `Appointment`s, leave dates, and past slots today as `isAvailable: false`)
  - `#18` `GET /api/availability/my` (Doctor)
  - `#19` `PUT /api/availability` (Doctor; weekly schedule + slotDuration 15/20/30)
  - `#20` `POST /api/availability/leaves` (Doctor)
  - `#21` `DELETE /api/availability/leaves/:leaveId` (Doctor)
- **Module 11 — Admin Core**:
  - `#44` `GET /api/admin/stats` (Admin; total patients, doctors, pending verifications, appointments & breakdown by status)
  - `#45` `GET /api/admin/users` (Admin; search, role filter, pagination)
  - `#46` `PATCH /api/admin/users/:id/status` (Admin; block/unblock)
  - `#47` `GET /api/admin/doctors` (Admin; filter by `verificationStatus`, includes license URL)
  - `#48` `PATCH /api/admin/doctors/:id/verify` (Admin; `Approved` or `Rejected` + `rejectionReason`)

#### Frontend Ownership (Developer A)
- **App Shell & Shared UI**: `client/src/api/axios.js` (JWT header + 401 auto-logout), `AuthContext.jsx`, `ProtectedRoute.jsx`, `RoleRoute.jsx`, Educational Banner (`"Educational project. Not for real medical use."`), Role-based Navbar/Sidebar, `LoadingSpinner`, `EmptyState`, `ConfirmDialog`, `404` page.
- **Public Pages**: Home (Doctor Search + Filters + Pagination), Doctor Public Profile (embeds Dev A's `SlotPicker` + Dev B's `ReviewList`), Login, Register.
- **Common/Doctor/Admin Pages**: User Profile & Avatar + Change Password, Doctor Profile & License Upload, Doctor Availability & Leave Management, Admin Dashboard, Admin Users, Admin Doctor Verification Queue (license preview + approve/reject), Admin Specializations.

---

### Developer B: Care Delivery, Records & Outcomes (24 Routes)

#### Backend Ownership
- **All 4 Care Models** (defined in Days 1–2): `Appointment` (with compound index `(doctor, date, startTime)`), `Prescription` (unique `appointment`), `MedicalRecord`, `Review` (unique `appointment`).
- **Module 6 — Appointments (`Appointment` model)**:
  - `#22` `POST /api/appointments` (Patient only — **BR11**; validates **BR1** doctor slot conflict -> 409, **BR2** patient slot conflict -> 409, **BR3** valid schedule/non-leave/future/within 30 days, **BR4** approved & unblocked doctor, **BR12** copies current fee into `appointment.fee`, validates `sharedRecords` belong to patient)
  - `#23` `GET /api/appointments/my` (Patient; status, date, pagination)
  - `#24` `GET /api/appointments/doctor` (Doctor; today/upcoming, date, status, pagination)
  - `#25` `GET /api/appointments/:id` (Involved Patient or Doctor only — **BR8**)
  - `#26` `PATCH /api/appointments/:id/cancel` (Patient >= 2h before slot on `Booked`/`Confirmed`, or Doctor with reason; saves `cancelledBy` & `cancelReason` — **BR5**)
  - `#27` `PATCH /api/appointments/:id/confirm` (Doctor owner; `Booked -> Confirmed` — **BR6**)
  - `#28` `PATCH /api/appointments/:id/complete` (Doctor owner; `Confirmed -> Completed`; disallow before appointment date — **BR6**)
  - `#29` `PATCH /api/appointments/:id/no-show` (Doctor owner; `Confirmed -> NoShow`; only after slot time passed — **BR6**)
  - `#30` `PATCH /api/appointments/:id/share-records` (Patient owner; attach records to `Booked`/`Confirmed` appointment — **BR8**)
  - `#49` `GET /api/admin/appointments` (Admin; read-only with filters & pagination)
- **Module 7 — Prescriptions (`Prescription` model)**:
  - `#31` `POST /api/appointments/:id/prescription` (Doctor owner; `Completed` appointment only; 1 per appointment -> 409 — **BR7**)
  - `#32` `PUT /api/prescriptions/:id` (Doctor creator only — **BR7**)
  - `#33` `GET /api/prescriptions/my` (Patient; paginated — **BR8**)
  - `#34` `GET /api/prescriptions/:id` (Involved Patient or Doctor only — **BR8**)
- **Module 8 — Medical Records (`MedicalRecord` model)**:
  - `#35` `POST /api/records` (Patient; PDF/JPG/PNG max 5 MB via Cloudinary)
  - `#36` `GET /api/records/my` (Patient; `type` filter, `q` title search, pagination)
  - `#37` `GET /api/records/:id` (Patient owner OR Doctor only if attached to one of their appointments — **BR8**)
  - `#38` `DELETE /api/records/:id` (Patient owner; fail 409/400 if attached to any `Booked`/`Confirmed` appointment; delete Cloudinary file — **BR13**)
- **Module 9 — Reviews & Ratings (`Review` model)**:
  - `#17` `GET /api/doctors/:id/reviews` (Public; paginated)
  - `#39` `POST /api/appointments/:id/review` (Patient owner; `Completed` only; 1 per appointment — **BR9**; updates `DoctorProfile` rating stats — **BR10**)
  - `#40` `PUT /api/reviews/:id` (Patient owner; updates rating stats — **BR10**)
  - `#41` `DELETE /api/reviews/:id` (Patient owner or Admin; updates rating stats — **BR10**)
- **Module 10 — Patient & Doctor Dashboards**:
  - `#42` `GET /api/dashboard/patient` (Patient; next 3 upcoming appointments, completed count, cancelled count, records count, latest prescription)
  - `#43` `GET /api/dashboard/doctor` (Doctor; today's appointments, upcoming count, completed this month, unique patients seen, average rating, estimated monthly earnings via MongoDB aggregation on completed appointment `fee`)

#### Frontend Ownership (Developer B)
- **Patient Pages**: Patient Dashboard, Book Appointment (integrates Dev A's `SlotPicker` + record attachment checklist), My Appointments (status/date filters, cancel dialog), Medical Records (upload, filter, search, delete with confirm dialog), My Prescriptions, Printable Prescription View (`window.print()` print stylesheet), Write/Edit Review form.
- **Shared/Detail Pages**: Appointment Detail (status workflow buttons for doctor, shared records viewer for doctor, attach records for patient, write prescription/review CTAs), Reusable `ReviewList` component (for Dev A's Doctor Profile page).
- **Doctor & Admin Pages**: Doctor Dashboard, Doctor Appointments (Today & Upcoming tabs, Confirm/Complete/NoShow/Cancel dialogs), Write/Edit Prescription form, Admin All Appointments (read-only table with filters).

---

## 4. 2-Week (14-Day) Execution Schedule

| Days | Phase | Developer A Focus | Developer B Focus | Sync Milestone |
| :--- | :--- | :--- | :--- | :--- |
| **Days 1–2** | **Foundation & Contracts** | Init Git repo, `main` protection, server core (`app.js`, error handler, `protect`/`authorize`, Multer/Cloudinary, rate limiter), `User`/`Specialization`/`DoctorProfile`/`Availability` schemas, Client shell + `AuthContext` + layout | Review foundation PR, author `Appointment`/`Prescription`/`MedicalRecord`/`Review` schemas, `timeUtils.js` edge-case helpers, UI component primitives (`ConfirmDialog`, `StatusBadge`, `Pagination`) | All 8 schemas, response/error shapes, and client shell merged to `main` |
| **Days 3–5** | **Core Backend APIs** | Auth + User profile/avatar (`#1–7`), Specializations (`#8–11`), Doctor profile/license/search (`#12–15`), Availability & `slotService.js` (`#16, #18–21`) | Medical Records CRUD & Cloudinary (`#35–38`), Appointments booking & lifecycle (`#22–30`), BR1–BR8 & BR11–BR13 enforcement | All core non-admin APIs tested locally via Postman/Thunder Client |
| **Days 6–8** | **Remaining APIs + First Frontend Slices** | Admin endpoints (`#44–48`); Frontend: Login/Register, Home search & filters, Doctor Public Profile + `SlotPicker`, Doctor Availability UI | Prescriptions (`#31–34`), Reviews + rating recalc (`#17, #39–41`), Dashboards (`#42–43`), Admin Appointments (`#49`); Frontend: Book Appointment, My/Doctor Appointments | Feature-complete backend (49 routes) + primary booking flow working end-to-end |
| **Days 9–10** | **Full Frontend Completion & Integration** | User Profile/Avatar UI, Doctor Profile/License UI, Admin Dashboard, Admin Users, Admin Verification Queue, Admin Specializations | Medical Records UI, Appointment Detail (record sharing + status actions), Prescriptions + Printable view, Reviews UI, Patient & Doctor Dashboards, Admin All Appointments | All screens in Section 10 integrated and PR-reviewed |
| **Days 11–12** | **Seed, Testing & BR Audit** | `seed.js` (Admin, 6+ specs, 5 approved doctors + availability, 2 pending doctors); Audit BR3, BR4, BR11, BR14; Postman routes `#1–16, #18–21, #44–48` + negative tests | `seed.js` (3 patients, sample appointments/records/prescriptions/reviews); Audit BR1, BR2, BR5–BR10, BR12, BR13; Postman routes `#17, #22–43, #49` + negative tests | Full BR1–BR14 checklist verified; unified Postman collection passes |
| **Days 13–14** | **Deployment, Docs & Demo** | Deploy MongoDB Atlas + Backend (Render/Railway), verify CORS & `.env.example`, fix any responsive UI polish | Deploy Frontend (Vercel/Netlify), create ER Diagram, finalize `README.md` (credentials, setup, AI usage declaration), record 3–5 min demo video | Live links verified, >= 15 commits & PRs per dev, viva prep done |

---

## 5. Git Workflow & Quality Gates

- **Branching**: `main` is protected; every feature lives on `feature/<short-name>` (e.g., `feature/auth-users`, `feature/slot-engine`, `feature/appointments-lifecycle`, `feature/medical-records`).
- **PR Reviews**: Every PR requires review by the other developer before merging into `main`, specifically checking:
  - No secrets, tokens, passwords, or report URLs printed via `console.log`.
  - Validation middleware attached to every `POST`/`PUT`/`PATCH` route.
  - Loading, empty, error, and success states on every page, plus confirmation dialogs on delete/cancel.
- **Commit Target**: Each developer aims for **25–35+ meaningful commits** across backend and frontend PRs (well above the 15-commit minimum).

---

## 6. Verification Plan

1. **Automated / Scripted Checks (Optional Bonus or Sanity Verification)**:
   - Run `node server/seed.js` against a clean database and verify counts: 1 admin, >= 6 specializations, 5 approved doctors with availability, 2 pending doctors, 3 patients, and sample appointments.
2. **Postman Negative & Business Rule Suite (Mandatory)**:
   - Verify all 49 routes return expected `200`/`201` on valid payloads and `400`, `401`, `403`, `404`, `409` on invalid inputs.
   - Explicitly test double-booking (`BR1`, `BR2` -> `409`), 2-hour patient cancellation rule (`BR5`), unattached medical record access by a doctor (`BR8` -> `403`), deleting a record attached to an upcoming appointment (`BR13` -> `409`), and blocked user token rejection (`BR14` -> `401`/`403`).
3. **End-to-End Browser Walkthrough (All 3 Roles)**:
   - **Patient**: Search doctor -> check slots -> book slot -> upload & share record -> verify double booking fails -> cancel/complete -> view printable prescription -> submit review -> verify doctor rating updates.
   - **Doctor**: Upload license -> set weekly schedule & leave -> confirm/complete/no-show appointment -> view shared record only -> write prescription -> check monthly earnings on dashboard.
   - **Admin**: Verify pending doctor -> block/unblock user -> manage specializations (confirm in-use specialization cannot be deleted) -> inspect stats & all appointments.
