import type { LotSummary } from "@/types/parking";

type Props = {
  lot: LotSummary;
  onSelect: () => void;
};

export function LotCard({ lot, onSelect }: Props) {
  return (
    <button className="card lot-card" onClick={onSelect} style={{ textAlign: "left", cursor: "pointer" }}>
      <h3>{lot.name}</h3>
      <div className="muted">Capacity: {lot.capacity}</div>
      <div className="progress">
        <span style={{ width: `${Math.min(lot.averageOccupancy, 100)}%` }} />
      </div>
      <div>Average occupancy: {lot.averageOccupancy.toFixed(1)}%</div>
      <div className="metrics-row">
        <div className="metric-box">
          <div className="muted">Peak</div>
          <strong>{lot.peakHour.hour}:00</strong>
          <div>{lot.peakHour.occupied} occupied</div>
        </div>
        <div className="metric-box">
          <div className="muted">Lowest</div>
          <strong>{lot.lowestHour.hour}:00</strong>
          <div>{lot.lowestHour.occupied} occupied</div>
        </div>
      </div>
    </button>
  );
}
