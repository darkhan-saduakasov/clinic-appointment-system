// Q09 (supports operation 3): Correct a patient's name in the source document
// and all future booked appointments. Completed visits keep historical names.
const clinic = db.getSiblingDB("clinic_db");
const patientId = ObjectId("660000000000000003000001");
const newName = "Ayan Zhanibekov";
const futureBookings = {
  patient_id: patientId,
  status: "booked",
  appointment_date: { $gte: ISODate("2027-01-01T00:00:00Z") }
};

print("Q09 - Keep future appointment names consistent (operation 3)");
const patientResult = clinic.patients.updateOne(
  { _id: patientId },
  { $set: { full_name: newName } },
  { writeConcern: { w: "majority" } }
);
if (patientResult.matchedCount !== 1) throw new Error("Patient not found");
print("Patient updated:");
printjson(patientResult);

const appointmentResult = clinic.appointments.updateMany(
  futureBookings,
  { $set: { patient_name: newName } },
  { writeConcern: { w: "majority" } }
);
print("Future appointments updated:");
printjson(appointmentResult);
print("Remaining mismatched names: " + clinic.appointments.countDocuments({
  ...futureBookings,
  patient_name: { $ne: newName }
}));
