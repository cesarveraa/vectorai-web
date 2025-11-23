import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, ScanFace, Clock, AlertTriangle } from "lucide-react";
import {
  reportsApi,
  type DailySummary,
  type LateReport,
} from "@/services/api";
import { toast } from "sonner";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  BarChart,
  Bar,
} from "recharts";

type ChartPoint = {
  date: string;
  total_events: number;
  unique_people: number;
};

type SimulatedDesk = {
  desk_id: number;
  occupied: boolean;
  last_vacant_seconds: number;
};

const simulatedDesks: SimulatedDesk[] = [
  { desk_id: 1, occupied: true, last_vacant_seconds: 0.0 },
  { desk_id: 2, occupied: true, last_vacant_seconds: 0.0 },
  { desk_id: 3, occupied: false, last_vacant_seconds: 300.0 },
  { desk_id: 4, occupied: false, last_vacant_seconds: 1200.0 },
  { desk_id: 5, occupied: true, last_vacant_seconds: 0.0 },
];

export default function Dashboard() {
  const [summary, setSummary] = useState<DailySummary | null>(null);
  const [late, setLate] = useState<LateReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingCharts, setLoadingCharts] = useState(true);
  const [chartData, setChartData] = useState<ChartPoint[]>([]);

  const today = new Date();
  const todayIso = today.toISOString().split("T")[0];

  // helper para los últimos N días (incluyendo hoy)
  const getLastNDates = (n: number): string[] => {
    const dates: string[] = [];
    const base = new Date();
    for (let i = n - 1; i >= 0; i--) {
      const d = new Date(base);
      d.setDate(base.getDate() - i);
      dates.push(d.toISOString().split("T")[0]);
    }
    return dates;
  };

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [daily, lateReport] = await Promise.all([
          reportsApi.dailySummary(todayIso),
          reportsApi.lateArrivals(todayIso, "09:00"),
        ]);

        setSummary(daily);
        setLate(lateReport);
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
        toast.error("Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    };

    const fetchChartData = async () => {
      try {
        const dates = getLastNDates(7); // últimos 7 días
        const results = await Promise.all(
          dates.map(async (d) => {
            try {
              const data = await reportsApi.dailySummary(d);
              return { date: d, data };
            } catch (e) {
              console.warn("Failed to fetch daily summary for", d, e);
              return { date: d, data: null as DailySummary | null };
            }
          })
        );

        const formatted: ChartPoint[] = results.map(({ date, data }) => {
          const label = new Date(date).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          });
          return {
            date: label,
            total_events: data?.total_events ?? 0,
            unique_people: data?.unique_people ?? 0,
          };
        });

        setChartData(formatted);
      } catch (error) {
        console.error("Failed to fetch chart data:", error);
        toast.error("Failed to load activity chart");
      } finally {
        setLoadingCharts(false);
      }
    };

    fetchStats();
    fetchChartData();
  }, [todayIso]);

  const formattedDate = today.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const formattedAvgCheckIn =
    summary?.avg_first_checkin &&
    new Date(summary.avg_first_checkin).toString() !== "Invalid Date"
      ? new Date(summary.avg_first_checkin).toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
        })
      : "--:--";

  const stats = [
    {
      title: "Total Detections",
      value: summary?.total_events ?? 0,
      icon: ScanFace,
      color: "text-accent",
      subtitle: "All recognition events today",
    },
    {
      title: "Unique People",
      value: summary?.unique_people ?? 0,
      icon: Users,
      color: "text-emerald-500 dark:text-emerald-400",
      subtitle: "Different people detected",
    },
    {
      title: "Avg First Check-In",
      value: formattedAvgCheckIn,
      icon: Clock,
      color: "text-amber-500 dark:text-amber-400",
      subtitle: "Average arrival time",
    },
    {
      title: "Late Arrivals",
      value: late?.total_late ?? 0,
      icon: AlertTriangle,
      color: "text-red-500 dark:text-red-400",
      subtitle: late ? `Cutoff ${late.cutoff}` : "Cutoff 09:00",
    },
  ];

  const hasData =
    !loading &&
    summary &&
    (summary.total_events > 0 || summary.unique_people > 0);

  // ---- HR / desk analytics fake data ----
  const totalDesks = simulatedDesks.length;
  const occupiedDesks = simulatedDesks.filter((d) => d.occupied).length;
  const vacantDesks = totalDesks - occupiedDesks;
  const occupancyRate =
    totalDesks === 0 ? 0 : Math.round((occupiedDesks / totalDesks) * 100);

  const deskChartData = simulatedDesks.map((d) => ({
    desk: `Desk ${d.desk_id}`,
    idleMinutes: Math.round(d.last_vacant_seconds / 60),
    occupied: d.occupied,
  }));

  return (
    <div className="p-6 pb-24 md:pb-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
        <div>
          <h1 className="text-3xl font-heading font-bold tracking-tight">
            Dashboard
          </h1>
          <p className="text-muted-foreground">{formattedDate}</p>
        </div>
        <div className="text-xs md:text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1 rounded-full bg-muted px-3 py-1">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>
              Today: <strong>{todayIso}</strong>
            </span>
          </span>
        </div>
      </div>

      {/* Quick summary line */}
      <Card className="border-dashed">
        <CardContent className="py-4 text-sm text-muted-foreground">
          {loading && (
            <div className="h-4 w-64 bg-muted animate-pulse rounded" />
          )}
          {!loading && hasData && (
            <p>
              <span className="font-semibold">
                {summary?.unique_people ?? 0} people
              </span>{" "}
              checked in today with{" "}
              <span className="font-semibold">
                {summary?.total_events ?? 0} detections
              </span>
              , and{" "}
              <span className="font-semibold text-red-500">
                {late?.total_late ?? 0} late arrivals
              </span>{" "}
              after{" "}
              <span className="font-mono">
                {late?.cutoff ?? "09:00"}
              </span>
              .
            </p>
          )}
          {!loading && !hasData && (
            <p>No attendance data recorded for today yet.</p>
          )}
        </CardContent>
      </Card>

      {/* Stats cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card
              key={stat.title}
              className="card-hover relative overflow-hidden"
            >
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary/60 via-accent/60 to-primary/60 opacity-70" />
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div>
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {stat.title}
                  </CardTitle>
                  <p className="text-xs text-muted-foreground mt-1">
                    {stat.subtitle}
                  </p>
                </div>
                <div className="rounded-full bg-muted p-2">
                  <Icon className={`h-5 w-5 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="h-8 w-24 bg-muted animate-pulse rounded" />
                ) : (
                  <div className="text-3xl font-heading font-bold">
                    {stat.value}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts: attendance trends */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Line chart: total events vs unique people */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="font-heading">
              7-Day Attendance Trend
            </CardTitle>
            <span className="text-xs text-muted-foreground">
              Total vs Unique
            </span>
          </CardHeader>
          <CardContent className="h-72">
            {loadingCharts ? (
              <div className="h-full flex items-center justify-center">
                <div className="h-8 w-40 bg-muted animate-pulse rounded" />
              </div>
            ) : chartData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
                No data available for the last days.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={chartData}
                  margin={{ top: 10, right: 20, left: -10, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="date" tickLine={false} />
                  <YAxis allowDecimals={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      fontSize: "0.75rem",
                    }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="total_events"
                    name="Total detections"
                    stroke="#6366f1"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="unique_people"
                    name="Unique people"
                    stroke="#22c55e"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Bar chart: comparison total vs unique (last 7 days) */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="font-heading">
              7-Day Distribution
            </CardTitle>
            <span className="text-xs text-muted-foreground">
              Daily breakdown
            </span>
          </CardHeader>
          <CardContent className="h-72">
            {loadingCharts ? (
              <div className="h-full flex items-center justify-center">
                <div className="h-8 w-40 bg-muted animate-pulse rounded" />
              </div>
            ) : chartData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
                No data available for the last days.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 10, right: 20, left: -10, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="date" tickLine={false} />
                  <YAxis allowDecimals={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      fontSize: "0.75rem",
                    }}
                  />
                  <Legend />
                  <Bar
                    dataKey="total_events"
                    name="Total detections"
                    fill="#4f46e5"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="unique_people"
                    name="Unique people"
                    fill="#22c55e"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* HR / Desk analytics */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="font-heading">Workspace Utilization</CardTitle>
            <p className="text-xs text-muted-foreground mt-1">
              Simulated office desks based on camera/attendance insights
            </p>
          </div>
          <div className="text-right text-xs text-muted-foreground">
            <p>
              Occupancy:{" "}
              <span className="font-semibold text-emerald-500">
                {occupancyRate}%
              </span>
            </p>
            <p>
              Vacant desks:{" "}
              <span className="font-semibold">{vacantDesks}</span> /{" "}
              <span className="font-mono">{totalDesks}</span>
            </p>
          </div>
        </CardHeader>
        <CardContent className="h-72 flex flex-col gap-4">
          <div className="flex flex-wrap gap-3 text-xs">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2 py-1">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              {occupiedDesks} occupied desks
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 px-2 py-1">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              {vacantDesks} desks idle
            </span>
          </div>
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={deskChartData}
                margin={{ top: 10, right: 20, left: -10, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis
                  dataKey="desk"
                  tickLine={false}
                  angle={-20}
                  textAnchor="end"
                  height={40}
                />
                <YAxis
                  allowDecimals={false}
                  tickLine={false}
                  label={{
                    value: "Idle minutes",
                    angle: -90,
                    position: "insideLeft",
                    fontSize: 10,
                  }}
                />
                <Tooltip
                  contentStyle={{
                    fontSize: "0.75rem",
                  }}
                />
                <Legend />
                <Bar
                  dataKey="idleMinutes"
                  name="Idle minutes"
                  fill="#f97316"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Activity Overview (placeholder but más bonito) */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="font-heading">Activity Overview</CardTitle>
          <span className="text-xs text-muted-foreground">
            Based on today&apos;s detections
          </span>
        </CardHeader>
        <CardContent>
          {loading && (
            <div className="h-64 flex items-center justify-center">
              <div className="h-8 w-40 bg-muted animate-pulse rounded" />
            </div>
          )}

          {!loading && !hasData && (
            <div className="h-40 flex flex-col items-center justify-center text-muted-foreground text-sm">
              <p>No activity data yet. Start registering detections to see trends here.</p>
            </div>
          )}

          {!loading && hasData && (
            <div className="h-64 flex flex-col justify-between">
              {/* Fake simple bars solo como insight cualitativo rápido */}
              <div className="flex-1 flex flex-col gap-3">
                {["Morning", "Midday", "Afternoon"].map((label, idx) => {
                  const base = summary?.total_events ?? 0;
                  const ratio =
                    base === 0 ? 0 : Math.min(1, (0.4 + idx * 0.2) * 0.8);
                  return (
                    <div key={label}>
                      <div className="flex justify-between text-xs mb-1 text-muted-foreground">
                        <span>{label}</span>
                      </div>
                      <div className="h-3 w-full rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-primary/70 to-accent/70 transition-all"
                          style={{ width: `${ratio * 100}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
              <p className="mt-4 text-xs text-muted-foreground">
                This is a simple visual overview. You can later replace it with a more detailed time-distribution chart using raw detection timestamps.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
