"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { runTraining } from "@/app/actions";
import FileList from "./file-list";
import { Loader2, BrainCircuit } from "lucide-react";

interface CheckpointFile {
  name: string;
  url: string;
}

export default function TrainTab() {
  const [checkpoints, setCheckpoints] = useState<CheckpointFile[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleTraining = async () => {
    setIsLoading(true);
    setCheckpoints([]);

    try {
      const result = await runTraining();
      if (result.error) {
         toast({
          title: "Training Error",
          description: result.error,
          variant: "destructive",
        });
      } else if (result.checkpoints) {
        setCheckpoints(result.checkpoints);
        toast({
          title: "Training Complete",
          description: "New model checkpoints are available for download.",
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
      <div className="text-center p-4 border border-dashed rounded-lg">
        <p className="text-muted-foreground">Click the button below to start a new training session with the existing dataset.</p>
      </div>
      <div className="flex justify-center">
        <Button onClick={handleTraining} disabled={isLoading} size="lg">
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Running Training...
            </>
          ) : (
            <>
              <BrainCircuit className="mr-2 h-5 w-5" />
              Run Training
            </>
          )}
        </Button>
      </div>
      
      {isLoading && (
         <div className="text-center text-muted-foreground flex items-center justify-center gap-2 pt-4">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Training model, this can take a long time...</span>
         </div>
      )}

      {checkpoints.length > 0 && (
        <div className="pt-4">
          <FileList
            items={checkpoints}
            label="Download Checkpoints"
          />
        </div>
      )}
    </div>
  );
}
