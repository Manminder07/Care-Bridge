# CareBridge - Doctor Appointment and Health Records Platform

MERN Stack Group Project Assignment (Healthcare Industry)

| Item | Details |
| --- | --- |
| Project type | Full Stack Web Application (MERN) |
| Category | Healthcare / Health-Tech |
| Team size | 3 to 4 students |
| Duration | 2 weeks |
| Difficulty | Intermediate |
| Core scope | Only topics taught in class |
| Advanced features | Optional bonus. AI and research are allowed |

## 1. Project Overview

Meera wakes up with a high fever. She does not know which doctor to visit, whether the doctor is genuine, or how long she will wait. She calls three clinics, one does not pick up, and the other says come and wait. Last year's blood report is somewhere in a WhatsApp chat she cannot find.

On the other side, Dr. Arjun is a general physician. His patients call him all day to book timings. Two patients arrive at the same time, some never show up, and nobody knows how many patients he actually saw this month.

Your task is to build **CareBridge**, a platform that connects patients and doctors. Patients find verified doctors, book an available time slot, store their medical reports safely and view prescriptions. Doctors set their availability, manage appointments and write prescriptions. An admin verifies doctors and keeps the platform trustworthy.

Your goal is not just to finish a website. Your goal is to build a product that you can confidently demo in a placement interview and put on your resume.

## 2. Problems Your Application Must Solve

- Patients cannot easily find the right specialist and compare doctors.
- Booking by phone leads to double booking, long waiting and missed appointments.
- Doctors cannot control and publish their availability.
- Patients lose medical reports and old prescriptions.
- Fake or unverified doctors can mislead patients.
- Patients cannot share reports with a doctor in a safe, controlled way.

## 3. Scope Rule (Please Read)

**Core requirements** (sections 5 to 10) use only what we have already covered in class:

- Route parameters, query parameters, pagination, sorting and search APIs
- MVC folder structure, middleware and error handling
- Authentication with bcrypt and JWT, role-based access
- Request validation
- File uploading with Multer and Cloudinary
- React with React Router, Axios and Context API

Core features are **mandatory**. No marks are given for bonus features if the core is incomplete.

**Advanced features** (section 16) are optional. You are free to use AI tools and do your own research to build them. This is where you can make your project stand out.

## 4. Important: Health Data and Responsible Use

This is an educational project, but health data is sensitive, so we practise good habits from day one.

- Use only **fictional** patients, doctors, reports and prescriptions. Never upload real medical documents or real personal data.
- Show a visible banner in your app: Educational project. Not for real medical use.
- The application must not give medical advice, diagnosis or treatment suggestions on its own.
- Access to health data must be strict. A patient sees only their own data. A doctor sees only what is connected to their own appointments. This is graded under the business rules.
- Never log or print passwords, tokens or report file links in the console.

## 5. User Roles and Permissions

| Feature | Patient | Doctor | Admin |
| --- | --- | --- | --- |
| Register and login | Yes | Yes | Login only (created by seed script) |
| Search doctors and view doctor profiles | Yes | Yes | Yes |
| Update own profile and photo | Yes | Yes | Yes |
| Create doctor profile, upload license document | No | Yes | No |
| Set weekly availability and leave days | No | Yes | No |
| Book, view and cancel own appointments | Yes | No | No |
| Confirm, complete, mark no-show on own appointments | No | Yes | No |
| Upload and manage own medical records | Yes | No | No |
| Share records with a doctor for an appointment | Yes | No | No |
| Write prescriptions | No | Yes | No |
| View own prescriptions | Yes | Yes (written by them) | No |
| Review a doctor | Yes | No | No |
| Verify doctors, block users | No | No | Yes |
| Manage specializations | No | No | Yes |
| View platform statistics | No | No | Yes |

A user can choose Patient or Doctor at registration. The Admin role must never be selectable from the registration form or API body.

## 6. Functional Requirements (Modules)

### Module 1: Authentication and Authorization

