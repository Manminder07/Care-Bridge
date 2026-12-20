// Shared seed script - Dev A data (admin, specializations, doctors, availability)
// and Dev B data (patients, appointments, records, prescriptions, reviews).
// Fictional data only. Run: npm run seed -- --fresh
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import Specialization from './models/Specialization.js';
import DoctorProfile from './models/DoctorProfile.js';
import Availability from './models/Availability.js';
import Appointment from './models/Appointment.js';
import Prescription from './models/Prescription.js';
import MedicalRecord from './models/MedicalRecord.js';
import Review from './models/Review.js';
import {
  APPOINTMENT_STATUS,
  ROLES,
  VERIFICATION_STATUS,
} from './utils/constants.js';
import { recalculateDoctorRating } from './services/ratingService.js';

const hash = (plain) => bcrypt.hashSync(plain, 10);

const toISODate = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

const dateAt = (offsetDays) => {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return toISODate(date);
};

// Keep seeded appointments inside the doctors' Monday-Friday schedules.
const workingDateAt = (offsetDays) => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + offsetDays);
  const step = offsetDays >= 0 ? 1 : -1;
  while (date.getDay() === 0 || date.getDay() === 6) date.setDate(date.getDate() + step);
  return toISODate(date);
};

const weeklySchedule = [1, 2, 3, 4, 5].map((day) => ({
  day,
  isWorking: true,
  startTime: '09:00',
  endTime: '13:00',
}));

