'use server';
/**
 * @fileOverview An object detection AI flow.
 * 
 * - detectObjects - A function that handles the object detection process.
 * - DetectObjectsInput - The input type for the detectObjects function.
 * - DetectObjectsOutput - The return type for the detectObjects function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DetectObjectsInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a scene, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type DetectObjectsInput = z.infer<typeof DetectObjectsInputSchema>;

const DetectionSchema = z.object({
    box: z.object({
        x1: z.number().describe("The top-left x-coordinate of the bounding box (normalized 0-1)."),
        y1: z.number().describe("The top-left y-coordinate of the bounding box (normalized 0-1)."),
        x2: z.number().describe("The bottom-right x-coordinate of the bounding box (normalized 0-1)."),
        y2: z.number().describe("The bottom-right y-coordinate of the bounding box (normalized 0-1)."),
    }),
    label: z.string().describe("The label of the detected object."),
});

export type Detection = z.infer<typeof DetectionSchema>;

const DetectObjectsOutputSchema = z.object({
  detections: z.array(DetectionSchema).describe("A list of detected objects, each with a bounding box and a label."),
});
export type DetectObjectsOutput = z.infer<typeof DetectObjectsOutputSchema>;

export async function detectObjects(input: DetectObjectsInput): Promise<DetectObjectsOutput> {
  return detectObjectsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'detectObjectsPrompt',
  input: {schema: DetectObjectsInputSchema},
  output: {schema: DetectObjectsOutputSchema},
  prompt: `You are a helpful AI assistant that detects objects in images and provides bounding boxes. Analyze the provided image and identify any objects present. For each object, provide the normalized coordinates for its bounding box and a descriptive label. If no objects are detected, return an empty list of detections.

Image: {{media url=photoDataUri}}`,
});

const detectObjectsFlow = ai.defineFlow(
  {
    name: 'detectObjectsFlow',
    inputSchema: DetectObjectsInputSchema,
    outputSchema: DetectObjectsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
