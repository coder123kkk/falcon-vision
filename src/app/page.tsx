import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Rocket, Video } from "lucide-react";
import PredictTab from "@/components/predict-tab";
import TrainTab from "@/components/train-tab";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-4xl mx-auto">
        <header className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-2">
            <Rocket className="w-8 h-8 text-primary" />
            <h1 className="text-4xl font-bold tracking-tight text-foreground">
              Falcon Vision
            </h1>
          </div>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Space Station Object Detection: Upload Falcon images and run YOLOv8 scripts from your browser.
          </p>
        </header>

        <main>
          <div className="flex justify-center mb-4">
            <Button asChild>
                <Link href="/camera">
                    <Video className="mr-2 h-5 w-5" />
                    Go to Live Detection
                </Link>
            </Button>
          </div>
          <Tabs defaultValue="predict" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="predict">Predict</TabsTrigger>
              <TabsTrigger value="train">Train</TabsTrigger>
            </TabsList>
            <TabsContent value="predict">
              <Card>
                <CardHeader>
                  <CardTitle>Run Prediction</CardTitle>
                  <CardDescription>Upload images to detect objects using the YOLOv8 model.</CardDescription>
                </CardHeader>
                <CardContent>
                  <PredictTab />
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="train">
              <Card>
                <CardHeader>
                  <CardTitle>Run Training</CardTitle>
                  <CardDescription>Start a new training session to improve the model.</CardDescription>
                </CardHeader>
                <CardContent>
                  <TrainTab />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}
