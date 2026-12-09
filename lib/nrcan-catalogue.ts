
import records from "../data/processed/nrcan_2026.json";
import type { BodyStyle, Vehicle } from "../types/vehicle";

type NRCanRecord = {
  id: string;
  year: number;
  make: string;
  model: string;
  vehicleClass: string | null;
  combinedL100km: number | null;
};

// NRCan's vehicle class is not a body-style field.
// Only map classes that explicitly identify a body style.
// "Station wagon" can include crossovers, so leave it unknown.
function verifiedBodyStyle(
  vehicleClass: string | null
): BodyStyle | null {
  const value = (vehicleClass ?? "").toLowerCase();

  if (value.startsWith("sport utility vehicle")) {
    return "suv";
  }

  if (value.startsWith("pickup truck")) {
    return "truck";
  }

  if (value.startsWith("minivan")) {
    return "minivan";
  }

  return null;
}

const sourceUrl =
  "https://open.canada.ca/data/en/dataset/98f1a129-f628-4ce4-b24d-6f16bf24dd64/resource/9df1b18d-d036-4783-a61c-99f1f75b3ac5";

export const canadianVehicles: Vehicle[] = (
  records as NRCanRecord[]
).map((record) => ({
  id: record.id,
  make: record.make,
  model: record.model,
  year: record.year,

  // Model descriptions may include trim-like information,
  // but NRCan does not provide verified standalone trim IDs.
  trim: "NRCan fuel-consumption configuration",

  market: "CA",
  bodyStyle: verifiedBodyStyle(record.vehicleClass),

  seats: null,
  drivetrain: null,
  horsepower: null,

  fuelEconomyCombined: record.combinedL100km,

  ambientLighting: null,
  estimatedPriceCAD: null,

  sources: [
    {
      url: sourceUrl,
      title: "Natural Resources Canada — 2026 Fuel Consumption Ratings",
      verifiedAt: "2026-10-06",
    },
  ],
}));