- Register with name, email, password and role (patient or doctor).
- Login and receive a JWT. Get current user. Change password.
- Passwords hashed with bcrypt. Password must never appear in any response.
- `protect` middleware for login check and `authorize(...roles)` middleware for role check.
- Blocked users must not be able to login or use an old token.
- Rate limiting on login and register routes.
- Frontend: protected routes, role-based routes and navigation, auth persists after page refresh, auto logout on expired token.

### Module 2: Profiles and File Uploads

- Common: name, phone, profile photo (image, Cloudinary). When the photo is replaced or removed, the old file must be deleted from Cloudinary.
- Patient profile: date of birth, gender, blood group, allergies (plain text), emergency contact name and phone.
- Doctor profile: specialization, qualification, experience in years, consultation fee, clinic or hospital name, city, short bio and languages spoken.
- Doctor uploads a **license document** (PDF or image) for verification.

### Module 3: Specializations (Master Data)

- Admin can create, edit and delete specializations (for example Dentist, Cardiologist, General Physician).
- Public list of specializations used in the doctor search filter and the doctor profile form.
- A specialization that is already used by a doctor cannot be deleted.

### Module 4: Doctor Verification and Discovery

- A new doctor profile has the status **Pending**. The admin can mark it **Approved** or **Rejected** with a reason after viewing the license document.
- Only Approved and non-blocked doctors appear publicly.
- The doctor search API must support all of these together:

| Query param | Purpose |
| --- | --- |
| `q` | Search in doctor name, specialization name, clinic name and city |
| `specialization` | Filter by specialization id |
| `city` | Filter by city |
| `maxFee` | Doctors charging at most this amount |
| `minExperience` | Minimum years of experience |
| `minRating` | Minimum average rating |
| `sort` | rating, fee\_low, fee\_high, experience |
| `page`, `limit` | Pagination (limit capped at 50) |

Standard response format for every list API:

```json
{
  "success": true,
  "data": [],
  "pagination": { "page": 1, "limit": 10, "total": 42, "totalPages": 5, "hasNext": true, "hasPrev": false }
}
```

### Module 5: Availability and Time Slots

This is the most important logic module of the project.

- A doctor sets a weekly schedule: for each day of the week, working or off, start time and end time, plus one slot duration (15, 20 or 30 minutes).
- A doctor can add and remove **leave dates** (days when they are not available).
- The slots API takes a doctor and a date and returns every slot of that day with its availability.

**How slots are generated:** Doctor works Monday to Friday, 10:00 to 13:00, slot duration 30 minutes. For a requested Monday, the system generates 10:00, 10:30, 11:00, 11:30, 12:00, 12:30. It then marks a slot as unavailable if it is already booked (active appointment), if the date is a leave day, or if the slot time has already passed today.

```json
{
  "success": true,
  "date": "2026-12-21",
  "slots": [
    { "startTime": "10:00", "endTime": "10:30", "isAvailable": true },
    { "startTime": "10:30", "endTime": "11:00", "isAvailable": false }
  ]
}
```

Hint: store appointment dates as `YYYY-MM-DD` strings and times as `HH:mm` strings. This avoids most timezone bugs. Treat all times as the clinic's local time.

### Module 6: Appointment Booking and Management

**Patient side**

- Choose a doctor, a date, a free slot and enter the reason for the visit.
- Booking is allowed only up to 30 days in advance and never for a past slot.
- The consultation fee is copied into the appointment at booking time.
- My Appointments with status filter, date filter and pagination.
- Cancel an appointment with a reason.

**Doctor side**

- Appointment list with date filter, status filter and pagination (Today and Upcoming views).
- Confirm, complete, cancel (with reason) or mark no-show.

**Appointment status flow**

`Booked` -> `Confirmed` -> `Completed`

`Booked` or `Confirmed` -> `Cancelled`

`Confirmed` -> `NoShow` (only after the slot time has passed)

Completed, Cancelled and NoShow are final states. Store who cancelled and why.

### Module 7: Prescriptions

- After an appointment is Completed, the doctor writes a prescription: diagnosis, list of medicines (name, dosage, frequency, duration), advice and an optional follow-up date.
- One prescription per appointment. The doctor who created it can edit it.
- The patient can view all of their prescriptions with pagination, and open one prescription in a clean printable page (the browser print option is enough, PDF generation is an advanced feature).

