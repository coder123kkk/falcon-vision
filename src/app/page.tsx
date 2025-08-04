// @/app/page.tsx
"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ScanSearch, Rocket, Camera, Image as ImageIcon } from "lucide-react";
import FileUploadArea from "@/components/file-upload-area";
import { describeImage } from "@/ai/flows/describe-image-flow";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [fileDataUri, setFileDataUri] = useState<string | null>(null);
  const [description, setDescription] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleFileChange = (files: File[]) => {
    const selectedFile = files[0] || null;
    setFile(selectedFile);
    setDescription("");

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
  
  const handleDescribe = async () => {
    if (!fileDataUri) {
      toast({
        title: "No file selected",
        description: "Please upload an image to describe.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    setDescription("");

    try {
      const result = await describeImage({ photoDataUri: fileDataUri });
      if (result.description) {
        setDescription(result.description);
        toast({
          title: "Description Complete",
          description: "Image analysis finished successfully.",
        });
      } else {
         toast({
          title: "Description Failed",
          description: "Could not get a description for the image.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Description error:", error);
      toast({
        title: "An Unexpected Error Occurred",
        description: "Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-2xl mx-auto">
        <header className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-2">
            <Rocket className="w-8 h-8 text-primary" />
            <h1 className="text-4xl font-bold tracking-tight text-foreground">
              Falcon Vision
            </h1>
          </div>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Upload an image to get a description, or use our detection tools.
          </p>
        </header>
        
        <div className="flex justify-center gap-4 mb-8">
            <Link href="/camera">
                <Button size="lg" variant="outline">
                    <Camera className="mr-2 h-5 w-5" />
                    Live Detection
                </Button>
            </Link>
             <Link href="/slick-pics">
                <Button size="lg" variant="outline">
                    <ImageIcon className="mr-2 h-5 w-5" />
                    Detect from Image
                </Button>
            </Link>
        </div>

        <main className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Describe an Image</CardTitle>
              <CardDescription>Select an image file to get a text description.</CardDescription>
            </CardHeader>
            <CardContent>
              <FileUploadArea onFilesChange={handleFileChange} disabled={isLoading} label="Upload Image (.jpg/.png)" />
            </CardContent>
          </Card>
          
          <div className="flex justify-center">
            <Button onClick={handleDescribe} disabled={isLoading || !file} size="lg">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <ScanSearch className="mr-2 h-5 w-5" />
                  Describe Image
                </>
              )}
            </Button>
          </div>

          {fileDataUri && !isLoading && !description &&(
            <Card>
                <CardHeader>
                    <CardTitle>Uploaded Image</CardTitle>
                </CardHeader>
                <CardContent>
                     <div className="relative aspect-video rounded-md overflow-hidden border">
                        <Image src={fileDataUri} alt="Uploaded preview" fill objectFit="contain" />
                     </div>
                </CardContent>
            </Card>
          )}

          {isLoading && (
             <div className="text-center text-muted-foreground flex items-center justify-center gap-2 p-8">
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Analyzing image...</span>
             </div>
          )}

          {description && (
            <Card>
              <CardHeader>
                <CardTitle>Description</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-lg">{description}</p>
              </CardContent>
            </Card>
          )}
        </main>
      </div>
    </div>
  );
}
