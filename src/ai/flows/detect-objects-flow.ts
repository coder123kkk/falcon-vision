'use server';
/**
 * @fileOverview An object detection AI flow.
 * 
 * - detectObjects - A function that handles the object detection process.
 */

import {ai} from '@/ai/genkit';
import type { DetectObjectsInput, DetectObjectsOutput } from '@/ai/schemas/detection';
import { DetectObjectsInputSchema, DetectObjectsOutputSchema } from '@/ai/schemas/detection';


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
