// MongoDB shell examples for the three highest-ranked workload operations.
const clinic = db.getSiblingDB("clinic_db");
const doctorId = ObjectId("650000000000000000000002");
const patientId = ObjectId("650000000000000000000003");
const day = ISODate("2027-01-05T00:00:00.000Z");
const occupiedStatuses = ["booked", "completed"];

// 1. Book an appointment.
// The application checks the doctor, patient, schedule and future slot first.
// The unique partial indexes in indexes.js reject conflicting reservations.
clinic.appointments.insertOne({
  doctor_id: doctorId,
  patient_id: patientId,
  patient_name: "Arman Nurlan",
  appointment_date: day,
  start_time: ISODate("2027-01-05T04:30:00.000Z"),
  end_time: ISODate("2027-01-05T05:00:00.000Z"),
  status: "booked",
  reason: "Follow-up consultation",
  prescriptions: []
}, { writeConcern: { w: "majority" } });

// 2. View available appointment times for Tuesday.
// Schedule slots are local clinic time (UTC+05:00).
clinic.doctors.aggregate([
  { $match: { _id: doctorId } },
  { $unwind: "$work_schedule" },
  { $match: { "work_schedule.days": "Tuesday" } },
  { $lookup: {
    from: "appointments",
    localField: "_id",
    foreignField: "doctor_id",
    pipeline: [
      { $match: { appointment_date: day, status: { $in: occupiedStatuses } } },
      { $project: {
        _id: 0,
        slot: { $dateToString: { date: "$start_time", format: "%H:%M",
                                timezone: "+05:00" } }
      } }
    ],
    as: "occupied"
  } },
  { $project: {
    _id: 0,
    available_slots: { $filter: {
      input: "$work_schedule.slots",
      as: "slot",
      cond: { $not: [{ $in: ["$$slot", "$occupied.slot"] }] }
    } }
  } }
]);

// 3. View a doctor's daily schedule, including the patient names.
clinic.appointments.find(
  { doctor_id: doctorId, appointment_date: day, status: { $in: occupiedStatuses } },
  { _id: 0, start_time: 1, end_time: 1, patient_name: 1, status: 1, reason: 1 }
).sort({ start_time: 1 });
