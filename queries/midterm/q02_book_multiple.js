// Q02 (operation 1): Book two appointments together for the same doctor.
const clinic = db.getSiblingDB("clinic_db");
const doctor = clinic.doctors.findOne({ _id: ObjectId("660000000000000002000001") });
const patientIds = [
  ObjectId("660000000000000003000002"),
  ObjectId("660000000000000003000003")
];
const patients = clinic.patients.find({ _id: { $in: patientIds } }).sort({ _id: 1 }).toArray();
if (!doctor || patients.length !== 2) throw new Error("Invalid references");
if (!doctor.work_schedule.some(g => g.days.includes("Monday") &&
    g.slots.includes("09:30") && g.slots.includes("10:00"))) {
  throw new Error("Requested slots are not in the doctor's schedule");
}

function appointment(id, patient, start, end) {
  return {
    _id: ObjectId(id),
    doctor_id: doctor._id,
    patient_id: patient._id,
    patient_name: patient.full_name,
    appointment_date: ISODate("2027-03-01T00:00:00Z"),
    start_time: ISODate(start),
    end_time: ISODate(end),
    status: "booked",
    reason: "General consultation",
    prescription_count: 0,
    prescriptions: []
  };
}

print("Q02 - Book multiple appointments (operation 1)");
printjson(clinic.appointments.insertMany([
  appointment("670000000000000004000002", patients[0],
    "2027-03-01T04:30:00Z", "2027-03-01T05:00:00Z"),
  appointment("670000000000000004000003", patients[1],
    "2027-03-01T05:00:00Z", "2027-03-01T05:30:00Z")
], { writeConcern: { w: "majority" } }));
