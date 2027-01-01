// Run after importing departments and patients with mongoimport.
// mongosh --file data/insert_many.js
const fs = require("fs");
const clinic = db.getSiblingDB("clinic_db");

if (clinic.departments.countDocuments({}) !== 5 ||
    clinic.patients.countDocuments({}) !== 2000) {
  throw new Error("First import all 5 departments and 2000 patients.");
}
if (clinic.doctors.countDocuments({}) !== 0 ||
    clinic.appointments.countDocuments({}) !== 0) {
  throw new Error("Doctors or appointments already contain data. No documents were deleted.");
}

const doctors = EJSON.parse(fs.readFileSync("data/doctors.json", "utf8"));
const appointments = EJSON.parse(fs.readFileSync("data/appointments.json", "utf8"));

if (doctors.length !== 25 || appointments.length !== 10000) {
  throw new Error("Generated files do not contain the expected counts.");
}

const doctorResult = clinic.doctors.insertMany(doctors);
print("Doctors inserted: " + Object.keys(doctorResult.insertedIds).length);

let total = 0;
for (let i = 0; i < appointments.length; i += 500) {
  const result = clinic.appointments.insertMany(appointments.slice(i, i + 500));
  total += Object.keys(result.insertedIds).length;
}
print("Appointments inserted: " + total);
print("insertMany completed successfully.");
