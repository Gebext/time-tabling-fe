import React, { useState } from "react";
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
import { Badge } from "@/components/ui/Badge";
import { ScheduleGrid } from "../../scheduler/components/ScheduleGrid";

export const HistoryPage: React.FC = () => {
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const { data: history = [], isLoading } = useQuery({
    queryKey: ["schedules-history"],
    queryFn: ScheduleService.getSaved,
    select: (data) =>
      data.sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      ),
  });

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
      header: "Reference",
      accessor: (item: any) => (
        <span className="font-mono text-xs">#{item.schedule_id}</span>
      ),
    },
    {
      header: "Generation Date",
      accessor: (item: any) => (
        <div className="flex items-center gap-2">
          <Calendar size={14} className="text-muted-foreground" />
          <span className="text-xs">{formatDate(item.created_at)}</span>
        </div>
      ),
    },
    {
      header: "Fitness Score",
      accessor: (item: any) => (
        <Badge variant="outline" className="font-mono bg-muted/30">
          {item.fitness.toFixed(6)}
        </Badge>
      ),
    },
    {
      header: "Conflicts",
      accessor: (item: any) => (
        <span
          className={`text-xs font-bold ${item.total_conflicts > 0 ? "text-destructive" : "text-emerald-500"}`}
        >
          {item.total_conflicts}
        </span>
      ),
    },
    {
      header: "Data Actions",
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
        <h2 className="text-3xl font-bold tracking-tight">Archive</h2>
        <p className="text-muted-foreground">
          Historical schedule generations and conflict analysis.
        </p>
      </div>

      <Card>
        <CardHeader className="bg-muted/10">
          <div className="flex items-center gap-2">
            <Archive className="h-4 w-4 text-muted-foreground" />
            <CardTitle className="text-base">Saved Schedules</CardTitle>
          </div>
          <CardDescription>
            View and export previously computed optimal timetables.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <DataTable columns={columns} data={history} isLoading={isLoading} />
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
                    Archived Schedule #{selectedId}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Historical data snapshot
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
                    Retrieving archived data...
                  </p>
                </div>
              ) : (
                <div className="space-y-16">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 pb-8 border-b border-dashed">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-muted-foreground uppercase">
                        Fitness Score
                      </span>
                      <div className="text-2xl font-mono font-bold">
                        {detail?.summary?.fitness?.toFixed(6)}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-muted-foreground uppercase">
                        Total Conflicts
                      </span>
                      <div
                        className={`text-2xl font-mono font-bold ${detail?.summary?.total_conflicts > 0 ? "text-destructive" : "text-emerald-500"}`}
                      >
                        {detail?.summary?.total_conflicts}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-muted-foreground uppercase">
                        Generated At
                      </span>
                      <div className="text-2xl font-mono font-bold text-sm pt-1">
                        {formatDate(detail?.summary?.created_at)}
                      </div>
                    </div>
                  </div>

                  {groupedData.map((kelas: any) => (
                    <div key={kelas.kelas_id} className="space-y-6">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded bg-primary flex items-center justify-center text-primary-foreground font-bold">
                          {kelas.kelas_nama.charAt(0)}
                        </div>
                        <h4 className="text-2xl font-bold tracking-tight underline decoration-muted-foreground/30 underline-offset-8">
                          Class {kelas.kelas_nama}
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
