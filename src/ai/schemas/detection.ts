/**
 * @fileOverview Schemas and types for object detection.
 */
import {z} from 'genkit';

export const DetectObjectsInputSchema = z.object({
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

export const DetectObjectsOutputSchema = z.object({
  objects: z.array(DetectedObjectSchema).describe("A list of detected objects in the image."),
});
export type DetectObjectsOutput = z.infer<typeof DetectObjectsOutputSchema>;
