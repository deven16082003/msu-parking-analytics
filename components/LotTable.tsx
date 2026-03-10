import type { LotSummary } from "@/types/parking";

type Props = {
  lots: LotSummary[];
};

export function LotTable({ lots }: Props) {
  return (
    <div className="table-wrapper">
      <table className="table">
        <thead>
          <tr>
            <th>Lot</th>
            <th>Capacity</th>
            <th>Avg occupancy</th>
            <th>Peak hour</th>
            <th>Peak occupied</th>
            <th>Lowest hour</th>
            <th>Lowest occupied</th>
          </tr>
        </thead>
        <tbody>
          {lots.map((lot) => (
            <tr key={lot.name}>
              <td>{lot.name}</td>
              <td>{lot.capacity}</td>
              <td>{lot.averageOccupancy.toFixed(1)}%</td>
              <td>{lot.peakHour.hour}:00</td>
              <td>{lot.peakHour.occupied}</td>
              <td>{lot.lowestHour.hour}:00</td>
              <td>{lot.lowestHour.occupied}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
