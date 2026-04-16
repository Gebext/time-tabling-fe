import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ScheduleService,
  ScheduleRequest,
} from "../services/scheduler.service";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  Play,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  X,
  Info,
  Activity,
} from "lucide-react";
import { ScheduleGrid } from "../components/ScheduleGrid";

export const SchedulerPage: React.FC = () => {
  const [params, setParams] = useState<ScheduleRequest>({
    population_size: 50,
    max_iterations: 500,
    tournament_size: 15,
    gwo_interval: 20,
    gwo_iterations: 20,
  });

  const [showResult, setShowResult] = useState(false);
  const queryClient = useQueryClient();

  // Poll status every 1 second when running
  const { data: status, refetch } = useQuery({
    queryKey: ["schedule-status"],
    queryFn: ScheduleService.getStatus,
    refetchInterval: (query) =>
      query.state.data?.status === "running" ? 1000 : false,
  });

  const { data: latestResult } = useQuery({
    queryKey: ["latest-result"],
    queryFn: ScheduleService.getLatest,
    enabled: status?.status === "completed",
  });

  const generateMutation = useMutation({
    mutationFn: ScheduleService.generate,
    onSuccess: () => {
      setShowResult(false);
      refetch();
      queryClient.invalidateQueries({ queryKey: ["schedules-history"] });
    },
  });

  const cancelMutation = useMutation({
    mutationFn: ScheduleService.cancel,
    onSuccess: () => {
      refetch();
    },
  });

  const handleStart = () => {
    generateMutation.mutate(params);
  };

  const isRunning = status?.status === "running";
  const isCompleted = status?.status === "completed";

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-bold tracking-tight">AI Scheduler</h2>
        <p className="text-muted-foreground">
          Configure and execute the hybrid optimizer for timetable generation.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Parameters Section */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Parameters</CardTitle>
              <CardDescription>Algorithm constraints.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Population Size
                </label>
                <Input
                  type="number"
                  value={params.population_size}
                  onChange={(e) =>
                    setParams({
                      ...params,
                      population_size: parseInt(e.target.value),
                    })
                  }
                  disabled={isRunning}
                  className="bg-muted/50"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Max Iterations
                </label>
                <Input
                  type="number"
                  value={params.max_iterations}
                  onChange={(e) =>
                    setParams({
                      ...params,
                      max_iterations: parseInt(e.target.value),
                    })
                  }
                  disabled={isRunning}
                  className="bg-muted/50"
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Tournament
                  </label>
                  <Input
                    type="number"
                    value={params.tournament_size}
                    onChange={(e) =>
                      setParams({
                        ...params,
                        tournament_size: parseInt(e.target.value),
                      })
                    }
                    disabled={isRunning}
                    className="bg-muted/50"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    GWO Inter
                  </label>
                  <Input
                    type="number"
                    value={params.gwo_interval}
                    onChange={(e) =>
                      setParams({
                        ...params,
                        gwo_interval: parseInt(e.target.value),
                      })
                    }
                    disabled={isRunning}
                    className="bg-muted/50"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    GWO Iters
                  </label>
                  <Input
                    type="number"
                    value={params.gwo_iterations}
                    onChange={(e) =>
                      setParams({
                        ...params,
                        gwo_iterations: parseInt(e.target.value),
                      })
                    }
                    disabled={isRunning}
                    className="bg-muted/50"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Button
            className="w-full h-12 text-base font-semibold"
            icon={isRunning ? <X size={18} /> : <Play size={18} />}
            loading={
              isRunning ? cancelMutation.isPending : generateMutation.isPending
            }
            onClick={isRunning ? () => cancelMutation.mutate() : handleStart}
            variant={isRunning ? "destructive" : "default"}
          >
            {isRunning ? "Stop Evaluation" : "Start Evaluation"}
          </Button>

          {isCompleted && (
            <Card className="border-primary/20 bg-primary/5">
              <CardContent className="p-4 flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground">
                    <CheckCircle2 size={18} />
                  </div>
                  <div>
                    <div className="text-sm font-bold">
                      Optimization Success
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Best Fitness: {status.best_fitness?.toFixed(6)}
                    </div>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full bg-background"
                  onClick={() => setShowResult(true)}
                >
                  View Full Result
                </Button>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Progress & Visualization Section */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="overflow-hidden">
            <CardHeader className="border-b bg-muted/30">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg">Progress Monitor</CardTitle>
                  <CardDescription>Live algorithm state.</CardDescription>
                </div>
                {isRunning && (
                  <div className="px-2 py-1 rounded bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-tighter animate-pulse">
                    Live Evaluating
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {!status || status.status === "idle" ? (
                <div className="py-24 text-center">
                  <RotateCcw
                    size={40}
                    className="mx-auto mb-4 text-muted-foreground/30"
                  />
                  <p className="text-sm text-muted-foreground">
                    Ready to start optimization process.
                  </p>
                </div>
              ) : (
                <div className="p-6 space-y-8">
                  <div className="space-y-4">
                    <div className="flex justify-between items-end">
                      <div className="space-y-1">
                        <span className="text-xs font-semibold text-muted-foreground uppercase">
                          Overall Completion
                        </span>
                        <div className="text-3xl font-bold tracking-tighter">
                          {status.progress.toFixed(1)}%
                        </div>
                      </div>
                      <div className="text-right space-y-1">
                        <span className="text-xs font-semibold text-muted-foreground uppercase">
                          Status
                        </span>
                        <div className="text-sm font-bold flex items-center gap-2 justify-end">
                          <div
                            className={`h-2 w-2 rounded-full ${isRunning ? "bg-primary animate-ping" : "bg-muted-foreground"}`}
                          />
                          {status.status.toUpperCase()}
                        </div>
                      </div>
                    </div>

                    <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary transition-all duration-500 ease-in-out"
                        style={{ width: `${status.progress}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-8 pt-4 border-t">
                    <div className="space-y-1">
                      <span className="text-xs font-semibold text-muted-foreground uppercase flex items-center gap-1">
                        Best Fitness <Info size={12} />
                      </span>
                      <div className="text-xl font-bold tracking-tight">
                        {status.best_fitness
                          ? status.best_fitness.toFixed(6)
                          : "—"}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs font-semibold text-muted-foreground uppercase">
                        Current Iteration
                      </span>
                      <div className="text-xl font-bold tracking-tight">
                        {Math.floor(
                          (status.progress / 100) * params.max_iterations,
                        )}{" "}
                        / {params.max_iterations}
                      </div>
                    </div>
                  </div>

                  {status.status === "failed" && (
                    <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive text-sm flex gap-3">
                      <AlertCircle size={18} />
                      <div>
                        <div className="font-bold">Execution Error</div>
                        <div>{status.message}</div>
                      </div>
                    </div>
                  )}

                  {status.status === "cancelled" && (
                    <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-lg text-orange-600 text-sm flex gap-3">
                      <X size={18} />
                      <div>
                        <div className="font-bold">Generation Cancelled</div>
                        <div>{status.message}</div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Convergence Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-48 border border-dashed rounded-lg flex items-center justify-center bg-muted/20">
                <div className="text-center space-y-2">
                  <Activity className="h-8 w-8 mx-auto text-muted-foreground/20" />
                  <p className="text-xs text-muted-foreground">
                    Visualization module standby...
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Result Modal - Full Monochrome Overlay */}
      {showResult && latestResult && (
        <div className="fixed inset-0 bg-background/95 backdrop-blur-md z-50 flex items-center justify-center p-4 md:p-8 animate-in fade-in zoom-in duration-200">
          <Card className="w-full max-w-6xl h-[90vh] flex flex-col shadow-2xl border-2">
            <header className="px-6 py-4 border-b flex justify-between items-center bg-muted/30">
              <div>
                <h3 className="text-xl font-bold">Optimized Timetable</h3>
                <p className="text-xs text-muted-foreground">
                  Generated via GA-GWO Hybrid Algorithm
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowResult(false)}
                className="rounded-full"
              >
                <X size={20} />
              </Button>
            </header>
            <div className="p-8 overflow-y-auto flex-1 grayscale-[0.5] hover:grayscale-0 transition-all">
              <div className="space-y-16">
                {latestResult.detail_per_kelas.map((kelas: any) => (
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
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
