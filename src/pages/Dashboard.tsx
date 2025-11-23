import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, ScanFace, Clock, TrendingUp } from "lucide-react";
import { reportsApi, DailySummary } from "@/services/api";
import { toast } from "sonner";

export default function Dashboard() {
  const [summary, setSummary] = useState<DailySummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const today = new Date().toISOString().split("T")[0];
        const data = await reportsApi.dailySummary(today);
        setSummary(data);
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
        toast.error("Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const stats = [
    {
      title: "Total Detections",
      value: summary?.total_events || 0,
      icon: ScanFace,
      color: "text-accent",
    },
    {
      title: "Unique People",
      value: summary?.unique_people || 0,
      icon: Users,
      color: "text-success",
    },
    {
      title: "Avg Check-In",
      value: summary?.avg_first_checkin
        ? new Date(summary.avg_first_checkin).toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
          })
        : "--:--",
      icon: Clock,
      color: "text-warning",
    },
    {
      title: "Active Today",
      value: summary?.unique_people || 0,
      icon: TrendingUp,
      color: "text-primary",
    },
  ];

  return (
    <div className="p-6 pb-24 md:pb-6 space-y-6">
      <div>
        <h1 className="text-3xl font-heading font-bold mb-2">Dashboard</h1>
        <p className="text-muted-foreground">
          {new Date().toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title} className="card-hover">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <Icon className={`h-5 w-5 ${stat.color}`} />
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

      <Card>
        <CardHeader>
          <CardTitle className="font-heading">Activity Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 flex items-center justify-center text-muted-foreground">
            <p>Activity chart will be rendered here</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
