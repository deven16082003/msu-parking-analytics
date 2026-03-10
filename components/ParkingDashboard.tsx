"use client";

import { useEffect, useMemo, useState } from "react";
import type { ParkingDataset, LotSummary } from "@/types/parking";
import { StatCard } from "@/components/StatCard";
import { OccupancyChart } from "@/components/OccupancyChart";
import { LotCard } from "@/components/LotCard";
import { LotTable } from "@/components/LotTable";

type Props = {
  initialData: ParkingDataset;
};

const formatHour = (hour: number) => `${hour.toString().padStart(2, "0")}:00`;

const EMPTY_LOT_SUMMARY: LotSummary = {
  name: "No lot selected",
  capacity: 0,
  hours: [],
  peakHour: { hour: 0, occupied: 0, available: 0, occupancyPercentage: 0 },
  lowestHour: { hour: 0, occupied: 0, available: 0, occupancyPercentage: 0 },
  averageOccupancy: 0,
};

export function ParkingDashboard({ initialData }: Props) {
  const safeDays = initialData?.days ?? [];
  const safeLots = initialData?.lots ?? [];
  const safeDailySummary = initialData?.dailySummary ?? {};

  const [selectedDay, setSelectedDay] = useState<string>(safeDays[0] ?? "");
  const [selectedLot, setSelectedLot] = useState<string>(safeLots[0]?.name ?? "");
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!selectedDay && safeDays.length > 0) {
      setSelectedDay(safeDays[0]);
    }
  }, [safeDays, selectedDay]);

  useEffect(() => {
    if (!selectedLot && safeLots.length > 0) {
      setSelectedLot(safeLots[0].name);
    }
  }, [safeLots, selectedLot]);

  const filteredLots = useMemo(() => {
    return safeLots.filter((lot) => lot.name.toLowerCase().includes(search.toLowerCase()));
  }, [safeLots, search]);

  useEffect(() => {
    if (filteredLots.length === 0) return;
    const stillExists = filteredLots.some((lot) => lot.name === selectedLot);
    if (!stillExists) {
      setSelectedLot(filteredLots[0].name);
    }
  }, [filteredLots, selectedLot]);

  const daySummary = useMemo(() => {
    if (selectedDay && safeDailySummary[selectedDay]) {
      return safeDailySummary[selectedDay];
    }

    const fallbackDay = safeDays.find((day) => safeDailySummary[day]);
    return fallbackDay ? safeDailySummary[fallbackDay] : undefined;
  }, [safeDailySummary, safeDays, selectedDay]);

  const selectedLotSummary = useMemo<LotSummary>(() => {
    if (!daySummary?.lotSummaries?.length) {
      return EMPTY_LOT_SUMMARY;
    }

    return (
      daySummary.lotSummaries.find((lot) => lot.name === selectedLot) ??
      daySummary.lotSummaries[0] ??
      EMPTY_LOT_SUMMARY
    );
  }, [daySummary, selectedLot]);

  const hourlySeries = useMemo(() => {
    return selectedLotSummary.hours.map((item) => ({
      ...item,
      label: formatHour(item.hour),
    }));
  }, [selectedLotSummary]);

  if (!safeDays.length || !safeLots.length || !daySummary) {
    return (
      <main className="page-shell">
        <div className="container">
          <section className="hero">
            <p className="muted">Montclair State University Parking Services</p>
            <h1>Parking Lot Occupancy Analytics</h1>
            <p>
              No parking data was loaded. Please run the Excel transformation again and make sure
              <code> data/parking-data.json </code>
              contains days, lots, and daily summaries.
            </p>
          </section>
        </div>
      </main>
    );
  }

  const visibleLots = daySummary.lotSummaries.filter((lot) =>
    lot.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <main className="page-shell">
      <div className="container">
        <section className="hero">
          <p className="muted">Montclair State University Parking Services</p>
          <h1>Parking Lot Occupancy Analytics</h1>
          <p>
            This full-stack dashboard reads the uploaded Excel workbook, cleans the parking data,
            calculates availability for each lot, and visualizes occupancy for every hour from 0 to 23.
          </p>
        </section>

        <section className="card controls">
          <div className="control-group">
            <label htmlFor="day">Day</label>
            <select id="day" value={selectedDay} onChange={(e) => setSelectedDay(e.target.value)}>
              {safeDays.map((day) => (
                <option key={day} value={day}>
                  {day}
                </option>
              ))}
            </select>
          </div>

          <div className="control-group">
            <label htmlFor="lot">Lot</label>
            <select id="lot" value={selectedLot} onChange={(e) => setSelectedLot(e.target.value)}>
              {filteredLots.map((lot) => (
                <option key={lot.name} value={lot.name}>
                  {lot.name}
                </option>
              ))}
            </select>
          </div>

          <div className="control-group">
            <label htmlFor="search">Filter lots</label>
            <input
              id="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by lot name"
            />
          </div>
        </section>

        <section className="stats-grid">
          <StatCard label="Lots tracked" value={String(safeLots.length)} />
          <StatCard label="Selected lot capacity" value={String(selectedLotSummary.capacity)} />
          <StatCard
            label="Peak hour"
            value={`${formatHour(selectedLotSummary.peakHour.hour)} (${selectedLotSummary.peakHour.occupied})`}
          />
          <StatCard
            label="Lowest hour"
            value={`${formatHour(selectedLotSummary.lowestHour.hour)} (${selectedLotSummary.lowestHour.occupied})`}
          />
          <StatCard label="Avg occupancy" value={`${selectedLotSummary.averageOccupancy.toFixed(1)}%`} />
        </section>

        <section className="section-grid">
          <div className="card section-card">
            <h2 className="section-title">Hourly occupancy for {selectedLotSummary.name}</h2>
            <OccupancyChart data={hourlySeries} />
          </div>

          <div className="card section-card">
            <h2 className="section-title">Day overview: {selectedDay}</h2>
            <div className="metrics-row">
              <div className="metric-box">
                <div className="muted">Campus peak demand</div>
                <strong>{formatHour(daySummary.systemPeakHour.hour)}</strong>
                <div>{daySummary.systemPeakHour.occupied.toLocaleString()} occupied spaces</div>
              </div>
              <div className="metric-box">
                <div className="muted">Campus lowest demand</div>
                <strong>{formatHour(daySummary.systemLowestHour.hour)}</strong>
                <div>{daySummary.systemLowestHour.occupied.toLocaleString()} occupied spaces</div>
              </div>
              <div className="metric-box">
                <div className="muted">Total campus capacity</div>
                <strong>{daySummary.totalCapacity.toLocaleString()}</strong>
              </div>
              <div className="metric-box">
                <div className="muted">Average campus occupancy</div>
                <strong>{daySummary.averageOccupancy.toFixed(1)}%</strong>
              </div>
            </div>
          </div>
        </section>

        <section className="card section-card" style={{ marginBottom: 22 }}>
          <h2 className="section-title">Lot summary table</h2>
          <LotTable lots={visibleLots} />
        </section>

        <section>
          <h2 className="section-title">All lots for {selectedDay}</h2>
          <div className="lot-grid">
            {visibleLots.map((lot) => (
              <LotCard key={lot.name} lot={lot} onSelect={() => setSelectedLot(lot.name)} />
            ))}
          </div>
        </section>

        <p className="footer-note">
          Data source: uploaded Excel workbook processed with the transformation script in <code>scripts/transformParkingData.ts</code>.
        </p>
      </div>
    </main>
  );
}
