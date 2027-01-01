// Operation 1: book an appointment using the MongoDB Node.js driver.
const { MongoClient, ObjectId } = require("mongodb");

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("Set the MONGODB_URI environment variable first");

  const client = new MongoClient(uri);
  try {
    await client.connect();
    const clinic = client.db("clinic_db");
    const doctor = await clinic.collection("doctors").findOne({
      _id: new ObjectId("660000000000000002000001")
    });
    const patient = await clinic.collection("patients").findOne({
      _id: new ObjectId("660000000000000003000004")
    });
    if (!doctor || !patient) throw new Error("Doctor or patient not found");
    if (!doctor.work_schedule.some(group =>
      group.days.includes("Monday") && group.slots.includes("10:30"))) {
      throw new Error("Doctor is not available at the requested slot");
    }

    const appointments = clinic.collection("appointments");
    // Unique booking indexes prevent simultaneous reservations of the same slot.
    const result = await appointments.insertOne({
      _id: new ObjectId("670000000000000004000004"),
      doctor_id: doctor._id,
      patient_id: patient._id,
      patient_name: patient.full_name,
      appointment_date: new Date("2027-03-01T00:00:00Z"),
      start_time: new Date("2027-03-01T05:30:00Z"),
      end_time: new Date("2027-03-01T06:00:00Z"),
      status: "booked",
      reason: "Follow-up consultation",
      prescription_count: 0,
      prescriptions: []
    }, { writeConcern: { w: "majority" } });

    console.log("Node.js WRITE - Book an appointment (operation 1)");
    console.log("Acknowledged:", result.acknowledged);
    console.log("Inserted ID:", result.insertedId.toHexString());
    console.log("Patient:", patient.full_name);
    console.log("Local appointment time: 10:30, 1 March 2027");
  } finally {
    await client.close();
  }
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
