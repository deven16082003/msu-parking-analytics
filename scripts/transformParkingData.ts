import path from "path";
import fs from "fs/promises";
import * as XLSX from "xlsx";

const inputPath = path.join(process.cwd(), "data", "Parking_Availability_Timeline_FullWeek.xlsx");
const outputPath = path.join(process.cwd(), "data", "parking-data.json");
const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function toNumber(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

async function run() {
  const workbook = XLSX.readFile(inputPath);
  const result = {
    days,
    generatedAt: new Date().toISOString(),
    dailyData: {} as Record<string, unknown>,
  };

  for (const day of days) {
    const sheet = workbook.Sheets[day];
    const matrix = XLSX.utils.sheet_to_json<(string | number)[]>(sheet, { header: 1 });
    const headers = matrix[0].slice(1).map(String);
    const capacities = matrix[1].slice(1).map(toNumber);

    const hourlyRecords = matrix.slice(2, 26).map((row) => {
      const hour = toNumber(row[0]);
      const lots = headers.map((lotName, index) => {
        const capacity = capacities[index];
        const occupied = Math.min(toNumber(row[index + 1]), capacity);
        return {
          lotName,
          capacity,
          occupied,
          available: Math.max(capacity - occupied, 0),
          occupancyPercentage: capacity > 0 ? Number(((occupied / capacity) * 100).toFixed(2)) : 0,
        };
      });

      return { hour, lots };
    });

    result.dailyData[day] = hourlyRecords;
  }

  await fs.writeFile(outputPath, JSON.stringify(result, null, 2), "utf-8");
  console.log(`Transformed dataset saved to ${outputPath}`);
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
