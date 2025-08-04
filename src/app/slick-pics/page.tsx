// @/app/slick-pics/page.tsx
"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Search, ArrowLeft, Image as ImageIcon } from "lucide-react";
import FileUploadArea from "@/components/file-upload-area";
import { detectObjects } from "@/ai/flows/detect-objects-flow";
import type { DetectedObject } from "@/ai/schemas/detection";

export default function SlickPicsPage() {
  const [file, setFile] = useState<File | null>(null);
  const [fileDataUri, setFileDataUri] = useState<string | null>(null);
  const [detectedObjects, setDetectedObjects] = useState<DetectedObject[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const imageRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFileChange = (files: File[]) => {
    const selectedFile = files[0] || null;
    setFile(selectedFile);
    setDetectedObjects([]);

    if (selectedFile) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setFileDataUri(e.target?.result as string);
      };
      reader.readAsDataURL(selectedFile);
    } else {
      setFileDataUri(null);
    }
  };

  const drawDetections = useCallback((objects: DetectedObject[]) => {
    const canvas = canvasRef.current;
    const image = imageRef.current;
    if (!canvas || !image) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    
    // Set canvas size to match displayed image size
    canvas.width = image.clientWidth;
    canvas.height = image.clientHeight;
    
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
    if (detectedObjects.length > 0) {
      drawDetections(detectedObjects);
    }
  }, [detectedObjects, drawDetections]);

  const handleDetect = async () => {
    if (!fileDataUri) {
      toast({
        title: "No file selected",
        description: "Please upload an image to detect objects.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    setDetectedObjects([]);

    try {
      const result = await detectObjects({ photoDataUri: fileDataUri });
      if (result.objects) {
        setDetectedObjects(result.objects);
        if (result.objects.length > 0) {
            toast({
              title: "Detection Complete",
              description: `Found ${result.objects.length} object(s).`,
            });
        } else {
             toast({
              title: "Detection Complete",
              description: "No objects were found in the image.",
            });
        }
      } else {
        toast({
          title: "Detection Failed",
          description: "Could not detect objects in the image.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Detection error:", error);
      toast({
        title: "An Unexpected Error Occurred",
        description: "Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  // Redraw when the window is resized
  useEffect(() => {
    const handleResize = () => {
        if (detectedObjects.length > 0) {
            drawDetections(detectedObjects);
        }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [detectedObjects, drawDetections]);


  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-2xl mx-auto">
        <header className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-2 relative">
             <Link href="/" className="absolute left-0">
                <Button variant="outline" size="icon">
                    <ArrowLeft className="h-4 w-4"/>
                    <span className="sr-only">Back to Home</span>
                </Button>
            </Link>
            <ImageIcon className="w-8 h-8 text-primary" />
            <h1 className="text-4xl font-bold tracking-tight text-foreground">
              Slick Pics & Detect
            </h1>
          </div>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Upload an image to detect objects within it.
          </p>
        </header>

        <main className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Upload Image</CardTitle>
              <CardDescription>Select an image file to analyze for objects.</CardDescription>
            </CardHeader>
            <CardContent>
              <FileUploadArea onFilesChange={handleFileChange} disabled={isLoading} label="Upload Image (.jpg/.png)" />
            </CardContent>
          </Card>
          
          <div className="flex justify-center">
            <Button onClick={handleDetect} disabled={isLoading || !file} size="lg">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Detecting...
                </>
              ) : (
                <>
                  <Search className="mr-2 h-5 w-5" />
                  Detect Objects
                </>
              )}
            </Button>
          </div>

          {isLoading && (
             <div className="text-center text-muted-foreground flex items-center justify-center gap-2 p-8">
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Analyzing image...</span>
             </div>
          )}

          {fileDataUri && !isLoading && (
            <Card>
              <CardHeader>
                <CardTitle>
                  {detectedObjects.length > 0 ? "Detection Results" : "Uploaded Image"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="relative aspect-video rounded-md overflow-hidden border">
                  <Image ref={imageRef} src={fileDataUri} alt="Uploaded preview" fill style={{objectFit: "contain"}} onLoad={() => drawDetections(detectedObjects)} />
                  <canvas ref={canvasRef} className="absolute top-0 left-0 w-full h-full" />
                </div>
              </CardContent>
            </Card>
          )}

        </main>
      </div>
    </div>
  );
}
