# Attribute Pattern

Before:

```json
{
  "monday_slots": ["09:00", "09:30"],
  "tuesday_slots": ["09:00", "09:30"],
  "wednesday_slots": ["10:00", "10:30"]
}
```

After:

```json
{
  "work_schedule": [
    {
      "days": ["Monday", "Tuesday"],
      "slots": ["09:00", "09:30"]
    },
    {
      "days": ["Wednesday"],
      "slots": ["10:00", "10:30"]
    }
  ]
}
```

Operation 2 (view available appointment times) can select any day using one field path instead of selecting a different field name for each weekday. Identical shifts share one slot array. The cost is more nested structures and validation: each weekday must occur only once, and the slot list must be sorted and have no duplicates. Each doctor has at most seven schedule entries and 48 half-hour slots in one day.
