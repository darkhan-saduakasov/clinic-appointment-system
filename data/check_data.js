// Check document counts and all reference relationships.
// mongosh --file data/check_data.js
const clinic = db.getSiblingDB("clinic_db");

for (const name of ["departments", "doctors", "patients", "appointments"]) {
  print(name + ": " + clinic.getCollection(name).countDocuments({}));
}

function orphanCount(collection, target, field) {
  const rows = clinic.getCollection(collection).aggregate([
    { $lookup: {
      from: target,
      localField: field,
      foreignField: "_id",
      as: "reference"
    } },
    { $match: { reference: { $size: 0 } } },
    { $count: "count" }
  ]).toArray();
  return rows.length === 0 ? 0 : rows[0].count;
}

const departmentOrphans = orphanCount("doctors", "departments", "department_id");
const doctorOrphans = orphanCount("appointments", "doctors", "doctor_id");
const patientOrphans = orphanCount("appointments", "patients", "patient_id");
print("Doctors with missing department: " + departmentOrphans);
print("Appointments with missing doctor: " + doctorOrphans);
print("Appointments with missing patient: " + patientOrphans);

const wrongNames = clinic.appointments.aggregate([
  { $lookup: {
    from: "patients",
    localField: "patient_id",
    foreignField: "_id",
    as: "patient"
  } },
  { $unwind: "$patient" },
  { $match: { $expr: { $ne: ["$patient_name", "$patient.full_name"] } } },
  { $count: "count" }
]).toArray();

print("Inconsistent patient names: " + (wrongNames.length ? wrongNames[0].count : 0));
print("Embedded prescriptions: " + clinic.appointments.aggregate([
  { $group: { _id: null, total: { $sum: "$prescription_count" } } }
]).toArray()[0].total);
