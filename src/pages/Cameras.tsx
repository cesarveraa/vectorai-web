import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Video, Clock } from "lucide-react";

export default function Cameras() {
  const timeline = [
    { time: "08:41", name: "John Doe", score: 0.92 },
    { time: "08:47", name: "Jane Smith", score: 0.88 },
    { time: "09:03", name: "Bob Johnson", score: 0.95 },
    { time: "09:15", name: "Alice Brown", score: 0.91 },
  ];

  return (
    <div className="p-6 pb-24 md:pb-6 space-y-6">
      <div>
        <h1 className="text-3xl font-heading font-bold mb-2">Office Cameras</h1>
        <p className="text-muted-foreground">
          Pre-analyzed sample from office camera feed
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-heading">
              <Video className="h-5 w-5 text-accent" />
              Camera Feed Sample
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative aspect-video bg-muted rounded-lg overflow-hidden">
              <video
                controls
                className="w-full h-full object-cover"
                poster="/placeholder.svg"
              >
                <source src="/assets/video/office-sample.mp4" type="video/mp4" />
                Your browser does not support the video tag.
              </video>
            </div>

            <div className="mt-4 p-4 bg-secondary rounded-lg">
              <p className="text-sm text-muted-foreground">
                This is a pre-analyzed sample from an office camera. Detection events
                would be processed and logged by the backend attendance system in
                real-time production deployment.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-heading">
              <Clock className="h-5 w-5 text-accent" />
              Detection Timeline
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {timeline.map((event, idx) => (
                <div
                  key={idx}
                  className="p-3 border rounded-lg space-y-2 hover:bg-secondary transition-smooth"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{event.time}</span>
                    <Badge variant="outline" className="text-xs">
                      {(event.score * 100).toFixed(0)}%
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{event.name}</p>
                </div>
              ))}
            </div>

            <div className="mt-4 p-3 bg-success/10 border border-success rounded-lg">
              <p className="text-xs font-medium text-success">
                All detections logged successfully
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-heading">Camera Information</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          <div>
            <p className="text-sm text-muted-foreground">Location</p>
            <p className="font-medium">Main Entrance</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Resolution</p>
            <p className="font-medium">1920x1080</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Frame Rate</p>
            <p className="font-medium">30 FPS</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
