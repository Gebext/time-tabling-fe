import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ScheduleService } from "../../scheduler/services/scheduler.service";
import { DataTable } from "@/components/ui/DataTable";
import { Download, Eye, Calendar, Archive, X } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { ConflictDetailsTooltip } from "../../scheduler/components/ConflictDetailsTooltip";
import type { ConflictDetails } from "../../scheduler/services/scheduler.service";
import { ScheduleGrid } from "../../scheduler/components/ScheduleGrid";

export const HistoryPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = parseInt(searchParams.get("page") || "1", 10);
  const startDate = searchParams.get("start_date") || "";
  const endDate = searchParams.get("end_date") || "";
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const updateFilters = (next: { page?: number; start_date?: string; end_date?: string }) => {
    const params = new URLSearchParams(searchParams);
    if (next.page !== undefined) {
      if (next.page <= 1) params.delete("page");
      else params.set("page", String(next.page));
    }
    if (next.start_date !== undefined) {
      if (next.start_date) params.set("start_date", next.start_date);
      else params.delete("start_date");
    }
    if (next.end_date !== undefined) {
      if (next.end_date) params.set("end_date", next.end_date);
      else params.delete("end_date");
    }
    setSearchParams(params);
  };

  const { data: paginatedData, isLoading } = useQuery({
    queryKey: ["schedules-history", page, startDate, endDate],
    queryFn: () => ScheduleService.getSaved(page, 10, startDate || undefined, endDate || undefined),
  });
  
  const historyData = paginatedData?.data || [];
  const total = paginatedData?.total || 0;

  const { data: detail, isLoading: isLoadingDetail } = useQuery({
    queryKey: ["schedule-detail", selectedId],
    queryFn: () => ScheduleService.getById(selectedId!),
    enabled: !!selectedId,
  });

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleString("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const groupedData = React.useMemo(() => {
    if (!detail?.data) return [];

    const groups: Record<number, any> = {};
    detail.data.forEach((row: any) => {
      if (!groups[row.kelas_id]) {
        groups[row.kelas_id] = {
          kelas_id: row.kelas_id,
          kelas_nama: row.kelas_nama,
          jadwal: [],
        };
      }
      groups[row.kelas_id].jadwal.push({
        slot_id: row.slot_id,
        hari: row.hari,
        jam_mulai: row.jam_mulai,
        jam_selesai: row.jam_selesai,
        mapel_nama: row.mapel_nama,
        guru_nama: row.guru_nama,
      });
    });

    return Object.values(groups);
  }, [detail]);

  const columns = [
    {
      header: "No",
      accessor: (item: any, rowIdx: number) => (
        <span className="font-mono text-xs text-muted-foreground font-medium">#{ ((page - 1) * 10) + rowIdx + 1 }</span>
      ),
    },
    {
      header: "Waktu Dibuat",
      accessor: (item: any) => (
        <div className="flex items-center gap-2">
          <Calendar size={14} className="text-muted-foreground" />
          <span className="text-xs">{formatDate(item.created_at)}</span>
        </div>
      ),
    },
    {
      header: "Skor Fitness",
      accessor: (item: any) => (
        <Badge variant="outline" className="font-mono bg-muted/30">
          {item.fitness.toFixed(2)}
        </Badge>
      ),
    },
    {
      header: "Konflik / Bentrok",
      accessor: (item: any) => {
        const details = item.conflict_details as ConflictDetails | undefined;
        const content = (
          <span
            className={`text-xs font-bold cursor-default ${item.total_conflicts > 0 ? "text-destructive" : "text-emerald-500"}`}
          >
            {item.total_conflicts}
          </span>
        );
        if (details && typeof details === "object" && Object.keys(details).length > 0) {
          return (
            <ConflictDetailsTooltip details={details} totalConflicts={item.total_conflicts}>
              {content}
            </ConflictDetailsTooltip>
          );
        }
        return content;
      },
    },
    {
      header: "Aksi",
      accessor: (item: any) => (
        <div className="flex gap-2 justify-end">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0"
            onClick={() =>
              window.open(`/api/schedule/saved/${item.schedule_id}/download`)
            }
          >
            <Download size={14} />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0"
            onClick={() => setSelectedId(item.schedule_id)}
          >
            <Eye size={14} />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-bold tracking-tight">Riwayat Jadwal</h2>
        <p className="text-muted-foreground">
          Riwayat hasil pembuatan jadwal dan analisis konflik.
        </p>
      </div>

      <Card>
        <CardHeader className="bg-muted/10">
          <div className="flex items-center gap-2">
            <Archive className="h-4 w-4 text-muted-foreground" />
            <CardTitle className="text-base">Jadwal yang Tersimpan</CardTitle>
          </div>
          <CardDescription>
            Lihat dan unduh jadwal optimal yang telah dibuat sebelumnya.
          </CardDescription>
          <div className="flex flex-col md:flex-row gap-3 pt-2">
            <Input
              type="date"
              value={startDate}
              onChange={(e) =>
                updateFilters({ start_date: e.target.value, page: 1 })
              }
              className="w-full md:w-[200px]"
            />
            <Input
              type="date"
              value={endDate}
              onChange={(e) =>
                updateFilters({ end_date: e.target.value, page: 1 })
              }
              className="w-full md:w-[200px]"
            />
            <Button
              variant="outline"
              onClick={() => updateFilters({ start_date: "", end_date: "", page: 1 })}
            >
              Reset Periode
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <DataTable 
            columns={columns} 
            data={historyData} 
            isLoading={isLoading} 
            pagination={{
              page,
              perPage: 10,
              total,
              onPageChange: (p) => updateFilters({ page: p })
            }}
          />
        </CardContent>
      </Card>

      {/* Result Modal Overlay */}
      {selectedId && (
        <div className="fixed inset-0 bg-background/95 backdrop-blur-md z-50 flex items-center justify-center p-4 md:p-8 animate-in fade-in zoom-in duration-200">
          <Card className="w-full max-w-6xl h-[90vh] flex flex-col shadow-2xl border-2">
            <header className="px-6 py-4 border-b flex justify-between items-center bg-muted/30">
              <div className="flex items-center gap-4">
                <Archive className="h-5 w-5 text-muted-foreground" />
                <div>
                  <h3 className="text-xl font-bold">
                    Riwayat Jadwal #{selectedId}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Cuplikan data riwayat
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSelectedId(null)}
                className="rounded-full"
              >
                <X size={20} />
              </Button>
            </header>
            <div className="p-8 overflow-y-auto flex-1 grayscale-[0.5] hover:grayscale-0 transition-all">
              {isLoadingDetail ? (
                <div className="h-full flex flex-col items-center justify-center gap-4 py-20">
                  <div className="h-8 w-8 rounded-full border-4 border-muted border-t-primary animate-spin" />
                  <p className="text-sm text-muted-foreground animate-pulse">
                    Mengambil data riwayat...
                  </p>
                </div>
              ) : (
                <div className="space-y-16">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 pb-8 border-b border-dashed">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-muted-foreground uppercase">
                        Skor Fitness
                      </span>
                      <div className="text-2xl font-mono font-bold">
                        {detail?.summary?.fitness?.toFixed(2)}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-muted-foreground uppercase">
                        Total Konflik
                      </span>
                      {detail?.summary?.conflict_details && Object.keys(detail.summary.conflict_details).length > 0 ? (
                        <ConflictDetailsTooltip
                          details={detail.summary.conflict_details as ConflictDetails}
                          totalConflicts={detail?.summary?.total_conflicts}
                        >
                          <div
                            className={`text-2xl font-mono font-bold cursor-default ${detail?.summary?.total_conflicts > 0 ? "text-destructive" : "text-emerald-500"}`}
                          >
                            {detail?.summary?.total_conflicts}
                          </div>
                        </ConflictDetailsTooltip>
                      ) : (
                        <div
                          className={`text-2xl font-mono font-bold ${detail?.summary?.total_conflicts > 0 ? "text-destructive" : "text-emerald-500"}`}
                        >
                          {detail?.summary?.total_conflicts}
                        </div>
                      )}
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-muted-foreground uppercase">
                        Waktu Dibuat
                      </span>
                      <div className="text-2xl font-mono font-bold text-sm pt-1">
                        {formatDate(detail?.summary?.created_at)}
                      </div>
                    </div>
                  </div>

                  {/* Conflict Breakdown Grid */}
                  {detail?.summary?.conflict_details && Object.keys(detail.summary.conflict_details).length > 0 && (
                    <div className="mb-8 pb-8 border-b border-dashed">
                      <div className="text-[10px] font-bold text-muted-foreground uppercase mb-3">
                        Detail Konflik (Bentrok)
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {([
                          ["guruBentrok", "Guru Bentrok"],
                          ["distribusiMapel", "Distribusi Mapel"],
                          ["mapelSiang", "Mapel Siang"],
                          ["durasiGuru", "Durasi Guru"],
                          ["waktuMGMP", "Waktu MGMP"],
                          ["cekWaliKelas", "Wali Kelas"],
                          ["konsistensiGuruMapel", "Konsistensi Guru-Mapel"],
                        ] as [string, string][]).map(([key, label]) => {
                          const val = (detail.summary.conflict_details as Record<string, number>)[key] ?? 0;
                          return (
                            <div
                              key={key}
                              className={`rounded-lg border px-3 py-2 ${
                                val > 0 ? "border-destructive/30 bg-destructive/5" : "border-emerald-500/30 bg-emerald-500/5"
                              }`}
                            >
                              <div className="text-[10px] text-muted-foreground">{label}</div>
                              <div className={`text-lg font-bold tabular-nums ${val > 0 ? "text-destructive" : "text-emerald-500"}`}>
                                {val}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {groupedData.map((kelas: any) => (
                    <div key={kelas.kelas_id} className="space-y-6">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded bg-primary flex items-center justify-center text-primary-foreground font-bold">
                          {kelas.kelas_nama.charAt(0)}
                        </div>
                        <h4 className="text-2xl font-bold tracking-tight underline decoration-muted-foreground/30 underline-offset-8">
                          Kelas {kelas.kelas_nama}
                        </h4>
                      </div>
                      <ScheduleGrid data={kelas} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