const seed = async () => {
  await connectDB();

  const fresh = process.argv.includes('--fresh');
  if (fresh) await mongoose.connection.dropDatabase();

  const alreadySeeded = await User.findOne({ email: 'admin@carebridge.com' });
  if (alreadySeeded && !fresh) {
    console.log('Seed data already exists. Use `npm run seed -- --fresh` to recreate it.');
    await mongoose.disconnect();
    return;
  }

  // ---------- Developer A part: admin, specializations, doctors, availability ----------
  await User.create({
    name: 'Platform Admin',
    email: 'admin@carebridge.com',
    password: hash('Admin@123'),
    role: ROLES.ADMIN,
  });

  const specializationNames = [
    'General Physician',
    'Cardiologist',
    'Dentist',
    'Dermatologist',
    'Pediatrician',
    'Orthopedist',
  ];
  const specializations = await Specialization.insertMany(
    specializationNames.map((name) => ({ name, description: `${name} specialty` })),
  );

  const doctorSeeds = [
    { name: 'Dr. Arjun Mehta', email: 'doctor1@carebridge.com', spec: 0, fee: 500, exp: 8, city: 'Delhi' },
    { name: 'Dr. Neha Sharma', email: 'doctor2@carebridge.com', spec: 1, fee: 800, exp: 12, city: 'Mumbai' },
    { name: 'Dr. Rohan Verma', email: 'doctor3@carebridge.com', spec: 2, fee: 350, exp: 6, city: 'Pune' },
    { name: 'Dr. Kavita Iyer', email: 'doctor4@carebridge.com', spec: 3, fee: 600, exp: 9, city: 'Bengaluru' },
    { name: 'Dr. Sameer Khan', email: 'doctor5@carebridge.com', spec: 4, fee: 450, exp: 7, city: 'Chennai' },
  ];

  const doctors = [];
  for (const [index, item] of doctorSeeds.entries()) {
    const user = await User.create({
      name: item.name,
      email: item.email,
      password: hash('Doctor@123'),
      role: ROLES.DOCTOR,
      phone: `900000000${index + 1}`,
    });
    const profile = await DoctorProfile.create({
      user: user._id,
      specialization: specializations[item.spec]._id,
      qualification: 'MBBS, MD',
      experienceYears: item.exp,
      fee: item.fee,
      clinicName: `${item.name.replace('Dr. ', '')} Clinic`,
      city: item.city,
      bio: `${item.name} is a fictional doctor created for this educational project.`,
      languages: ['English', 'Hindi'],
      license: {
        url: `https://example.com/licenses/${index + 1}`,
        publicId: `seed/licenses/${index + 1}`,
      },
      verificationStatus: VERIFICATION_STATUS.APPROVED,
    });
    await Availability.create({
      doctor: profile._id,
      slotDuration: 30,
      weeklySchedule,
      leaves: [],
    });
    doctors.push(profile);
  }

  for (const [index, item] of [
    { name: 'Dr. Pending One', email: 'pending1@carebridge.com', spec: 5 },
    { name: 'Dr. Pending Two', email: 'pending2@carebridge.com', spec: 0 },
  ].entries()) {
    const user = await User.create({
      name: item.name,
      email: item.email,
      password: hash('Doctor@123'),
      role: ROLES.DOCTOR,
      phone: `910000000${index + 1}`,
    });
    await DoctorProfile.create({
      user: user._id,
      specialization: specializations[item.spec]._id,
      qualification: 'MBBS',
      experienceYears: 3,
      fee: 300,
      clinicName: `${item.name.replace('Dr. ', '')} Clinic`,
      city: 'Hyderabad',
      bio: 'Fictional pending doctor awaiting admin verification.',
      languages: ['English'],
      license: {
        url: `https://example.com/licenses/pending-${index + 1}`,
        publicId: `seed/licenses/pending-${index + 1}`,
      },
      verificationStatus: VERIFICATION_STATUS.PENDING,
    });
  }

  // ---------- Developer B part: patients, records, appointments, outcomes ----------
  const patientSeeds = [
    { name: 'Meera Patel', email: 'patient1@carebridge.com', bloodGroup: 'O+', allergies: 'None' },
    { name: 'Rahul Singh', email: 'patient2@carebridge.com', bloodGroup: 'B+', allergies: 'Penicillin' },
    { name: 'Anita Rao', email: 'patient3@carebridge.com', bloodGroup: 'A+', allergies: 'None' },
  ];
  const patients = [];
  for (const [index, item] of patientSeeds.entries()) {
    patients.push(
      await User.create({
        name: item.name,
        email: item.email,
        password: hash('Patient@123'),
        role: ROLES.PATIENT,
        phone: `980000000${index + 1}`,
        dateOfBirth: new Date('1995-05-12'),
        gender: index === 2 ? 'Female' : 'Other',
        bloodGroup: item.bloodGroup,
        allergies: item.allergies,
        emergencyContact: { name: 'Family Contact', phone: `970000000${index + 1}` },
      }),
    );
  }

  const records = await MedicalRecord.insertMany([
    {
      patient: patients[0]._id,
      title: 'Complete Blood Count',
      type: 'Lab Report',
      recordDate: dateAt(-10),
      file: { url: 'https://example.com/records/cbc', publicId: 'seed/records/cbc', resourceType: 'image' },
    },
    {
      patient: patients[0]._id,
      title: 'Chest X-Ray',
      type: 'X-Ray',
      recordDate: dateAt(-5),
      file: { url: 'https://example.com/records/xray', publicId: 'seed/records/xray', resourceType: 'image' },
    },
    {
      patient: patients[1]._id,
      title: 'Blood Pressure Log',
      type: 'Other',
      recordDate: dateAt(-2),
      file: { url: 'https://example.com/records/bp', publicId: 'seed/records/bp', resourceType: 'image' },
    },
  ]);

  const today = new Date();
  const todayAppointment =
    today.getDay() === 0 || today.getDay() === 6
      ? []
      : [
          {
            patient: patients[1]._id,
            doctor: doctors[0]._id,
            date: toISODate(today),
            startTime: '09:00',
            endTime: '09:30',
            reason: 'Today demo appointment',
            status: APPOINTMENT_STATUS.CONFIRMED,
            fee: doctors[0].fee,
          },
        ];

  const appointments = await Appointment.insertMany([
    {
      patient: patients[0]._id,
      doctor: doctors[0]._id,
      date: workingDateAt(1),
      startTime: '10:00',
      endTime: '10:30',
      reason: 'High fever and fatigue',
      status: APPOINTMENT_STATUS.BOOKED,
      fee: doctors[0].fee,
      sharedRecords: [records[0]._id],
    },
    {
      patient: patients[1]._id,
      doctor: doctors[1]._id,
      date: workingDateAt(1),
      startTime: '11:00',
      endTime: '11:30',
      reason: 'Chest discomfort',
      status: APPOINTMENT_STATUS.CONFIRMED,
      fee: doctors[1].fee,
    },
    {
      patient: patients[0]._id,
      doctor: doctors[2]._id,
      date: workingDateAt(-1),
      startTime: '09:30',
      endTime: '10:00',
      reason: 'Routine check-up',
      status: APPOINTMENT_STATUS.COMPLETED,
      fee: doctors[2].fee,
    },
    ...todayAppointment,
  ]);

  await Prescription.create({
    appointment: appointments[2]._id,
    patient: patients[0]._id,
    doctor: doctors[2]._id,
    diagnosis: 'Fictional viral fever',
    medicines: [
      { name: 'Paracetamol', dosage: '500 mg', frequency: 'Twice daily', duration: '3 days' },
    ],
    advice: 'Rest and drink plenty of fluids. This is sample educational data.',
    followUpDate: dateAt(7),
  });

  await Review.create({
    appointment: appointments[2]._id,
    patient: patients[0]._id,
    doctor: doctors[2]._id,
    rating: 5,
    comment: 'Fictional sample review for the demo.',
  });
  await recalculateDoctorRating(doctors[2]._id);

  console.log('Seed complete: 1 admin, 6 specializations, 5 approved doctors, 2 pending doctors, 3 patients, sample care data.');
  await mongoose.disconnect();
};

seed().catch(async (error) => {
  console.error('Seed failed:', error.message);
  await mongoose.disconnect();
  process.exit(1);
});
