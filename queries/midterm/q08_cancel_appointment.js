// Q08 (operation 7): Cancel one of the synthetic appointments booked in Q02.
const clinic = db.getSiblingDB("clinic_db");
const appointmentId = ObjectId("670000000000000004000002");

print("Q08 - Cancel an appointment (operation 7)");
printjson(clinic.appointments.updateOne({
  _id: appointmentId, status: "booked"
}, {
  $set: { status: "cancelled" }
}, { writeConcern: { w: "majority" } }));
printjson(clinic.appointments.findOne({ _id: appointmentId }, {
  _id: 1, status: 1, start_time: 1
}));
