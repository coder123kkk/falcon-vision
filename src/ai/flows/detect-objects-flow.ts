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
      "A photo, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type DetectObjectsInput = z.infer<typeof DetectObjectsInputSchema>;

export const DetectedObjectSchema = z.object({
    label: z.string().describe("The name of the detected object."),
    box: z.array(z.number()).length(4).describe("The bounding box of the object, in the format [yMin, xMin, yMax, xMax] with normalized coordinates from 0 to 1."),
});
export type DetectedObject = z.infer<typeof DetectedObjectSchema>;


const DetectObjectsOutputSchema = z.object({
  objects: z.array(DetectedObjectSchema).describe("A list of detected objects in the image."),
});
export type DetectObjectsOutput = z.infer<typeof DetectObjectsOutputSchema>;


export async function detectObjects(input: DetectObjectsInput): Promise<DetectObjectsOutput> {
  return detectObjectsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'detectObjectsPrompt',
  input: {schema: DetectObjectsInputSchema},
  output: {schema: DetectObjectsOutputSchema},
  prompt: `You are an AI model that detects objects in an image. Analyze the provided image and return a list of detected objects with their bounding boxes.

Image: {{media url=photoDataUri}}`,
  
  // Use a model that supports object detection.
  // Note: Not all models have this capability. 
  // We are using gemini-2.0-flash as a stand-in which may not be specialized for this.
  // For production, a dedicated object detection model should be used.
  model: 'googleai/gemini-2.0-flash',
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