### Module 8: Medical Records (Cloudinary)

- The patient uploads reports (PDF, JPG or PNG, max 5 MB) with title, type (Lab Report, X-Ray, Scan, Prescription, Other) and report date.
- List with type filter, search by title and pagination. Delete a record (also deletes the Cloudinary file).
- **Sharing:** while booking, or later before the appointment, the patient can attach selected records to an upcoming appointment. The doctor can open **only** the records attached to their own appointments.
- A record attached to an upcoming appointment cannot be deleted until the appointment is finished or cancelled.

### Module 9: Reviews and Ratings

- After an appointment is Completed, the patient can rate the doctor (1 to 5) and add a comment.
- One review per appointment. The patient can edit or delete their own review. The admin can delete any review.
- The doctor's average rating and review count must update on every add, edit and delete.
- Public review list on the doctor page with pagination.

### Module 10: Dashboards

All numbers must come from real database records. Hardcoded statistics will lose marks.

- **Patient dashboard:** upcoming appointments (next 3), total completed, total cancelled, number of records and the latest prescription.
- **Doctor dashboard:** today's appointments, upcoming count, completed this month, unique patients seen, average rating and estimated earnings this month (sum of fees of completed appointments).

### Module 11: Admin Panel

- Platform statistics: total patients, doctors, pending verifications, appointments and appointments by status.
- User management: list with search, role filter and pagination. Block and unblock users.
- Doctor verification queue with license document view, approve and reject.
- View all appointments with filters (read only).

### Module 12: Quality and Security (applies to all modules)

- Request validation on every POST, PUT and PATCH route (express-validator, Joi or Zod).
- Centralised error handler. Correct HTTP status codes (400, 401, 403, 404, 409, 500).
- Invalid ObjectId and duplicate key errors must return a clean message, not a crash.
- Helmet, CORS configured for your frontend URL, and secrets only in `.env`.
- Frontend must show loading state, empty state, error message and success message on every page.
- Confirmation dialog before cancel and delete actions.

## 7. Mandatory Business Rules

These are the heart of the project. Your viva will focus on them.

| No. | Rule |
| --- | --- |
| BR1 | The same doctor cannot have two active appointments (Booked or Confirmed) at the same date and start time. A second booking must fail with 409. |
| BR2 | A patient cannot have two active appointments at the same date and time, even with different doctors. |
| BR3 | A booking is valid only if the slot lies inside the doctor's schedule for that weekday, the date is not a leave day, the slot is not in the past and the date is within 30 days. |
| BR4 | Only Approved and non-blocked doctors can be found or booked. |
| BR5 | A patient can cancel only if the appointment is at least 2 hours away and the status is Booked or Confirmed. A doctor can cancel with a reason. |
| BR6 | Only the doctor of that appointment can confirm, complete or mark no-show. No-show is allowed only after the slot time. Completing before the appointment date is not allowed. |
| BR7 | A prescription can be created only for a Completed appointment, only once per appointment and only by that appointment's doctor. |
| BR8 | A patient sees only their own appointments, records and prescriptions. A doctor sees only appointments of their own, and only the medical records attached to those appointments. |
| BR9 | A review is allowed only for a Completed appointment, only once, and only by the patient of that appointment. |
| BR10 | Doctor rating average and count are recalculated on every review add, edit and delete. |
| BR11 | A doctor cannot book appointments. A patient cannot set availability or write prescriptions. |
| BR12 | The fee stored in an appointment never changes when the doctor later changes their fee. |
| BR13 | A medical record attached to an upcoming appointment cannot be deleted. Deleting any record also deletes its Cloudinary file. |
| BR14 | A blocked user cannot login and cannot use an existing token. A specialization in use cannot be deleted. |

## 8. API Requirements

You must build **at least 45 routes**. The table below lists 49 routes you should aim for. You may rename routes, but keep them RESTful and consistent.

