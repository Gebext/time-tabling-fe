import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import {
  Activity,
  Users,
  BookOpen,
  Layers,
  ArrowRight,
  Database,
} from "lucide-react";
import { GuruService } from "@/features/data-master/services/guru.service";
import { MapelService } from "@/features/data-master/services/mapel.service";
import { KelasService } from "@/features/data-master/services/kelas.service";
import { ScheduleService } from "@/features/scheduler/services/scheduler.service";
import { SystemService } from "@/services/system.service";

const StatCard = ({ icon: Icon, label, value, isLoading }: any) => (
  <Card>
    <CardContent className="p-6">
      <div className="flex items-center justify-between space-y-0 pb-2">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </div>
      <div className="text-2xl font-bold">{isLoading ? "..." : value}</div>
    </CardContent>
  </Card>
);

const Dashboard = () => {
  const navigate = useNavigate();

  const { data: gurusResp, isLoading: loadingGurus } = useQuery({
    queryKey: ["gurus"],
    queryFn: () => GuruService.getAll(1, 1000),
  });
  const gurus = gurusResp?.data || [];

  const { data: mapelsResp, isLoading: loadingMapels } = useQuery({
    queryKey: ["mapels"],
    queryFn: () => MapelService.getAll(1, 1000),
  });
  const mapels = mapelsResp?.data || [];

  const { data: kelasResp, isLoading: loadingKelas } = useQuery({
    queryKey: ["kelas"],
    queryFn: () => KelasService.getAll(1, 1000),
  });
  const kelas = kelasResp?.data || [];

  const { data: historyResp, isLoading: loadingHistory } = useQuery({
    queryKey: ["schedules-history"],
    queryFn: () => ScheduleService.getSaved(1, 100),
  });
  const history = historyResp?.data || [];
  history.sort((a: any, b: any) =>
    new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
  const { data: isOnline } = useQuery({
    queryKey: ["system-health"],
    queryFn: SystemService.checkHealth,
    refetchInterval: 10000,
  });

  const latestFitness =
    (history?.length ?? 0) > 0 ? history[0].fitness.toFixed(2) : "0.00";

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Beranda</h2>
        <p className="text-muted-foreground">
          Ringkasan sistem penjadwalan akademik dan akses cepat.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Users}
          label="Total Guru"
          value={gurus.length}
          isLoading={loadingGurus}
        />
        <StatCard
          icon={BookOpen}
          label="Mata Pelajaran"
          value={mapels.length}
          isLoading={loadingMapels}
        />
        <StatCard
          icon={Layers}
          label="Total Kelas"
          value={kelas.length}
          isLoading={loadingKelas}
        />
        <StatCard
          icon={Activity}
          label="Skor Fitness Terakhir"
          value={latestFitness}
          isLoading={loadingHistory}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Aksi Cepat</CardTitle>
            <CardDescription>
              Tugas umum untuk mengelola data penjadwalan Anda.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <Button
              variant="default"
              className="h-24 flex flex-col items-center justify-center gap-2"
              onClick={() => navigate("/scheduler")}
            >
              <Activity className="h-6 w-6" />
              <span>Buat Jadwal Baru</span>
            </Button>
            <Button
              variant="outline"
              className="h-24 flex flex-col items-center justify-center gap-2"
              onClick={() => navigate("/master")}
            >
              <Database className="h-6 w-6" />
              <span>Lihat Data Master</span>
            </Button>
          </CardContent>
        </Card>

        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Ringkasan Sistem</CardTitle>
            <CardDescription>Koneksi dan status server.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Status API</span>
              <span
                className={`flex items-center gap-1.5 font-medium ${isOnline ? "text-emerald-500" : "text-destructive"}`}
              >
                <div
                  className={`w-1.5 h-1.5 rounded-full ${isOnline ? "bg-emerald-500" : "bg-destructive"}`}
                />
                {isOnline ? "Aktif" : "Nonaktif"}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Database</span>
              <span className="font-medium text-foreground">
                Terhubung (CSV Repo)
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Algoritma</span>
              <span className="font-medium text-foreground">Hybrid GA-GWO</span>
            </div>
            <Button
              variant="ghost"
              className="w-full text-xs justify-between group"
              onClick={() => navigate("/history")}
            >
              Lihat riwayat jadwal
              <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
