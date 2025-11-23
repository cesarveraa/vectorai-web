import { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Upload, Camera, CheckCircle2, XCircle, UserPlus } from "lucide-react";
import { detectionApi, clientsApi, DetectResult } from "@/services/api";
import { toast } from "sonner";

export default function Detection() {
  const [threshold, setThreshold] = useState(0.6);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [result, setResult] = useState<DetectResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [registerDialogOpen, setRegisterDialogOpen] = useState(false);
  const [capturedImage, setCapturedImage] = useState<File | null>(null);

  // Camera capture
  const videoRef = useRef<HTMLVideoElement>(null);
  const [cameraActive, setCameraActive] = useState(false);

  // Register form
  const [newClientData, setNewClientData] = useState({
    id: "",
    name: "",
    area: "",
  });

  const handleDetectUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile) return;

    try {
      setLoading(true);
      const res = await detectionApi.detectImage(uploadFile, threshold);
      setResult(res);

      if (res.matched) {
        toast.success(`Face recognized: ${res.message}`);
      } else {
        toast.error(res.message);
      }
    } catch (error) {
      console.error("Detection failed:", error);
      toast.error("Detection failed");
    } finally {
      setLoading(false);
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCameraActive(true);
      }
    } catch (error) {
      console.error("Camera access failed:", error);
      toast.error("Failed to access camera");
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach((track) => track.stop());
      setCameraActive(false);
    }
  };

  const captureFrame = async () => {
    if (!videoRef.current) return;

    const canvas = document.createElement("canvas");
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(videoRef.current, 0, 0);
    canvas.toBlob(async (blob) => {
      if (!blob) return;

      const file = new File([blob], "capture.jpg", { type: "image/jpeg" });
      setCapturedImage(file);

      try {
        setLoading(true);
        const res = await detectionApi.detectImage(file, threshold);
        setResult(res);

        if (res.matched) {
          toast.success(`Face recognized: ${res.message}`);
        } else {
          toast.error(res.message);
        }
      } catch (error) {
        console.error("Detection failed:", error);
        toast.error("Detection failed");
      } finally {
        setLoading(false);
      }
    }, "image/jpeg");
  };

  const handleRegisterNewPerson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!capturedImage && !uploadFile) {
      toast.error("No image available for registration");
      return;
    }

    const imageFile = capturedImage || uploadFile!;

    try {
      // Create client
      await clientsApi.create({
        id: newClientData.id,
        name: newClientData.name,
        meta: { area: newClientData.area },
      });

      // Enroll face
      await clientsApi.enrollFaceImage(newClientData.id, imageFile);

      toast.success("New person registered successfully!");
      setRegisterDialogOpen(false);
      setNewClientData({ id: "", name: "", area: "" });
      setResult(null);
    } catch (error) {
      console.error("Registration failed:", error);
      toast.error("Failed to register person");
    }
  };

  return (
    <div className="p-6 pb-24 md:pb-6 space-y-6">
      <div>
        <h1 className="text-3xl font-heading font-bold mb-2">Detection</h1>
        <p className="text-muted-foreground">
          Detect faces via upload or camera capture
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-heading">Detection Settings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label>Confidence Threshold: {threshold.toFixed(2)}</Label>
            <Slider
              value={[threshold]}
              onValueChange={(vals) => setThreshold(vals[0])}
              min={0.3}
              max={1}
              step={0.05}
              className="w-full"
            />
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="upload" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="upload">Upload Image</TabsTrigger>
          <TabsTrigger value="camera">Camera Capture</TabsTrigger>
        </TabsList>

        <TabsContent value="upload" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="font-heading">Upload Mode</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleDetectUpload} className="space-y-4">
                <div>
                  <Label htmlFor="uploadFile">Select Image</Label>
                  <Input
                    id="uploadFile"
                    type="file"
                    accept="image/*"
                    onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                  />
                </div>
                <Button type="submit" disabled={!uploadFile || loading} className="gap-2">
                  <Upload className="h-4 w-4" />
                  {loading ? "Detecting..." : "Detect Face"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="camera" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="font-heading">Camera Capture</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="relative aspect-video bg-muted rounded-lg overflow-hidden">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex gap-2">
                {!cameraActive ? (
                  <Button onClick={startCamera} className="gap-2">
                    <Camera className="h-4 w-4" />
                    Start Camera
                  </Button>
                ) : (
                  <>
                    <Button onClick={captureFrame} disabled={loading} className="gap-2">
                      <Camera className="h-4 w-4" />
                      {loading ? "Detecting..." : "Capture & Detect"}
                    </Button>
                    <Button onClick={stopCamera} variant="outline">
                      Stop Camera
                    </Button>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {result && (
        <Card
          className={`border-2 ${
            result.matched
              ? "border-success bg-success/5"
              : "border-destructive bg-destructive/5"
          }`}
        >
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-heading">
              {result.matched ? (
                <>
                  <CheckCircle2 className="h-5 w-5 text-success" />
                  Face Recognized
                </>
              ) : (
                <>
                  <XCircle className="h-5 w-5 text-destructive" />
                  Face Not Found
                </>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm">{result.message}</p>
            {result.matched && result.score && (
              <p className="text-sm text-muted-foreground">
                Confidence: {(result.score * 100).toFixed(1)}%
              </p>
            )}

            {!result.matched && (
              <Button
                onClick={() => setRegisterDialogOpen(true)}
                variant="outline"
                className="gap-2 mt-2"
              >
                <UserPlus className="h-4 w-4" />
                Register This Person
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      <Dialog open={registerDialogOpen} onOpenChange={setRegisterDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Register New Person</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleRegisterNewPerson} className="space-y-4">
            <div>
              <Label htmlFor="regId">Client ID *</Label>
              <Input
                id="regId"
                value={newClientData.id}
                onChange={(e) =>
                  setNewClientData({ ...newClientData, id: e.target.value })
                }
                required
              />
            </div>
            <div>
              <Label htmlFor="regName">Name *</Label>
              <Input
                id="regName"
                value={newClientData.name}
                onChange={(e) =>
                  setNewClientData({ ...newClientData, name: e.target.value })
                }
                required
              />
            </div>
            <div>
              <Label htmlFor="regArea">Area/Department</Label>
              <Input
                id="regArea"
                value={newClientData.area}
                onChange={(e) =>
                  setNewClientData({ ...newClientData, area: e.target.value })
                }
              />
            </div>
            <Button type="submit" className="w-full">
              Register & Enroll Face
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
