// Planned indexes for the Endterm. Review before applying to a live database.
const clinic = db.getSiblingDB("clinic_db");

// Operations 1 and 7: reserve active/completed slots; cancelled slots may be reused.
clinic.appointments.createIndex(
  { doctor_id: 1, start_time: 1 },
  { unique: true, partialFilterExpression: { status: { $in: ["booked", "completed"] } } }
);
clinic.appointments.createIndex(
  { patient_id: 1, start_time: 1 },
  { unique: true, partialFilterExpression: { status: { $in: ["booked", "completed"] } } }
);

// Operations 2 and 3: filter a doctor's appointments for one date; order by start_time.
clinic.appointments.createIndex({ doctor_id: 1, appointment_date: 1, start_time: 1 });
// Operation 5: patient appointment history.
clinic.appointments.createIndex({ patient_id: 1, appointment_date: -1 });
// Operation 8: clinic statistics for a date range.
clinic.appointments.createIndex({ appointment_date: 1, status: 1 });
// Operation 4: find doctors by department.
clinic.doctors.createIndex({ department_id: 1 });
// All collections have MongoDB's default unique _id index.
