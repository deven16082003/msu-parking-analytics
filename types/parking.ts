export type Lot = {
  name: string;
  capacity: number;
};

export type HourLotMetrics = {
  occupied: number;
  available: number;
  occupancyPercentage: number;
};

export type HourRecord = {
  hour: number;
  label?: string;
  occupied?: number;
  available?: number;
  occupancyPercentage?: number;
  lots: Record<string, HourLotMetrics>;
};

export type LotHourSummary = {
  hour: number;
  occupied: number;
  available: number;
  occupancyPercentage: number;
};

export type LotSummary = {
  name: string;
  capacity: number;
  hours: LotHourSummary[];
  peakHour: LotHourSummary;
  lowestHour: LotHourSummary;
  averageOccupancy: number;
};

export type DaySummary = {
  totalCapacity: number;
  averageOccupancy: number;
  systemPeakHour: {
    hour: number;
    occupied: number;
  };
  systemLowestHour: {
    hour: number;
    occupied: number;
  };
  lotSummaries: LotSummary[];
};

export type ParkingDataset = {
  days: string[];
  lots: Lot[];
  dailySummary: Record<string, DaySummary>;
};
