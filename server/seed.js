// Shared seed script - Dev A adds admin/specializations/doctors/availability,
// Dev B adds patients/appointments/records/prescriptions/reviews.
import 'dotenv/config';
import { connectDB } from './config/db.js';

const seed = async () => {
  await connectDB();
  // TODO: seed data using fictional records only.
  console.log('Seed script scaffold - add data here.');
  process.exit(0);
};

seed();