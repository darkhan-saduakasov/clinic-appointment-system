// Midterm: create the four collections with strict schema validation.
// Run on an empty clinic_db with mongosh --file schema/create_collections.js

const clinic = db.getSiblingDB("clinic_db");

const names = ["departments", "doctors", "patients", "appointments"];
const existing = clinic.getCollectionNames().filter(name => names.includes(name));

if (existing.length > 0) {
  throw new Error("Collections already exist: " + existing.join(", ") +
    ". Use an empty clinic_db. No existing data was deleted.");
}

const objectId = { bsonType: "objectId" };
const date = { bsonType: "date" };
const name = { bsonType: "string", minLength: 1, maxLength: 100 };
const phone = {
  bsonType: "string",
  pattern: "^\\+?[0-9][0-9 ()-]{5,20}$"
};
const weekdays = [
  "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"
];

function createCollection(collection, fields, extraRules = []) {
  const schema = {
    $jsonSchema: {
      bsonType: "object",
      required: Object.keys(fields),
      additionalProperties: false,
      properties: fields
    }
  };

  const validator = extraRules.length
    ? { $and: [schema, ...extraRules] }
    : schema;

  const result = clinic.createCollection(collection, {
    validator: validator,
    validationLevel: "strict",
    validationAction: "error"
  });

  if (result.ok !== 1) {
    throw new Error("Could not create " + collection);
  }
  print("Created: " + collection);
}

// 1. Departments
createCollection("departments", {
  _id: objectId,
  name: name,
  location: { bsonType: "string", minLength: 1, maxLength: 150 }
});

// 2. Doctors
createCollection("doctors", {
  _id: objectId,
  department_id: objectId,
  full_name: name,
  specialization: name,
  phone: phone,
  work_schedule: {
    bsonType: "array",
    minItems: 1,
    maxItems: 7,
    items: {
      bsonType: "object",
      required: ["days", "slots"],
      additionalProperties: false,
      properties: {
        days: {
          bsonType: "array",
          minItems: 1,
          maxItems: 7,
          uniqueItems: true,
          items: { enum: weekdays }
        },
        slots: {
          bsonType: "array",
          minItems: 1,
          maxItems: 48,
          uniqueItems: true,
          items: {
            bsonType: "string",
            pattern: "^(?:[01][0-9]|2[0-3]):(?:00|30)$"
          }
        }
      }
    }
  }
}, [{
  // A weekday can appear only once across all schedule groups.
  $expr: {
    $let: {
      vars: {
        allDays: {
          $reduce: {
            input: "$work_schedule",
            initialValue: [],
            in: { $concatArrays: ["$$value", "$$this.days"] }
          }
        }
      },
      in: {
        $and: [
          { $eq: [
            { $size: "$$allDays" },
            { $size: { $setUnion: ["$$allDays", []] } }
          ] },
          // Slot times must be sorted in each group.
          { $allElementsTrue: [{
            $map: {
              input: "$work_schedule",
              as: "group",
              in: {
                $eq: [
                  "$$group.slots",
                  { $sortArray: { input: "$$group.slots", sortBy: 1 } }
                ]
              }
            }
          }] }
        ]
      }
    }
  }
}]);

// 3. Patients
createCollection("patients", {
  _id: objectId,
  full_name: name,
  birth_date: date,
  phone: phone,
  email: {
    bsonType: "string",
    pattern: "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$"
  }
}, [
  { $expr: { $lte: ["$birth_date", "$$NOW"] } }
]);

// 4. Appointments
createCollection("appointments", {
  _id: objectId,
  doctor_id: objectId,
  patient_id: objectId,
  patient_name: name,
  appointment_date: date,
  start_time: date,
  end_time: date,
  status: { enum: ["booked", "completed", "cancelled"] },
  reason: { bsonType: "string", minLength: 1, maxLength: 300 },
  prescription_count: {
    bsonType: "number",
    minimum: 0,
    maximum: 3,
    multipleOf: 1
  },
  prescriptions: {
    bsonType: "array",
    maxItems: 3,
    items: {
      bsonType: "object",
      additionalProperties: false,
      required: ["prescription_id", "medicines", "instructions", "created_at"],
      properties: {
        prescription_id: objectId,
        medicines: {
          bsonType: "array",
          minItems: 1,
          maxItems: 10,
          items: name
        },
        instructions: { bsonType: "string", maxLength: 500 },
        created_at: date
      }
    }
  }
}, [{
  $expr: {
    $and: [
      // Each appointment uses a fixed 30-minute slot.
      { $eq: [{ $subtract: ["$end_time", "$start_time"] }, 1800000] },
      { $eq: [{ $mod: [{ $toLong: "$start_time" }, 1800000] }, 0] },
      // appointment_date is a UTC-midnight label for the local clinic day.
      { $eq: [
        "$appointment_date",
        { $dateTrunc: { date: "$appointment_date", unit: "day", timezone: "UTC" } }
      ] },
      { $eq: [
        { $dateToString: { date: "$appointment_date", format: "%Y-%m-%d", timezone: "UTC" } },
        { $dateToString: { date: "$start_time", format: "%Y-%m-%d", timezone: "+05:00" } }
      ] },
      // The count must equal the number of embedded prescriptions.
      { $eq: ["$prescription_count", { $size: "$prescriptions" }] },
      // Prescription IDs must be unique inside the appointment.
      { $eq: [
        { $size: "$prescriptions" },
        { $size: { $setUnion: ["$prescriptions.prescription_id", []] } }
      ] }
    ]
  }
}]);

print("Database: " + clinic.getName());
print("Collections: " + clinic.getCollectionNames().sort().join(", "));
