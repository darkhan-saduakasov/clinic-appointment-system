# Clinic Appointment System

Assignment 3: Data Modeling — How to Think in Documents

Team: Saduakasov Darkhan, Tauekel Islam
Group: SE-2508
Topic 4: Clinic appointment system (synthetic data)

Database: `clinic_db`

## Files

- `docs/a3/erd.drawio` and `docs/a3/erd.png` — conceptual model.
- `docs/a3/crd.drawio` and `docs/a3/crd.png` — MongoDB collection model.
- `data/samples/` — one sample Extended JSON document per collection.
- `patterns/` — before and after examples of two design patterns.
- `queries.js` — three workload queries for mongosh.
- `indexes.js` — planned indexes for the Endterm.

Open the .drawio files at https://app.diagrams.net/ to edit the diagrams. PNGs are supplied for the report.

The sample data is invented. Prescriptions are embedded in appointments (maximum 3), not stored in another collection. All appointments use fixed 30-minute slots. Dates use BSON Date; the appointment date is a UTC-midnight day label for the clinic's local date, and times are UTC instants. Local slots use UTC+05:00.

The availability query lists scheduled slots not already occupied. The application separately validates that the requested slot is in the future and the doctor and patient exist. The planned partial unique indexes prevent overlapping reservations for the same doctor or patient with fixed slots. Cancelled appointments do not occupy a slot.

Sample documents are in MongoDB Extended JSON, using `$oid` and `$date`. Queries are examples for the synthetic clinic day of 5 January 2027; they are not executed as part of Assignment 3. With only the sample appointment loaded, 09:00 is occupied. After query 1, 09:30 is also occupied.
