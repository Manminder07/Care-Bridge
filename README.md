# CareBridge

MERN healthcare assignment project split between two developers.

- **Developer A:** platform, authentication, discovery, doctor profiles, availability, specializations and admin core.
- **Developer B (`dev-b` branch):** care delivery - appointments, prescriptions, medical records, reviews, dashboards and the read-only admin appointment list.

> Educational project only. All doctors, patients and medical data are fictional. This app is not for real medical use.

## Repository layout

```text
client/    Vite + React + Tailwind frontend
server/    Express + MongoDB/Mongoose REST API
postman/   Postman collection with positive and negative API tests
requirments/  Assignment PDFs/markdown provided for the project (nested repo, ignored)
```

## Setup

### 1. Install dependencies

```bash
cd server && npm install
cd ../client && npm install
```

### 2. Environment variables

Copy the example files and fill in your own values. `.env` files are ignored and must never be committed.

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

`server/.env`:

| Variable | Meaning |
|---|---|
| `PORT` | API port, default `5000` |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Long random secret used to sign tokens |
| `JWT_EXPIRE` | Token lifetime, e.g. `7d` |
| `CLIENT_URL` | Frontend URL used by CORS, default `http://localhost:5173` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name for record uploads |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |

`client/.env`:

| Variable | Meaning |
|---|---|
| `VITE_API_URL` | API base URL, default `http://localhost:5000/api` |

### 3. Seed demo data

MongoDB must be running and `MONGO_URI` must point to it.

```bash
cd server
npm run seed -- --fresh
```

The seed creates:

| Role | Email | Password |
|---|---|---|
| Admin | `admin@carebridge.com` | `Admin@123` |
| Doctor | `doctor1@carebridge.com` … `doctor5@carebridge.com` | `Doctor@123` |
| Pending doctor | `pending1@carebridge.com`, `pending2@carebridge.com` | `Doctor@123` |
| Patient | `patient1@carebridge.com` … `patient3@carebridge.com` | `Patient@123` |

The seed also creates 6 specializations, weekly availability for every approved doctor, and sample appointments, records, prescriptions and reviews. Passwords are intentionally not printed by the seed script.

### 4. Run the app

```bash
# terminal 1
cd server && npm run dev

# terminal 2
cd client && npm run dev
```

Frontend: `http://localhost:5173`  
API health check: `http://localhost:5000/api/health`

## Developer B API contracts

All list responses use:

```json
{
  "success": true,
  "data": [],
  "pagination": { "page": 1, "limit": 10, "total": 0, "totalPages": 0 }
}
```

All detail responses use `{ "success": true, "data": { ... } }`. Errors use `{ "success": false, "message": "..." }`.

### Appointments

| Method | Route | Access | Body |
|---|---|---|---|
| POST | `/api/appointments` | Patient | `{ doctor, date, startTime, endTime, reason, records }` |
| GET | `/api/appointments/my` | Patient | Query: `status`, `date`, `page`, `limit` |
| GET | `/api/appointments/doctor` | Doctor | Query: `status`, `date`, `upcoming`, `page`, `limit` |
| GET | `/api/appointments/:id` | Involved patient/doctor | - |
| PATCH | `/api/appointments/:id/cancel` | Involved patient/doctor | `{ reason }` (doctor must provide one) |
| PATCH | `/api/appointments/:id/confirm` | Appointment doctor | - |
| PATCH | `/api/appointments/:id/complete` | Appointment doctor | - |
| PATCH | `/api/appointments/:id/no-show` | Appointment doctor | - |
| PATCH | `/api/appointments/:id/share-records` | Appointment patient | `{ records: [recordId] }` |
| GET | `/api/admin/appointments` | Admin | Query: `status`, `date`, `patient`, `doctor`, `page`, `limit` |

`doctor` is the **DoctorProfile id**, not the User id. Fee is copied into the appointment at booking time so later fee changes never alter it (BR12).

### Prescriptions

