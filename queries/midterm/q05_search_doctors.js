// Q05 (operation 4): Find doctors in Cardiology or Neurology with their department names.
const clinic = db.getSiblingDB("clinic_db");

print("Q05 - Search doctors by department (operation 4)");
printjson(clinic.doctors.aggregate([
  { $match: {
    $or: [
      { department_id: ObjectId("660000000000000001000001") },
      { department_id: ObjectId("660000000000000001000002") }
    ]
  } },
  { $lookup: {
    from: "departments",
    localField: "department_id",
    foreignField: "_id",
    as: "department"
  } },
  { $unwind: "$department" },
  { $project: { _id: 0, full_name: 1, specialization: 1, department: "$department.name" } },
  { $sort: { full_name: 1 } },
  { $limit: 5 }
]).toArray());
