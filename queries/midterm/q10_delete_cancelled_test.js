// Q10 (operation 7): Remove only the cancelled synthetic booking created by Q02.
// This is test-data cleanup, not deletion of real appointment history.
const clinic = db.getSiblingDB("clinic_db");
const appointmentId = ObjectId("670000000000000004000002");

print("Q10 - Delete a cancelled test appointment (operation 7)");
printjson(clinic.appointments.deleteOne({
  _id: appointmentId,
  status: "cancelled"
}, { writeConcern: { w: "majority" } }));
print("Remaining test appointment: " + clinic.appointments.countDocuments({ _id: appointmentId }));
