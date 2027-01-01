// Operation 3: read a doctor's daily schedule using the MongoDB Node.js driver.
const { MongoClient, ObjectId } = require("mongodb");

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("Set the MONGODB_URI environment variable first");

  const client = new MongoClient(uri);
  try {
    await client.connect();
    const appointments = client.db("clinic_db").collection("appointments");

    const result = await appointments.find({
      doctor_id: new ObjectId("660000000000000002000001"),
      appointment_date: new Date("2027-03-01T00:00:00Z"),
      status: { $ne: "cancelled" }
    }, {
      projection: {
        _id: 0, patient_name: 1, start_time: 1, end_time: 1, status: 1
      }
    }).sort({ start_time: 1 }).limit(10).toArray();

    console.log("Node.js READ - Doctor's daily schedule (operation 3)");
    console.log("Appointments found:", result.length);
    console.log(JSON.stringify(result, null, 2));
  } finally {
    await client.close();
  }
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
