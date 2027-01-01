// Q04 (operation 3): List the doctor's non-cancelled appointments for one day.
const clinic = db.getSiblingDB("clinic_db");

print("Q04 - Doctor's daily schedule (operation 3)");
printjson(clinic.appointments.find({
  $and: [
    { doctor_id: ObjectId("660000000000000002000001") },
    { appointment_date: ISODate("2027-03-01T00:00:00Z") },
    { status: { $ne: "cancelled" } }
  ]
}, {
  _id: 0, patient_name: 1, start_time: 1, end_time: 1, status: 1
}).sort({ start_time: 1 }).limit(10).toArray());
