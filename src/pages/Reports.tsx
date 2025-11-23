import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon, Clock } from "lucide-react";
import { format } from "date-fns";
import { reportsApi, LateReport, DailySummary } from "@/services/api";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function Reports() {
  const [lateDate, setLateDate] = useState<Date>(new Date());
  const [cutoffTime, setCutoffTime] = useState("09:00");
  const [lateReport, setLateReport] = useState<LateReport | null>(null);
  const [lateLoading, setLateLoading] = useState(false);

  const [dailyDate, setDailyDate] = useState<Date>(new Date());
  const [dailySummary, setDailySummary] = useState<DailySummary | null>(null);
  const [dailyLoading, setDailyLoading] = useState(false);

  const fetchLateReport = async () => {
    try {
      setLateLoading(true);
      const dateStr = format(lateDate, "yyyy-MM-dd");
      const data = await reportsApi.lateArrivals(dateStr, cutoffTime);
      setLateReport(data);
    } catch (error) {
      console.error("Failed to fetch late report:", error);
      toast.error("Failed to load late arrivals report");
    } finally {
      setLateLoading(false);
    }
  };

  const fetchDailySummary = async () => {
    try {
      setDailyLoading(true);
      const dateStr = format(dailyDate, "yyyy-MM-dd");
      const data = await reportsApi.dailySummary(dateStr);
      setDailySummary(data);
    } catch (error) {
      console.error("Failed to fetch daily summary:", error);
      toast.error("Failed to load daily summary");
    } finally {
      setDailyLoading(false);
    }
  };

  return (
    <div className="p-6 pb-24 md:pb-6 space-y-6">
      <div>
        <h1 className="text-3xl font-heading font-bold mb-2">Reports</h1>
        <p className="text-muted-foreground">
          View late arrivals and daily summaries
        </p>
      </div>

      <Tabs defaultValue="late" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="late">Late Arrivals</TabsTrigger>
          <TabsTrigger value="daily">Daily Summary</TabsTrigger>
        </TabsList>

        <TabsContent value="late" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="font-heading">Late Arrivals Report</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <Label>Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !lateDate && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {lateDate ? format(lateDate, "PPP") : "Pick a date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={lateDate}
                        onSelect={(date) => date && setLateDate(date)}
                        initialFocus
                        className="pointer-events-auto"
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div>
                  <Label htmlFor="cutoff">Cutoff Time</Label>
                  <Input
                    id="cutoff"
                    type="time"
                    value={cutoffTime}
                    onChange={(e) => setCutoffTime(e.target.value)}
                  />
                </div>
              </div>

              <Button onClick={fetchLateReport} disabled={lateLoading}>
                {lateLoading ? "Loading..." : "Generate Report"}
              </Button>

              {lateReport && (
                <div className="space-y-4 mt-6">
                  <div className="flex items-center gap-4">
                    <div className="bg-warning/10 border border-warning rounded-lg px-4 py-2">
                      <p className="text-2xl font-heading font-bold text-warning">
                        {lateReport.total_late}
                      </p>
                      <p className="text-xs text-muted-foreground">Late Arrivals</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {lateReport.late.length === 0 ? (
                      <p className="text-center text-muted-foreground py-8">
                        No late arrivals for this date
                      </p>
                    ) : (
                      lateReport.late.map((item) => (
                        <div
                          key={item.client_id}
                          className="p-4 border rounded-lg flex items-center justify-between"
                        >
                          <div>
                            <h4 className="font-medium">{item.name}</h4>
                            <p className="text-sm text-muted-foreground">
                              {item.area} • {item.client_id}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-medium text-warning">
                              +{item.delay_minutes} min
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(item.arrival_time).toLocaleTimeString()}
                            </p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="daily" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="font-heading">Daily Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !dailyDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {dailyDate ? format(dailyDate, "PPP") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={dailyDate}
                      onSelect={(date) => date && setDailyDate(date)}
                      initialFocus
                      className="pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <Button onClick={fetchDailySummary} disabled={dailyLoading}>
                {dailyLoading ? "Loading..." : "Generate Summary"}
              </Button>

              {dailySummary && (
                <div className="grid gap-4 mt-6 md:grid-cols-3">
                  <div className="bg-accent/10 border border-accent rounded-lg p-4">
                    <p className="text-2xl font-heading font-bold text-accent">
                      {dailySummary.total_events}
                    </p>
                    <p className="text-sm text-muted-foreground">Total Events</p>
                  </div>

                  <div className="bg-success/10 border border-success rounded-lg p-4">
                    <p className="text-2xl font-heading font-bold text-success">
                      {dailySummary.unique_people}
                    </p>
                    <p className="text-sm text-muted-foreground">Unique People</p>
                  </div>

                  <div className="bg-primary/10 border border-primary rounded-lg p-4">
                    <p className="text-xl font-heading font-bold text-primary flex items-center gap-1">
                      <Clock className="h-5 w-5" />
                      {dailySummary.avg_first_checkin
                        ? new Date(dailySummary.avg_first_checkin).toLocaleTimeString(
                            "en-US",
                            { hour: "2-digit", minute: "2-digit" }
                          )
                        : "--:--"}
                    </p>
                    <p className="text-sm text-muted-foreground">Avg Check-In</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