| No. | Method | Route | Access |
| --- | --- | --- | --- |
|  | **Auth and Users** |  |  |
| 1 | POST | `/api/auth/register` | Public |
| 2 | POST | `/api/auth/login` | Public |
| 3 | GET | `/api/auth/me` | Logged in |
| 4 | PUT | `/api/auth/change-password` | Logged in |
| 5 | PUT | `/api/users/profile` | Logged in |
| 6 | PUT | `/api/users/avatar` | Logged in |
| 7 | DELETE | `/api/users/avatar` | Logged in |
|  | **Specializations** |  |  |
| 8 | GET | `/api/specializations` | Public |
| 9 | POST | `/api/specializations` | Admin |
| 10 | PUT | `/api/specializations/:id` | Admin |
| 11 | DELETE | `/api/specializations/:id` | Admin |
|  | **Doctors** |  |  |
| 12 | GET | `/api/doctors` | Public |
| 13 | GET | `/api/doctors/:id` | Public |
| 14 | PUT | `/api/doctors/profile` | Doctor |
| 15 | PUT | `/api/doctors/license` | Doctor |
| 16 | GET | `/api/doctors/:id/slots?date=YYYY-MM-DD` | Public |
| 17 | GET | `/api/doctors/:id/reviews` | Public |
|  | **Availability** |  |  |
| 18 | GET | `/api/availability/my` | Doctor |
| 19 | PUT | `/api/availability` | Doctor |
| 20 | POST | `/api/availability/leaves` | Doctor |
| 21 | DELETE | `/api/availability/leaves/:leaveId` | Doctor |
|  | **Appointments** |  |  |
| 22 | POST | `/api/appointments` | Patient |
| 23 | GET | `/api/appointments/my` | Patient |
| 24 | GET | `/api/appointments/doctor` | Doctor |
| 25 | GET | `/api/appointments/:id` | Patient or Doctor (involved only) |
| 26 | PATCH | `/api/appointments/:id/cancel` | Patient or Doctor (involved only) |
| 27 | PATCH | `/api/appointments/:id/confirm` | Doctor (owner) |
| 28 | PATCH | `/api/appointments/:id/complete` | Doctor (owner) |
| 29 | PATCH | `/api/appointments/:id/no-show` | Doctor (owner) |
| 30 | PATCH | `/api/appointments/:id/share-records` | Patient (owner) |
|  | **Prescriptions** |  |  |
| 31 | POST | `/api/appointments/:id/prescription` | Doctor (owner) |
| 32 | PUT | `/api/prescriptions/:id` | Doctor (creator) |
| 33 | GET | `/api/prescriptions/my` | Patient |
| 34 | GET | `/api/prescriptions/:id` | Patient or Doctor (involved only) |
|  | **Medical Records** |  |  |
| 35 | POST | `/api/records` | Patient |
| 36 | GET | `/api/records/my` | Patient |
| 37 | GET | `/api/records/:id` | Patient (owner) or Doctor (attached only) |
| 38 | DELETE | `/api/records/:id` | Patient (owner) |
|  | **Reviews** |  |  |
| 39 | POST | `/api/appointments/:id/review` | Patient (owner) |
| 40 | PUT | `/api/reviews/:id` | Patient (owner) |
| 41 | DELETE | `/api/reviews/:id` | Patient (owner) or Admin |
|  | **Dashboards** |  |  |
| 42 | GET | `/api/dashboard/patient` | Patient |
| 43 | GET | `/api/dashboard/doctor` | Doctor |
|  | **Admin** |  |  |
| 44 | GET | `/api/admin/stats` | Admin |
| 45 | GET | `/api/admin/users` | Admin |
| 46 | PATCH | `/api/admin/users/:id/status` | Admin |
| 47 | GET | `/api/admin/doctors` | Admin |
| 48 | PATCH | `/api/admin/doctors/:id/verify` | Admin |
| 49 | GET | `/api/admin/appointments` | Admin |

Hint: write static routes like `/appointments/my`, `/appointments/doctor`, `/records/my` and `/prescriptions/my` before the `/:id` routes.

## 9. Suggested Database Collections

Design your own schema. These are the minimum collections and key fields.

