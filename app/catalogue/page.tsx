
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import catalogue from "../../data/processed/nrcan_2026.json";

export default function CataloguePage() {
  const [search, setSearch] = useState("");
  const [selectedMake, setSelectedMake] = useState("");

  const makes = useMemo(
    () => [...new Set(catalogue.map((v) => v.make))].sort(),
    []
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    return catalogue.filter((vehicle) => {
      const matchesMake =
        !selectedMake || vehicle.make === selectedMake;

      const matchesSearch =
        !query ||
        `${vehicle.year} ${vehicle.make} ${vehicle.model}`
          .toLowerCase()
          .includes(query);

      return matchesMake && matchesSearch;
    });
  }, [search, selectedMake]);

  return (
    <main className="min-h-screen bg-zinc-950 px-6 py-12 text-white">
      <div className="mx-auto max-w-6xl">
        {/* Back navigation */}
        <Link
          href="/"
          className="text-sm text-blue-400 hover:underline"
        >
          ← Back to Revora
        </Link>

        {/* Page heading */}
        <h1 className="mt-8 text-4xl font-bold">
          Canadian Vehicle Catalogue
        </h1>

        <p className="mt-4 text-zinc-400">
          Explore 2026 Canadian-market fuel-consumption
          configurations sourced from Natural Resources Canada.
        </p>

        <p className="mt-2 text-sm text-amber-300">
          This is not a complete trim or vehicle inventory
          catalogue. Pricing, seating, drivetrain, and optional
          features are not verified by this dataset.
        </p>

        {/* Filters */}
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search make or model..."
            aria-label="Search vehicles"
            className="rounded-xl border border-white/10 bg-zinc-900 p-4 outline-none focus:border-blue-500"
          />

          <select
            value={selectedMake}
            onChange={(e) => setSelectedMake(e.target.value)}
            aria-label="Filter by manufacturer"
            className="rounded-xl border border-white/10 bg-zinc-900 p-4 outline-none focus:border-blue-500"
          >
            <option value="">All manufacturers</option>

            {makes.map((make) => (
              <option key={make} value={make}>
                {make}
              </option>
            ))}
          </select>
        </div>

        {/* Result count */}
        <p className="mt-6 text-sm text-zinc-400">
          Showing {Math.min(filtered.length, 60)} of{" "}
          {filtered.length} matching configurations
        </p>

        {/* Vehicle cards */}
        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.slice(0, 60).map((vehicle) => (
            <article
              key={vehicle.id}
              className="rounded-2xl border border-white/10 bg-zinc-900 p-6 transition-colors hover:border-blue-500/40"
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-400">
                {vehicle.year} · Canadian market
              </p>

              <h2 className="mt-3 text-xl font-bold">
                {vehicle.make} {vehicle.model}
              </h2>

              <p className="mt-2 text-sm text-zinc-400">
                {vehicle.vehicleClass ?? "Class unavailable"}
              </p>

              <div className="mt-6 space-y-2 text-sm text-zinc-200">
                <p>
                  <span className="text-zinc-400">
                    Engine:
                  </span>{" "}
                  {vehicle.engineSizeL === null
                    ? "Unknown"
                    : `${vehicle.engineSizeL} L`}
                </p>

                <p>
                  <span className="text-zinc-400">
                    Cylinders:
                  </span>{" "}
                  {vehicle.cylinders ?? "Unknown"}
                </p>

                <p>
                  <span className="text-zinc-400">
                    Transmission:
                  </span>{" "}
                  {vehicle.transmission ?? "Unknown"}
                </p>

                <p>
                  <span className="text-zinc-400">
                    City consumption:
                  </span>{" "}
                  {vehicle.cityL100km === null
                    ? "Unknown"
                    : `${vehicle.cityL100km} L/100 km`}
                </p>

                <p>
                  <span className="text-zinc-400">
                    Highway consumption:
                  </span>{" "}
                  {vehicle.highwayL100km === null
                    ? "Unknown"
                    : `${vehicle.highwayL100km} L/100 km`}
                </p>

                <p>
                  <span className="text-zinc-400">
                    Combined consumption:
                  </span>{" "}
                  {vehicle.combinedL100km === null
                    ? "Unknown"
                    : `${vehicle.combinedL100km} L/100 km`}
                </p>

                <p>
                  <span className="text-zinc-400">
                    CO₂ emissions:
                  </span>{" "}
                  {vehicle.co2GKm === null
                    ? "Unknown"
                    : `${vehicle.co2GKm} g/km`}
                </p>
              </div>

              <p className="mt-6 border-t border-white/10 pt-4 text-xs text-zinc-500">
                Source: Natural Resources Canada
              </p>
            </article>
          ))}
        </div>

        {/* Empty state */}
        {filtered.length === 0 && (
          <div className="mt-8 rounded-xl border border-white/10 bg-zinc-900 p-8 text-center text-zinc-400">
            No configurations match your search.
          </div>
        )}

        {/* Result limit notice */}
        {filtered.length > 60 && (
          <p className="mt-8 text-center text-sm text-zinc-500">
            Showing the first 60 results. Narrow your search
            to explore additional configurations.
          </p>
        )}
      </div>
    </main>
  );
}
