"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getStats } from "@/lib/api";

interface Stats {
  ec2: number;
  rds: number;
  cache: number;
}

const SERVICES = [
  { key: "ec2", label: "EC2 instance types", icon: "amazon-ec2" },
  { key: "rds", label: "RDS instance types", icon: "amazon-rds" },
  { key: "cache", label: "Cache node types", icon: "amazon-elasticache" },
] as const;

export function LiveStatsReadout() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    getStats()
      .then((s) => { if (!cancelled) { setStats(s); setLoading(false); } })
      .catch(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  return (
    <section className="landing-catalog" aria-labelledby="catalog-title">
      <div className="landing-catalog-heading">
        <h2 id="catalog-title">AWS instance catalog</h2>
        <Link href="/how-it-works">How sizing works <span aria-hidden="true">↗</span></Link>
      </div>
      <dl aria-busy={loading} aria-label="Catalog counts">
        {SERVICES.map(({ key, label, icon }) => (
          <div key={key}>
            <dt>
              <img src={`/aws-icons/${icon}.svg`} alt="" width="48" height="48" />
              <span>{label}</span>
            </dt>
            <dd>
              {stats ? stats[key].toLocaleString("en-US") : (
                <><span aria-hidden="true">—</span><span className="sr-only">{loading ? "Loading" : "Unavailable"}</span></>
              )}
            </dd>
          </div>
        ))}
      </dl>
      {!loading && !stats && <p className="landing-catalog-unavailable" role="status">Catalog counts are currently unavailable.</p>}
    </section>
  );
}
