# Clinic Appointment System

Midterm Project — From Data Model to Working Database

- Team: Saduakasov Darkhan, Tauekel Islam
- Group: SE-2508
- Topic 4: Clinic appointment system
- Database: `clinic_db`

The database supports appointment booking, doctor schedules, patient history and prescriptions. All records are synthetic and do not contain real patient data.

## Requirements

The project was run locally on Windows using PowerShell with these versions:

| Tool | Version |
| --- | --- |
| MongoDB Community Server | 9.0.9 |
| MongoDB Shell (mongosh) | 2.14.3 |
| MongoDB Database Tools (mongoimport) | 100.20.1 |
| Node.js | 24.11.1 |
| npm | 11.6.2 |
| MongoDB Node.js driver | 8.0.0 |

Start the local MongoDB service before running the commands. The examples use the local instance on port 27017. The repository can be downloaded from GitHub or cloned with Git.

## 1. Set up the project

Open PowerShell in the repository root. For a new checkout, run:

```powershell
git clone https://github.com/darkhan-saduakasov/clinic-appointment-system.git
cd clinic-appointment-system
```

Install the dependencies from the committed package lock:

```powershell
npm.cmd ci
$env:MONGODB_URI = "mongodb://localhost:27017"
```

The Node.js scripts read the connection string from the environment. The `.env.example` file contains a placeholder. Do not commit credentials or `.env` files.

## 2. Create the collections

Use an empty `clinic_db` database. The script creates four collections with strict schema validation and does not delete existing data.

```powershell
mongosh --file .\schema\create_collections.js
```

Optional validation test:

```powershell
mongosh "mongodb://localhost:27017/clinic_db" --eval "db.departments.insertOne({name: 'Cardiology'})"
```

This insert must be rejected because the required `location` field is missing.

## 3. Generate and import the data

```powershell
node .\data\generate_data.js
mongoimport --db clinic_db --collection departments --file .\data\departments.json --jsonArray --stopOnError
mongoimport --db clinic_db --collection patients --file .\data\patients.json --jsonArray --stopOnError
mongosh --file .\data\insert_many.js
mongosh --file .\data\check_data.js
```

The generator uses deterministic synthetic data and Extended JSON for ObjectIds and dates. Departments and patients are loaded with mongoimport; doctors and appointments are loaded with insertMany.

Expected counts immediately after importing:

| Collection | Documents |
| --- | ---: |
| departments | 5 |
| doctors | 25 |
| patients | 2,000 |
| appointments | 10,000 |
| Total | 12,030 |

There are also 6,040 embedded prescriptions. The reference check uses `$lookup` and should report zero missing departments, doctors or patients and zero inconsistent patient names before the demonstration queries.

## 4. Create indexes

```powershell
mongosh --file .\indexes.js
```

The partial unique indexes prevent double booking for a doctor or patient in the same fixed 30-minute slot. Cancelled appointments do not occupy a slot.

## 5. Run the Midterm queries

Run these scripts in the following order once after importing the data. The write scripts use fixed IDs and change the database, so running them again without rebuilding may cause duplicate-key errors or different results.

```powershell
mongosh --file .\queries\midterm\q01_book_appointment.js
mongosh --file .\queries\midterm\q02_book_multiple.js
mongosh --file .\queries\midterm\q03_available_times.js
mongosh --file .\queries\midterm\q04_daily_schedule.js
mongosh --file .\queries\midterm\q05_search_doctors.js
mongosh --file .\queries\midterm\q06_patient_history.js
mongosh --file .\queries\midterm\q07_create_prescription.js
mongosh --file .\queries\midterm\q08_cancel_appointment.js
mongosh --file .\queries\midterm\q09_update_patient_name.js
mongosh --file .\queries\midterm\q10_delete_cancelled_test.js
```

| Query | Workload operation | Description |
| --- | ---: | --- |
| Q01 | 1 | Book one appointment |
| Q02 | 1 | Book two appointments |
| Q03 | 2 | Find available slots |
| Q04 | 3 | Read the doctor's daily schedule |
| Q05 | 4 | Search doctors using department references |
| Q06 | 5 | Read prescription history using embedded fields |
| Q07 | 6 | Add an embedded prescription and increment its count |
| Q08 | 7 | Cancel an appointment |
| Q09 | 3 | Correct the copied patient name in future bookings |
| Q10 | 7 | Delete a cancelled synthetic test appointment |

The demonstration uses fixed dates, including March 1, 2027, and a reference date of January 1, 2027, so it is reproducible. Q09 updates the patient and future booked appointments. Historical appointments intentionally retain their original names. If the second update fails, rerun Q09 to finish the correction; the two updates are not one atomic transaction on a standalone MongoDB server.

## 6. Run the Node.js driver scripts

In the same PowerShell session, run:

```powershell
$env:MONGODB_URI = "mongodb://localhost:27017"
node .\app\read_schedule.js
node .\app\book_appointment.js
```

After Q01–Q10, the read script should find two booked appointments on the demonstration date. The write script books another appointment at 10:30 local time and reports an acknowledged insert.

## Rebuilding for demonstration

Only use this procedure for the project's synthetic test database. To repeat the exact demonstration, first ensure no important data is stored in `clinic_db`. If you intentionally want to delete and rebuild that database, run:

```powershell
mongosh "mongodb://localhost:27017/clinic_db" --eval "db.dropDatabase()"
```

This deletes all collections and documents in `clinic_db`. Afterward, repeat steps 2–6 from the repository root. Do not run it against a production database.

## Repository files

- `docs/a3/` — original Assignment 3 ERD and CRD.
- `data/samples/` — original Assignment 3 sample documents.
- `patterns/` — Assignment 3 design pattern examples.
- `queries.js` — original Assignment 3 query examples.
- `schema/create_collections.js` — Midterm collection definitions and validators.
- `data/generate_data.js` — deterministic data generator.
- `data/insert_many.js` — bulk insertion.
- `data/check_data.js` — document counts and reference checks.
- `indexes.js` — booking and lookup indexes.
- `queries/midterm/` — ten MongoDB queries.
- `app/` — Node.js read and write scripts.
- `docs/midterm/final_crd.drawio` and `final_crd.png` — final collection relationship diagram.

The final CRD keeps the four collections from Assignment 3 and adds the required `prescription_count` field to appointments. It must match the embedded prescriptions array and is updated with the prescription in one operation. The old Assignment 3 samples and query examples are retained for reference, not for importing into the Midterm schema. Prescriptions are limited to three per appointment. The clinic uses UTC+05:00 for local times; the appointment date is a UTC-midnight local day label and start/end times are UTC instants.