| Collection | Key fields |
| --- | --- |
| User | name, email (unique), password, role, isBlocked, phone, avatar {url, publicId}, dateOfBirth, gender, bloodGroup, allergies, emergencyContact {name, phone} |
| Specialization | name (unique), description |
| DoctorProfile | user (unique), specialization, qualification, experienceYears, fee, clinicName, city, bio, languages\[\], license {url, publicId}, verificationStatus, rejectionReason, ratingAverage, ratingCount |
| Availability | doctor, slotDuration, weeklySchedule \[{day, isWorking, startTime, endTime}\], leaves \[{date, reason}\] |
| Appointment | patient, doctor, date (YYYY-MM-DD), startTime, endTime, reason, status, fee, cancelledBy, cancelReason, sharedRecords\[\] |
| Prescription | appointment (unique), patient, doctor, diagnosis, medicines \[{name, dosage, frequency, duration}\], advice, followUpDate |
| MedicalRecord | patient, title, type, recordDate, file {url, publicId, resourceType, originalName} |
| Review | appointment (unique), patient, doctor, rating, comment |

Required indexes: unique email on User, unique appointment on Prescription and Review, and a compound index on Appointment (doctor, date, startTime) for fast slot checks.

Recommended folder structure:

```
carebridge/
  server/  config, models, controllers, routes, middleware, validators, utils, app.js, server.js, seed.js
  client/  src/api, context, components, pages, routes
```

## 10. Required Screens

| Area | Screens |
| --- | --- |
| Public | Home with doctor search and filters, Doctor profile with reviews and slot picker, Login, Register, 404 page |
| Patient | Dashboard, Profile, Book appointment, My appointments, Appointment detail with attach records, Medical records, My prescriptions, Prescription view, Write review |
| Doctor | Dashboard, Doctor profile and license upload, Availability and leave management, Appointments (today and upcoming), Appointment detail with shared records, Write prescription |
| Admin | Dashboard, Manage users, Doctor verification queue, Specializations, All appointments |

Design expectations: calm healthcare-themed interface, responsive layout, role-based navigation, slot picker with clear available and booked states, colour-coded status badges and consistent form validation messages.

## 11. Technical Requirements

| Layer | Requirement |
| --- | --- |
| Frontend | React, React Router, Axios, Context API, Tailwind CSS or Bootstrap |
| Backend | Node.js, Express, REST APIs, MVC structure, middleware |
| Database | MongoDB with Mongoose |
| Auth | bcrypt and JWT |
| Files | Multer and Cloudinary. Reports and license only PDF, JPG, PNG. Photos only JPG, PNG, WEBP |
| Validation | express-validator, Joi or Zod |
| Tools | Git and GitHub, Postman, `.env` files with `.env.example` |
| Deployment | Frontend on Vercel or Netlify. Backend on Render or Railway. Database on MongoDB Atlas |

You must also provide a **seed script** that creates 1 admin, at least 6 specializations, 5 approved doctors with availability, 2 pending doctors, 3 patients and a few sample appointments. Put the test login details in your README so the evaluator can log in immediately.

## 12. Group Work Rules

Every member must build a **vertical slice** (backend and frontend of their modules). Do not split the team into only frontend and only backend people. Interviewers ask each person about the full flow of what they built.

Suggested split for a team of 4:

| Member | Modules |
| --- | --- |
| Member 1 | Authentication, user profiles, uploads, specializations, admin users |
| Member 2 | Doctor profile, verification, doctor search, availability and slot generation |
| Member 3 | Appointment booking, status workflow, cancellation rules |
| Member 4 | Prescriptions, medical records and sharing, reviews, dashboards |

For a team of 3, merge Member 1 and Member 2 work as agreed with the instructor.

Git rules:

- The `main` branch is protected. Nobody pushes directly to it.
- One branch per feature, for example `feature/slot-generation`.
- Every merge happens through a Pull Request reviewed by at least one teammate.
- Meaningful commit messages. Minimum 15 commits per member.
- Contribution is checked from GitHub history and Pull Requests.

One member should own the shared pieces first (project setup, error handler, auth middleware, axios setup) and finish them in the first 3 days so that everyone can build on them.

## 14. Submission Checklist

