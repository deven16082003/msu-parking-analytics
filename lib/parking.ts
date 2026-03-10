import { cache } from "react";
import path from "path";
import fs from "fs/promises";
import * as XLSX from "xlsx";
import type { ParkingDataset, DaySummary, HourRecord, Lot, LotSummary } from "@/types/parking";

const DATA_PATH = path.join(process.cwd(), "data", "Parking_Availability_Timeline_FullWeek.xlsx");
const JSON_CACHE_PATH = path.join(process.cwd(), "data", "parking-data.json");
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function normalizeNumber(value: XLSX.CellObject["v"]): number {
  if (typeof value === "number") return value;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function buildLotSummaries(capacities: Record<string, number>, rows: HourRecord[]): LotSummary[] {
  return Object.entries(capacities).map(([name, capacity]) => {
    const hours = rows.map((row) => ({
      hour: row.hour,
      occupied: row.lots[name]?.occupied ?? 0,
      available: row.lots[name]?.available ?? capacity,
      occupancyPercentage: row.lots[name]?.occupancyPercentage ?? 0,
    }));

    const fallbackHour = { hour: 0, occupied: 0, available: capacity, occupancyPercentage: 0 };
    const peakHour = hours.reduce((best, current) => (current.occupied > best.occupied ? current : best), hours[0] ?? fallbackHour);
    const lowestHour = hours.reduce((best, current) => (current.occupied < best.occupied ? current : best), hours[0] ?? fallbackHour);
    const averageOccupancy = hours.length > 0
      ? hours.reduce((sum, current) => sum + current.occupancyPercentage, 0) / hours.length
      : 0;

    return {
      name,
      capacity,
      hours,
      peakHour,
      lowestHour,
      averageOccupancy,
    };
  });
}

function buildDaySummary(rows: HourRecord[], lotSummaries: LotSummary[], capacities: Record<string, number>): DaySummary {
  const totalsByHour = rows.map((row) => ({
    hour: row.hour,
    occupied: Object.values(row.lots).reduce((sum, lot) => sum + lot.occupied, 0),
  }));

  const totalCapacity = Object.values(capacities).reduce((sum, value) => sum + value, 0);
  const fallbackHour = { hour: 0, occupied: 0 };
  const systemPeakHour = totalsByHour.reduce((best, current) => (current.occupied > best.occupied ? current : best), totalsByHour[0] ?? fallbackHour);
  const systemLowestHour = totalsByHour.reduce((best, current) => (current.occupied < best.occupied ? current : best), totalsByHour[0] ?? fallbackHour);
  const averageOccupancy =
    totalsByHour.length > 0 && totalCapacity > 0
      ? totalsByHour.reduce((sum, current) => sum + (current.occupied / totalCapacity) * 100, 0) / totalsByHour.length
      : 0;

  return {
    totalCapacity,
    averageOccupancy,
    systemPeakHour,
    systemLowestHour,
    lotSummaries,
  };
}

export const getParkingData = cache(async (): Promise<ParkingDataset> => {
  try {
    const cached = await fs.readFile(JSON_CACHE_PATH, "utf-8");
    return JSON.parse(cached) as ParkingDataset;
  } catch {
    // fall back to parsing the workbook
  }

  const workbook = XLSX.readFile(DATA_PATH);
  const lots: Lot[] = [];
  const dailySummary: ParkingDataset["dailySummary"] = {};

  for (const day of DAYS) {
    const sheet = workbook.Sheets[day];
    const matrix = XLSX.utils.sheet_to_json<(string | number)[]>(sheet, { header: 1 });
    const header = matrix[0] as string[];
    const capacityRow = matrix[1] as (string | number)[];
    const lotNames = header.slice(1).map(String);

    if (!lots.length) {
      lotNames.forEach((name, index) => {
        lots.push({ name, capacity: normalizeNumber(capacityRow[index + 1]) });
      });
    }

    const capacities = Object.fromEntries(lotNames.map((name, index) => [name, normalizeNumber(capacityRow[index + 1])]));

    const rows: HourRecord[] = matrix.slice(2, 26).map((row) => {
      const hour = normalizeNumber(row[0]);
      const lotEntries = Object.fromEntries(
        lotNames.map((name, index) => {
          const capacity = capacities[name];
          const occupied = Math.min(normalizeNumber(row[index + 1]), capacity);
          const available = Math.max(capacity - occupied, 0);
          const occupancyPercentage = capacity > 0 ? (occupied / capacity) * 100 : 0;

          return [name, { occupied, available, occupancyPercentage }];
        })
      );

      return { hour, lots: lotEntries };
    });

    const lotSummaries = buildLotSummaries(capacities, rows);
    dailySummary[day] = buildDaySummary(rows, lotSummaries, capacities);
  }

  const dataset: ParkingDataset = {
    days: DAYS,
    lots,
    dailySummary,
  };

  await fs.writeFile(JSON_CACHE_PATH, JSON.stringify(dataset, null, 2), "utf-8");
  return dataset;
});
