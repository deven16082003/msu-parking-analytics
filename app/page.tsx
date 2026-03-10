import { ParkingDashboard } from "@/components/ParkingDashboard";
import { getParkingData } from "@/lib/parking";

export default async function HomePage() {
  const data = await getParkingData();
  return <ParkingDashboard initialData={data} />;
}
