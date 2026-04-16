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

  const { data: gurus = [], isLoading: loadingGurus } = useQuery({
    queryKey: ["gurus"],
    queryFn: GuruService.getAll,
  });
  const { data: mapels = [], isLoading: loadingMapels } = useQuery({
    queryKey: ["mapels"],
    queryFn: MapelService.getAll,
  });
  const { data: kelas = [], isLoading: loadingKelas } = useQuery({
    queryKey: ["kelas"],
    queryFn: KelasService.getAll,
  });
  const { data: history = [], isLoading: loadingHistory } = useQuery({
    queryKey: ["schedules-history"],
    queryFn: ScheduleService.getSaved,
    select: (data) =>
      data.sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      ),
  });
  const { data: isOnline } = useQuery({
    queryKey: ["system-health"],
    queryFn: SystemService.checkHealth,
    refetchInterval: 10000,
  });

  const latestFitness =
    (history?.length ?? 0) > 0 ? history[0].fitness.toFixed(6) : "0.000000";

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
        <p className="text-muted-foreground">
          Academic scheduling system overview and quick access.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Users}
          label="Total Teachers"
          value={gurus.length}
          isLoading={loadingGurus}
        />
        <StatCard
          icon={BookOpen}
          label="Subjects"
          value={mapels.length}
          isLoading={loadingMapels}
        />
        <StatCard
          icon={Layers}
          label="Classes"
          value={kelas.length}
          isLoading={loadingKelas}
        />
        <StatCard
          icon={Activity}
          label="Latest Fitness"
          value={latestFitness}
          isLoading={loadingHistory}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>
              Common tasks to manage your scheduling data.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <Button
              variant="default"
              className="h-24 flex flex-col items-center justify-center gap-2"
              onClick={() => navigate("/scheduler")}
            >
              <Activity className="h-6 w-6" />
              <span>Generate New Schedule</span>
            </Button>
            <Button
              variant="outline"
              className="h-24 flex flex-col items-center justify-center gap-2"
              onClick={() => navigate("/master")}
            >
              <Database className="h-6 w-6" />
              <span>View Master Data</span>
            </Button>
          </CardContent>
        </Card>

        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>System Summary</CardTitle>
            <CardDescription>Backend connection and state.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">API Status</span>
              <span
                className={`flex items-center gap-1.5 font-medium ${isOnline ? "text-emerald-500" : "text-destructive"}`}
              >
                <div
                  className={`w-1.5 h-1.5 rounded-full ${isOnline ? "bg-emerald-500" : "bg-destructive"}`}
                />
                {isOnline ? "Online" : "Offline"}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Database</span>
              <span className="font-medium text-foreground">
                Connected (CSV Repo)
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Optimizer</span>
              <span className="font-medium text-foreground">Hybrid GA-GWO</span>
            </div>
            <Button
              variant="ghost"
              className="w-full text-xs justify-between group"
              onClick={() => navigate("/history")}
            >
              View recent schedules
              <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
