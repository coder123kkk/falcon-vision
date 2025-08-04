"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Camera, Scan, ArrowLeft } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { detectObjects } from "@/ai/flows/detect-objects-flow";
import type { DetectedObject } from "@/ai/schemas/detection";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";

export default function CameraPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDetecting, setIsDetecting] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [detectedObjects, setDetectedObjects] = useState<DetectedObject[]>([]);
  const { toast } = useToast();
  const detectionInterval = useRef<NodeJS.Timeout>();

  useEffect(() => {
    async function getCameraPermission() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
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
          description: "Please enable camera permissions in your browser settings to use this feature.",
        });
      }
    }

    getCameraPermission();
    
    return () => {
        if(detectionInterval.current) {
            clearInterval(detectionInterval.current);
        }
    }
  }, [toast]);

  const drawDetections = useCallback((objects: DetectedObject[]) => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    objects.forEach(obj => {
      const { box, label } = obj;
      const [yMin, xMin, yMax, xMax] = box;
      
      const x = xMin * canvas.width;
      const y = yMin * canvas.height;
      const width = (xMax - xMin) * canvas.width;
      const height = (yMax - yMin) * canvas.height;

      ctx.strokeStyle = "#BE4CD3";
      ctx.lineWidth = 4;
      ctx.strokeRect(x, y, width, height);

      ctx.fillStyle = "#BE4CD3";
      ctx.font = "18px Arial";
      ctx.textBaseline = "top";
      const text = `${label}`;
      const textWidth = ctx.measureText(text).width;
      ctx.fillRect(x, y, textWidth + 8, 24);
      ctx.fillStyle = "#FFFFFF";
      ctx.fillText(text, x + 4, y + 4);
    });
  }, []);

  useEffect(() => {
    if(detectedObjects.length > 0){
        drawDetections(detectedObjects);
    }
  }, [detectedObjects, drawDetections]);
  
  const captureAndDetect = useCallback(async () => {
    if (!videoRef.current || isProcessing) return;

    setIsProcessing(true);

    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    
    if(!ctx) {
        setIsProcessing(false);
        return;
    }
    
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUri = canvas.toDataURL('image/jpeg');

    try {
      const result = await detectObjects({ photoDataUri: dataUri });
      if (result.objects) {
        setDetectedObjects(result.objects);
        drawDetections(result.objects);
      }
    } catch (error) {
      console.error("Detection error:", error);
      // Don't toast every frame to avoid spamming user
    } finally {
      setIsProcessing(false);
    }
  }, [isProcessing, drawDetections]);
  
  const toggleDetection = () => {
      if(isDetecting) {
          setIsDetecting(false);
          if(detectionInterval.current) {
              clearInterval(detectionInterval.current)
          }
          const canvas = canvasRef.current;
          if(canvas) {
            const ctx = canvas.getContext("2d");
            if(ctx) ctx.clearRect(0,0,canvas.width, canvas.height);
          }
          setDetectedObjects([]);
      } else {
          setIsDetecting(true);
          setDetectedObjects([]);
          detectionInterval.current = setInterval(() => {
            requestAnimationFrame(captureAndDetect);
          }, 500); // Trigger detection every 500ms if not already processing
      }
  }

  const getButtonContent = () => {
    if (isProcessing) {
      return (
        <>
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          Detecting...
        </>
      );
    }
    if (isDetecting) {
        return (
            <>
              <Scan className="mr-2 h-5 w-5" />
              Stop Detection
            </>
          );
    }
    return (
        <>
            <Scan className="mr-2 h-5 w-5" />
            Start Detection
        </>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4">
      <div className="w-full max-w-4xl mx-auto">
        <header className="text-center mb-6">
            <div className="flex items-center justify-center gap-3 mb-2 relative">
                <Link href="/" className="absolute left-0">
                    <Button variant="outline" size="icon">
                        <ArrowLeft className="h-4 w-4"/>
                        <span className="sr-only">Back to Home</span>
                    </Button>
                </Link>
                <Camera className="w-8 h-8 text-primary" />
                <h1 className="text-4xl font-bold tracking-tight text-foreground">
                  Live Object Detection
                </h1>
            </div>
          <p className="text-muted-foreground">Point your camera at objects to see them get detected in real-time.</p>
        </header>

        <main className="space-y-4">
          <Card>
            <CardContent className="p-2">
              <div className="relative aspect-video rounded-md overflow-hidden border bg-black">
                <video ref={videoRef} className="w-full h-full" autoPlay playsInline muted />
                <canvas ref={canvasRef} className="absolute top-0 left-0 w-full h-full" />
                {hasCameraPermission === false && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                        <Alert variant="destructive" className="w-auto">
                          <AlertTitle>Camera Access Required</AlertTitle>
                          <AlertDescription>
                            Please allow camera access to use this feature.
                          </AlertDescription>
                        </Alert>
                    </div>
                )}
                {hasCameraPermission === null && (
                     <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                        <Loader2 className="h-8 w-8 animate-spin text-white" />
                     </div>
                )}
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-center">
            <Button onClick={toggleDetection} disabled={hasCameraPermission !== true} size="lg">
              {getButtonContent()}
            </Button>
          </div>
        </main>
      </div>
    </div>
  );
}
