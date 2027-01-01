// Generate reproducible synthetic clinic data for the Midterm.
// Run from the project root: node data/generate_data.js
const fs = require("fs");
const path = require("path");

// Fixed seed: the same input always produces the same dataset.
let seed = 2217;
function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}
function int(max) {
  return Math.floor(random() * max);
}
function pick(list) {
  return list[int(list.length)];
}
function id(group, number) {
  return { $oid: "6600000000000000" +
    group.toString(16).padStart(2, "0") +
    number.toString(16).padStart(6, "0") };
}
function date(value) {
  return { $date: new Date(value).toISOString() };
}
function two(n) {
  return String(n).padStart(2, "0");
}
function slotList(startHour) {
  const slots = [];
  for (let i = 0; i < 10; i++) {
    slots.push(two(startHour + Math.floor(i / 2)) + ":" + (i % 2 ? "30" : "00"));
  }
  return slots;
}

const departments = [];
const doctors = [];
const patients = [];
const appointments = [];

const departmentNames = [
  "Cardiology", "Neurology", "General Practice", "Pediatrics", "Dermatology"
];
const firstNames = [
  "Amina", "Arman", "Dana", "Dias", "Aruzhan", "Alikhan", "Aigerim",
  "Daniyar", "Madina", "Nursultan", "Ayan", "Kamila", "Aliya", "Samat", "Miras"
];
const lastNames = [
  "Sarsen", "Nurlan", "Omarov", "Abayev", "Iskakov", "Tulegen",
  "Kamalov", "Akhmetov", "Amanov", "Zhaksy", "Saken", "Zhanibek"
];
const reasons = [
  "Routine check-up", "Follow-up consultation", "Annual examination",
  "Review test results", "Preventive screening", "General consultation",
  "Initial consultation"
];
const medicines = [
  "Paracetamol", "Cetirizine", "Atorvastatin", "Saline nasal spray",
  "Ibuprofen"
];
const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

// 5 departments, 5 doctors in each.
for (let i = 0; i < 5; i++) {
  departments.push({
    _id: id(1, i + 1),
    name: departmentNames[i],
    location: "Building A, floor " + (i + 1)
  });
}
for (let i = 0; i < 25; i++) {
  const department = departments[Math.floor(i / 5)];
  doctors.push({
    _id: id(2, i + 1),
    department_id: department._id,
    full_name: firstNames[i % firstNames.length] + " " + lastNames[i % lastNames.length],
    specialization: department.name,
    phone: "+7 000 000 " + String(i + 1).padStart(4, "0"),
    work_schedule: [{
      days: weekdays,
      slots: slotList([9, 10, 13][i % 3])
    }]
  });
}

// 2,000 fictional patients; example.com addresses are not real accounts.
for (let i = 0; i < 2000; i++) {
  const year = 1945 + int(80);
  const month = int(12);
  const day = 1 + int(28);
  patients.push({
    _id: id(3, i + 1),
    full_name: pick(firstNames) + " " + pick(lastNames),
    birth_date: date(Date.UTC(year, month, day)),
    phone: "+7 000 000 " + String(1000 + i).padStart(4, "0"),
    email: "patient." + (i + 1) + "@example.com"
  });
}

// Appointments span August 2026 through February 2027.
// A fixed reference day keeps statuses reproducible on a clean database.
const firstDay = Date.UTC(2026, 7, 1);
const lastDay = Date.UTC(2027, 1, 28);
const referenceDay = Date.UTC(2027, 0, 1);
const dayMs = 86400000;
const slotMs = 30 * 60000;
const clinicOffset = 5 * 60 * 60000;
const days = Math.floor((lastDay - firstDay) / dayMs) + 1;
const doctorSlots = new Set();
const patientSlots = new Set();
let prescriptionId = 1;

// Popular doctors and repeat patients are selected more often.
while (appointments.length < 10000) {
  const doctor = doctors[random() < 0.40 ? int(5) : int(doctors.length)];
  const patient = patients[random() < 0.35 ? int(200) : int(patients.length)];
  const appointmentDay = firstDay + int(days) * dayMs;
  const weekday = new Date(appointmentDay).getUTCDay();
  if (weekday === 0 || weekday === 6) continue;

  const [hour, minute] = pick(doctor.work_schedule[0].slots).split(":").map(Number);
  const startTime = appointmentDay + hour * 3600000 + minute * 60000 - clinicOffset;
  const doctorKey = doctor._id.$oid + ":" + startTime;
  const patientKey = patient._id.$oid + ":" + startTime;
  if (doctorSlots.has(doctorKey) || patientSlots.has(patientKey)) continue;

  doctorSlots.add(doctorKey);
  patientSlots.add(patientKey);

  const status = random() < 0.10 ? "cancelled" :
    appointmentDay < referenceDay ? "completed" : "booked";

  const prescriptions = [];
  if (status === "completed" && random() < 0.78) {
    const count = random() < 0.20 ? 2 : 1;
    for (let j = 0; j < count; j++) {
      prescriptions.push({
        prescription_id: id(5, prescriptionId++),
        medicines: [pick(medicines)],
        instructions: "Review medication at the next visit.",
        created_at: date(startTime + 20 * 60000)
      });
    }
  }

  appointments.push({
    _id: id(4, appointments.length + 1),
    doctor_id: doctor._id,
    patient_id: patient._id,
    patient_name: patient.full_name,
    appointment_date: date(appointmentDay),
    start_time: date(startTime),
    end_time: date(startTime + slotMs),
    status: status,
    reason: pick(reasons),
    prescription_count: prescriptions.length,
    prescriptions: prescriptions
  });
}

const collections = { departments, doctors, patients, appointments };
for (const [name, records] of Object.entries(collections)) {
  fs.writeFileSync(
    path.join(__dirname, name + ".json"),
    JSON.stringify(records, null, 2) + "\n"
  );
  console.log("Generated " + name + ": " + records.length + " documents");
}
console.log("Embedded prescriptions: " + (prescriptionId - 1));
console.log("All appointment references and time slots are generated consistently.");
