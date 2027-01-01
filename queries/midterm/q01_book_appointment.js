// Q01 (operation 1): Book one appointment for a patient.
const clinic = db.getSiblingDB("clinic_db");
const doctor = clinic.doctors.findOne({ _id: ObjectId("660000000000000002000001") });
const patient = clinic.patients.findOne({ _id: ObjectId("660000000000000003000001") });
if (!doctor || !patient) throw new Error("Doctor or patient not found");
if (!doctor.work_schedule.some(g => g.days.includes("Monday") && g.slots.includes("09:00"))) {
  throw new Error("Doctor does not work at the requested time");
}

print("Q01 - Book an appointment (operation 1)");
printjson(clinic.appointments.insertOne({
  _id: ObjectId("670000000000000004000001"),
  doctor_id: doctor._id,
  patient_id: patient._id,
  patient_name: patient.full_name,
  appointment_date: ISODate("2027-03-01T00:00:00Z"),
  start_time: ISODate("2027-03-01T04:00:00Z"),
  end_time: ISODate("2027-03-01T04:30:00Z"),
  status: "booked",
  reason: "Follow-up consultation",
  prescription_count: 0,
  prescriptions: []
}, { writeConcern: { w: "majority" } }));