- GitHub repository link with clean commit history and Pull Requests.
- Live frontend link and live backend link.
- README with project description, tech stack, setup steps, environment variables list, test accounts and screenshots.
- Postman collection with all routes, including negative tests (401, 403, 404, 409).
- Database schema or ER diagram.
- Demo video of 3 to 5 minutes showing all three roles, including a double booking attempt that fails.
- Team presentation and individual viva.
- AI usage declaration (see section 16).

## 15. Evaluation (100 Marks)

| Area | Marks |
| --- | --- |
| UI/UX design and responsiveness | 10 |
| React development (components, routing, context, state) | 15 |
| Backend and API development | 15 |
| Database design and relationships | 10 |
| Authentication, authorization and security | 10 |
| Business rules and slot logic (BR1 to BR14) | 15 |
| Cloudinary and file handling | 5 |
| Git workflow and teamwork | 5 |
| API testing and deployment | 5 |
| Presentation and viva | 10 |
| **Total** | **100** |

**Bonus:** up to 10 extra marks for advanced features, only if the core is complete.

**Individual marks:** the team score is adjusted for each member based on viva and GitHub contribution. A member who cannot explain their own modules will lose marks even if the team project is excellent.

## 16. Advanced Features (Optional, AI and Research Allowed)

The core project is complete without these. If you finish early and want a project that stands out, pick one or two and do them well rather than adding many half-done features.

**Ideas**

- Downloadable prescription as PDF (pdfkit or similar)
- Email or WhatsApp appointment reminders with a scheduled job (node-cron)
- Online payment for consultation fee using a test gateway (Razorpay or Stripe test mode)
- Video consultation link using Jitsi or WebRTC
- Real-time slot updates with Socket.IO so two patients never see the same free slot
- Prevent race conditions in booking with a partial unique index or MongoDB transactions
- Follow-up reminders on the dashboard
- AI assistant that suggests which specialization to visit from symptoms (with a clear disclaimer, never a diagnosis)
- Refresh tokens with httpOnly cookies
- Analytics charts with MongoDB aggregation and Recharts
- Swagger API documentation
- Automated tests with Jest and Supertest
- Docker setup and CI/CD with GitHub Actions

**Rules for using AI and research**

- You are free to use ChatGPT, Claude, Gemini, Copilot or any other tool, for the core as well as the advanced features.
- You must understand every line you submit. In the viva you may be asked to explain or modify any part of your code live.
- AI makes mistakes. Test everything. Check that every package it suggests really exists.
- Never paste your `.env` secrets, API keys or database password into any AI tool. Never paste real health data.
- Add an **AI Usage Declaration** in your README: which feature, which tool, what you asked, and what you changed or fixed yourself.
- Every advanced feature must be documented in the README with a short explanation of how it works.

## 17. How to Show This Project on Your Resume

Add the live link, GitHub link and demo video link. Write only what you really built, and be ready to explain it. Replace the numbers in brackets with your real numbers.

**Sample resume entry**

CareBridge - Doctor Appointment and Health Records Platform | MERN Stack | Live | GitHub

- Built a role-based healthcare platform (Patient, Doctor, Admin) with React, Node.js, Express and MongoDB, exposing \[49\]+ REST APIs secured with JWT authentication and role-based authorization.
- Engineered a time-slot generation engine from weekly schedules and leave days, with double-booking prevention and cancellation rules for the appointment lifecycle.
- Implemented doctor search with filtering, sorting and pagination using MongoDB query operators and query parameters.
- Designed controlled access to sensitive records so doctors can view only the reports a patient attached to their own appointment.
- Integrated Cloudinary for medical reports, license documents and profile photos with cleanup of replaced and deleted files.
- Deployed frontend on \[Vercel\] and backend on \[Render\]; documented and tested APIs with Postman; collaborated in a team of \[4\] using GitHub feature branches and pull requests.

Interview tip: be ready to answer how you generate slots, how you stop two patients from booking the same slot, how you made sure a doctor cannot see another doctor's patient reports, and what you would improve next.

## 18. Final Words

A patient should be able to find the right doctor, pick a free time and walk in without waiting on the phone. A doctor should open the dashboard in the morning and see exactly who is coming. If your project does this smoothly, with clean code and strict rules around sensitive data, it is already stronger than most college projects.

Build it. Test it. Deploy it. Be proud to show it.
