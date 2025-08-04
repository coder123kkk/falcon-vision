// @/app/camera/page.tsx
"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ArrowLeft, Video, Loader2 } from "lucide-react";
import { detectObjects, Detection } from "@/ai/flows/detect-objects-flow";
import "request-animation-frame";

export default function CameraPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [detections, setDetections] = useState<Detection[]>([]);
  const [isDetecting, setIsDetecting] = useState(false);
  const { toast } = useToast();
  const detectionIntervalRef = useRef<NodeJS.Timeout>();


  useEffect(() => {
    const getCameraPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setHasCameraPermission(true);
      } catch (error) {
        console.error("Error accessing camera:", error);
        setHasCameraPermission(false);
        toast({
          variant: "destructive",
          title: "Camera Access Denied",
          description: "Please enable camera permissions in your browser settings.",
        });
      }
    };

    getCameraPermission();
    
    return () => {
      if (detectionIntervalRef.current) {
        clearInterval(detectionIntervalRef.current);
      }
    }
  }, [toast]);

  const captureAndDetect = async () => {
    if (!videoRef.current || !canvasRef.current || isDetecting) return;

    setIsDetecting(true);
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
        setIsDetecting(false);
        return
    };

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUri = canvas.toDataURL('image/jpeg');

    try {
      const result = await detectObjects({ photoDataUri: dataUri });
      setDetections(result.detections);
    } catch (error) {
      console.error("Detection error:", error);
      toast({
        title: "Detection Failed",
        description: "Could not analyze the camera frame.",
        variant: "destructive",
      });
      setDetections([]); // Clear previous detections on error
    } finally {
      setIsDetecting(false);
    }
  };
  
  useEffect(() => {
    if (hasCameraPermission) {
        // Start detection loop
        detectionIntervalRef.current = setInterval(captureAndDetect, 1000); // run every second
    }

    return () => {
        if(detectionIntervalRef.current) {
            clearInterval(detectionIntervalRef.current);
        }
    }
  }, [hasCameraPermission]);


  useEffect(() => {
    let animationFrameId: number;
    const renderDetections = () => {
        if (canvasRef.current && videoRef.current) {
            const canvas = canvasRef.current;
            const ctx = canvas.getContext('2d');
            const video = videoRef.current;

            if (ctx && video.videoWidth > 0) {
                canvas.width = video.clientWidth;
                canvas.height = video.clientHeight;

                ctx.clearRect(0, 0, canvas.width, canvas.height);

                detections.forEach(det => {
                    const { box, label } = det;
                    const [x1, y1, x2, y2] = [box.x1 * canvas.width, box.y1 * canvas.height, box.x2 * canvas.width, box.y2 * canvas.height];
                    const width = x2 - x1;
                    const height = y2 - y1;

                    // Draw bounding box
                    ctx.strokeStyle = "hsl(var(--primary))";
                    ctx.lineWidth = 4;
                    ctx.strokeRect(x1, y1, width, height);

                    // Draw label background
                    ctx.fillStyle = "hsl(var(--primary))";
                    const textWidth = ctx.measureText(label).width;
                    ctx.fillRect(x1, y1 - 20, textWidth + 10, 20);

                    // Draw label text
                    ctx.fillStyle = "hsl(var(--primary-foreground))";
                    ctx.font = "16px Arial";
                    ctx.fillText(label, x1 + 5, y1 - 5);
                });
            }
        }
        animationFrameId = requestAnimationFrame(renderDetections);
    };

    renderDetections();

    return () => {
        cancelAnimationFrame(animationFrameId);
    };
}, [detections]);



  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-4xl mx-auto">
        <header className="mb-8">
            <Button asChild variant="ghost" className="mb-4">
                <Link href="/">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Home
                </Link>
            </Button>
            <div className="text-center">
                 <div className="inline-flex items-center gap-3 mb-2">
                    <Video className="w-8 h-8 text-primary" />
                    <h1 className="text-4xl font-bold tracking-tight text-foreground">
                    Live Detection
                    </h1>
                </div>
                <p className="text-muted-foreground max-w-2xl mx-auto">
                    Real-time object detection using your device's camera.
                </p>
            </div>
        </header>

        <main>
          <Card>
            <CardHeader>
              <CardTitle>Camera Feed</CardTitle>
              <CardDescription>The application is analyzing the video stream in real-time.</CardDescription>
            </CardHeader>
            <CardContent>
              {hasCameraPermission === null && (
                 <div className="text-center text-muted-foreground flex items-center justify-center gap-2 p-8">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>Requesting camera access...</span>
                 </div>
              )}

              {hasCameraPermission === false && (
                <Alert variant="destructive">
                  <AlertTitle>Camera Access Required</AlertTitle>
                  <AlertDescription>
                    Please allow camera access in your browser to use this feature. You may need to refresh the page after granting permissions.
                  </AlertDescription>
                </Alert>
              )}

              <div className="relative aspect-video rounded-md overflow-hidden bg-muted">
                <video
                  ref={videoRef}
                  className="w-full h-full object-cover"
                  autoPlay
                  muted
                  playsInline
                />
                <canvas 
                    ref={canvasRef}
                    className="absolute top-0 left-0 w-full h-full"
                />
                 {isDetecting && (
                    <div className="absolute bottom-2 right-2 flex items-center gap-2 bg-background/80 p-2 rounded-md">
                        <Loader2 className="h-4 w-4 animate-spin text-primary" />
                        <span className="text-xs text-primary">Detecting...</span>
                    </div>
                 )}
              </div>

            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}
