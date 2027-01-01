// Q03 (operation 2): Which appointment times remain available on Monday?
const clinic = db.getSiblingDB("clinic_db");
const day = ISODate("2027-03-01T00:00:00Z");

print("Q03 - Available appointment times (operation 2)");
printjson(clinic.doctors.aggregate([
  { $match: { _id: ObjectId("660000000000000002000001") } },
  { $unwind: "$work_schedule" },
  { $match: { "work_schedule.days": "Monday" } },
  { $lookup: {
    from: "appointments",
    localField: "_id",
    foreignField: "doctor_id",
    pipeline: [
      { $match: { appointment_date: day, status: { $in: ["booked", "completed"] } } },
      { $project: {
        _id: 0,
        slot: { $dateToString: {
          date: "$start_time", format: "%H:%M", timezone: "+05:00"
        } }
      } }
    ],
    as: "occupied"
  } },
  { $project: {
    _id: 0,
    full_name: 1,
    available_slots: { $filter: {
      input: "$work_schedule.slots",
      as: "slot",
      cond: { $not: [{ $in: ["$$slot", "$occupied.slot"] }] }
    } }
  } }
]).toArray());