| Method | Route | Access | Body |
|---|---|---|---|
| POST | `/api/appointments/:id/prescription` | Appointment doctor | `{ diagnosis, medicines, advice, followUpDate }` |
| PUT | `/api/prescriptions/:id` | Creating doctor | Same fields |
| GET | `/api/prescriptions/my` | Patient | Query: `page`, `limit` |
| GET | `/api/prescriptions/:id` | Involved patient/doctor | - |

`medicines` is an array of `{ name, dosage, frequency, duration }`; at least one name is required. One prescription per appointment (BR7).

### Medical records

| Method | Route | Access | Notes |
|---|---|---|---|
| POST | `/api/records` | Patient | multipart: `title`, `type`, `recordDate`, `file` (PDF/JPG/PNG, max 5 MB) |
| GET | `/api/records/my` | Patient | Query: `type`, `q`, `page`, `limit` |
| GET | `/api/records/:id` | Owner patient or doctor with attached appointment | - |
| DELETE | `/api/records/:id` | Owner patient | Deletes the Cloudinary file; blocked while attached to an upcoming appointment (BR13) |

Record types: `Lab Report`, `X-Ray`, `Scan`, `Prescription`, `Other`.

### Reviews

| Method | Route | Access | Body |
|---|---|---|---|
| GET | `/api/doctors/:id/reviews` | Public | Query: `page`, `limit`; includes rating summary |
| POST | `/api/appointments/:id/review` | Appointment patient | `{ rating, comment }`, rating 1-5 |
| PUT | `/api/reviews/:id` | Review author | `{ rating, comment }` |
| DELETE | `/api/reviews/:id` | Review author or Admin | - |

Doctor `ratingAverage` and `ratingCount` are recalculated from the database on every add, edit and delete (BR10).

### Dashboards

| Method | Route | Access |
|---|---|---|
| GET | `/api/dashboard/patient` | Patient |
| GET | `/api/dashboard/doctor` | Doctor |

Every number is computed from current MongoDB records. There are no hardcoded statistics.

## Business rules implemented by Developer B

- **BR1/BR2:** one active appointment per doctor and per patient at a date/start time; duplicates return `409`.
- **BR3:** booking must be inside the doctor's weekly schedule, not a leave day, not in the past and within 30 days.
- **BR4:** only approved, non-blocked doctors can be booked.
- **BR5:** patient cancellation requires at least 2 hours' notice; a doctor must supply a reason.
- **BR6:** only the appointment doctor can confirm/complete/mark no-show; no-show only after slot time.
- **BR7/BR9:** one prescription and one review per completed appointment.
- **BR8:** users can only see appointments/records/prescriptions they are allowed to see.
- **BR10:** rating stats are recalculated after every review mutation.
- **BR11:** role guards prevent doctors from booking and patients from writing prescriptions.
- **BR12:** appointment fee is snapshotted at booking time.
- **BR13:** attached records cannot be deleted until the appointment is finished or cancelled; deletion removes the Cloudinary asset.

## Postman tests

Import `postman/CareBridge.postman_collection.json` into Postman.

1. Run **00 Setup (run first)** to obtain tokens and save `doctorId`.
2. Set the collection variable `recordFile` to a local sample PDF/JPG/PNG.
3. Run the remaining folders in order. The collection includes negative tests for duplicate booking, duplicate prescription, duplicate review, forbidden role access, invalid slots, attached-record deletion and rating recalculation.

Login requests depend on Developer A's auth implementation. Until that is merged, the setup folder will return `501`.

## Validation and checks

```bash
cd client && npm run build
cd ../server && node --check seed.js
```

Server JavaScript files pass `node --check`; the React production build passes. Full browser and seed verification requires a running MongoDB instance, Cloudinary credentials and Developer A's auth/slot controllers.

## Git workflow

- Work is on the single Developer B branch: `dev-b`.
- `main` is not modified directly.
- Open a pull request from `dev-b` into `main` for Developer A's review.
- PR: https://github.com/Manminder07/Care-Bridge/pull/new/dev-b

## AI usage declaration

AI assistance was used for project scaffolding, implementation support, code review and documentation. All generated code was reviewed against the assignment requirements and adapted to the agreed Developer A/Developer B contracts. No real patient data or secrets were used.
