# MSU Parking Analytics Dashboard

A full-stack Next.js dashboard for **Montclair State University Parking Services**.
It reads the uploaded Excel workbook, cleans the dataset, computes available spaces, and shows hourly occupancy analytics for every parking lot.

## Features

- Excel parsing and transformation
- Hour-by-hour lot analysis for timeframes `0` through `23`
- Dashboard with campus-wide metrics
- Individual lot charts
- Search and lot filtering
- API route for parking data
- Reusable React components

## Tech stack

- Next.js 15
- React 19
- TypeScript
- Recharts
- xlsx

## Project structure

```text
app/
  api/parking/route.ts      # backend API endpoint
  page.tsx                  # server-rendered dashboard page
components/
  ParkingDashboard.tsx      # main client dashboard
  OccupancyChart.tsx        # lot chart
  LotCard.tsx               # lot card summary
  LotTable.tsx              # tabular analysis
lib/
  parking.ts                # Excel parsing + analytics logic
scripts/
  transformParkingData.ts   # converts Excel workbook into JSON
data/
  Parking_Availability_Timeline_FullWeek.xlsx
  parking-data.json         # generated cache after transform
```

## How to run locally

1. Install dependencies:

```bash
npm install
```

2. Generate the JSON dataset from the Excel workbook:

```bash
npm run transform:data
```

3. Start the development server:

```bash
npm run dev
```

4. Open the app in your browser:

```text
http://localhost:3000
```

## Notes

- The Excel workbook should stay inside the `data/` folder.
- The transformation script reads all day sheets from Monday to Sunday.
- The dashboard automatically computes:
  - occupied spaces
  - available spaces
  - occupancy percentage
  - peak hour
  - lowest hour
  - average occupancy

## Deployment

This project can be deployed to Vercel or any Node.js hosting platform that supports Next.js.
