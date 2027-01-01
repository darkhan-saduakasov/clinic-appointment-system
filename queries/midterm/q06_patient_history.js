// Q06 (operation 5): Show a patient's completed medication visits, excluding 
// preventive screenings, in a given date range. Newest five first.
const clinic = db.getSiblingDB("clinic_db");

print("Q06 - Patient prescription history (operation 5)");
printjson(clinic.appointments.find({
  patient_id: ObjectId("660000000000000003000001"),
  appointment_date: {
    $gt: ISODate("2026-08-01T00:00:00Z"),
    $lte: ISODate("2026-12-31T00:00:00Z")
  },
  "prescriptions.medicines": { $in: ["Paracetamol", "Cetirizine", "Atorvastatin"] },
  $nor: [{ status: "booked" }, { status: "cancelled" }],
  reason: { $not: /^Preventive screening$/ }
}, {
  _id: 0, appointment_date: 1, reason: 1,
  "prescriptions.medicines": 1, prescription_count: 1
}).sort({ appointment_date: -1 }).limit(5).toArray());
