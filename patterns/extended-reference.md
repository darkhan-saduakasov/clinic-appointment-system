# Extended Reference Pattern

Before:

```json
{
  "doctor_id": {"$oid": "650000000000000000000002"},
  "patient_id": {"$oid": "650000000000000000000003"}
}
```

After:

```json
{
  "doctor_id": {"$oid": "650000000000000000000002"},
  "patient_id": {"$oid": "650000000000000000000003"},
  "patient_name": "Arman Nurlan"
}
```

Operation 3 (view the doctor's daily schedule) now reads patient names directly from appointments without a lookup. The patient record is still referenced. The cost is one duplicate name per appointment. If a patient changes their name, update the copied names in future booked appointments; completed appointments retain their historical names.
