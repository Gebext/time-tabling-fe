import React from "react";
import type { ConflictDetails } from "../services/scheduler.service";

interface ConflictDetailsTooltipProps {
  details: ConflictDetails;
  totalConflicts: number;
  children: React.ReactNode;
}

const CONFLICT_LABELS: Record<keyof ConflictDetails, string> = {
  guruBentrok: "Guru Bentrok",
  distribusiMapel: "Distribusi Mapel",
  mapelSiang: "Mapel Siang",
  durasiGuru: "Durasi Guru",
  waktuMGMP: "Waktu MGMP",
  cekWaliKelas: "Wali Kelas",
  konsistensiGuruMapel: "Konsistensi Guru-Mapel",
};

export const ConflictDetailsTooltip: React.FC<ConflictDetailsTooltipProps> = ({
  details,
  totalConflicts,
  children,
}) => {
  return (
    <div className="group relative inline-block">
      {children}
      <div className="pointer-events-none absolute top-full left-1/2 z-50 mt-2 -translate-x-1/2 opacity-0 transition-all duration-200 group-hover:opacity-100 group-hover:pointer-events-auto">
        <div className="rounded-lg border bg-popover px-4 py-3 text-popover-foreground shadow-xl min-w-[240px]">
          <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">
            Detail Konflik
          </div>
          <div className="space-y-2">
            {(Object.keys(CONFLICT_LABELS) as (keyof ConflictDetails)[]).map(
              (key) => {
                const val = details[key] ?? 0;
                return (
                  <div key={key} className="flex flex-col gap-0.5">
                    <span className="text-xs text-muted-foreground">
                      {CONFLICT_LABELS[key]}
                    </span>
                    <span
                      className={`text-xs font-bold tabular-nums ${val > 0 ? "text-destructive" : "text-emerald-500"}`}
                    >
                      {val}
                    </span>
                  </div>
                );
              }
            )}
          </div>
          <div className="mt-2 pt-2 border-t flex items-center justify-between">
            <span className="text-xs font-semibold">Total Konflik</span>
            <span
              className={`text-sm font-bold tabular-nums ${totalConflicts > 0 ? "text-destructive" : "text-emerald-500"}`}
            >
              {totalConflicts}
            </span>
          </div>
          <div className="absolute left-1/2 bottom-full -translate-x-1/2 border-4 border-transparent border-b-border" />
        </div>
      </div>
    </div>
  );
};
