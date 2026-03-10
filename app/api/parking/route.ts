import { NextResponse } from "next/server";
import { getParkingData } from "@/lib/parking";

export async function GET() {
  const data = await getParkingData();
  return NextResponse.json(data);
}
