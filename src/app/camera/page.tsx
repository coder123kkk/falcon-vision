// @/app/camera/page.tsx
"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ArrowLeft, Video, Loader2 } from "lucide-react";

export default function CameraPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const { toast } = useToast();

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
  }, [toast]);
  
  useEffect(() => {
    let animationFrameId: number;
    if (hasCameraPermission && videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");

      const drawDetections = () => {
        if (ctx && video.videoWidth > 0) {
          canvas.width = video.clientWidth;
          canvas.height = video.clientHeight;

          ctx.clearRect(0, 0, canvas.width, canvas.height);
          
          // Simulate a moving bounding box for demonstration
          const time = Date.now() / 1000;
          const x = (Math.sin(time) * 0.4 + 0.5) * canvas.width;
          const y = (Math.cos(time * 0.8) * 0.4 + 0.5) * canvas.height;
          const boxSize = canvas.width / 5;

          ctx.strokeStyle = "hsl(var(--primary))";
          ctx.lineWidth = 4;
          ctx.strokeRect(x - boxSize/2, y - boxSize/2, boxSize, boxSize);

          ctx.fillStyle = "hsl(var(--primary))";
          ctx.font = "16px Arial";
          ctx.fillText("Detecting...", x - boxSize/2, y - boxSize/2 - 5);
        }
        animationFrameId = requestAnimationFrame(drawDetections);
      };
      drawDetections();
    }
    return () => {
      if(animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    }
  }, [hasCameraPermission]);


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
              </div>

            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}
