"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { runPrediction } from "@/app/actions";
import FileUploadArea from "./file-upload-area";
import Gallery from "./gallery";
import FileList from "./file-list";
import { Loader2, ScanSearch } from "lucide-react";

interface PredictedImage {
  name: string;
  url: string;
  hint: string;
}

interface BoundingBoxLabel {
  name: string;
  url: string;
}

export default function PredictTab() {
  const [files, setFiles] = useState<File[]>([]);
  const [predictedImages, setPredictedImages] = useState<PredictedImage[]>([]);
  const [boundingBoxLabels, setBoundingBoxLabels] = useState<BoundingBoxLabel[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleFilesChange = (selectedFiles: File[]) => {
    setFiles(selectedFiles);
    // Reset results when new files are selected
    setPredictedImages([]);
    setBoundingBoxLabels([]);
  };

  const handlePrediction = async () => {
    if (files.length === 0) {
      toast({
        title: "No files selected",
        description: "Please upload at least one image to run prediction.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    setPredictedImages([]);
    setBoundingBoxLabels([]);
    
    const formData = new FormData();
    files.forEach((file) => {
      formData.append("images", file);
    });

    try {
      const result = await runPrediction(formData);
      if (result.error) {
        toast({
          title: "Prediction Error",
          description: result.error,
          variant: "destructive",
        });
      } else if (result.predictedImages && result.boundingBoxLabels) {
        setPredictedImages(result.predictedImages);
        setBoundingBoxLabels(result.boundingBoxLabels);
        toast({
          title: "Prediction Complete",
          description: "Object detection finished successfully.",
        });
      }
    } catch (error) {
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
    <div className="space-y-6">
      <FileUploadArea
        onFilesChange={handleFilesChange}
        disabled={isLoading}
        label="Test Images (.jpg/.png, max 400)"
      />
      <div className="flex justify-center">
        <Button onClick={handlePrediction} disabled={isLoading || files.length === 0} size="lg">
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Running Prediction...
            </>
          ) : (
            <>
              <ScanSearch className="mr-2 h-5 w-5" />
              Run Prediction
            </>
          )}
        </Button>
      </div>

      {isLoading && (
         <div className="text-center text-muted-foreground flex items-center justify-center gap-2 pt-4">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Analyzing images, this may take a moment...</span>
         </div>
      )}

      {predictedImages.length > 0 && (
        <div className="space-y-4 pt-4">
          <h3 className="text-lg font-semibold text-center">Predicted Images</h3>
          <Gallery items={predictedImages} />
        </div>
      )}

      {boundingBoxLabels.length > 0 && (
        <div className="space-y-4 pt-4">
          <FileList
            items={boundingBoxLabels}
            label="Bounding Box Labels"
          />
        </div>
      )}
    </div>
  );
}
