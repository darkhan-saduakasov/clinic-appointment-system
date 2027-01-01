// Q07 (operation 6): Add one embedded prescription and increment its count atomically.
const clinic = db.getSiblingDB("clinic_db");
const appointmentId = ObjectId("660000000000000004000001");
const prescriptionId = ObjectId("670000000000000005000001");

print("Q07 - Create a prescription (operation 6)");
printjson(clinic.appointments.updateOne({
  _id: appointmentId,
  status: "completed",
  prescription_count: { $lt: 3 },
  "prescriptions.prescription_id": { $ne: prescriptionId }
}, {
  $push: { prescriptions: {
    prescription_id: prescriptionId,
    medicines: ["Paracetamol"],
    instructions: "Review medication at the next visit.",
    created_at: ISODate("2026-08-18T08:55:00Z")
  } },
  $inc: { prescription_count: 1 }
}, { writeConcern: { w: "majority" } }));
printjson(clinic.appointments.findOne({ _id: appointmentId }, {
  _id: 0, prescription_count: 1, "prescriptions.medicines": 1
}));
