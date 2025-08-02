'use server';

/**
 * @fileOverview LinkedIn profile data importer.
 *
 * - importLinkedInProfile - A function that handles importing data from a LinkedIn profile URL.
 * - ImportLinkedInProfileInput - The input type for the importLinkedInProfile function.
 * - ImportLinkedInProfileOutput - The return type for the importLinkedInProfile function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ImportLinkedInProfileInputSchema = z.object({
  linkedinProfileUrl: z
    .string()
    .url()
    .describe('The URL of the LinkedIn profile to import data from.'),
});
export type ImportLinkedInProfileInput = z.infer<typeof ImportLinkedInProfileInputSchema>;

const ImportLinkedInProfileOutputSchema = z.object({
  personalDetails: z.object({
    name: z.string().optional().describe('The name of the person.'),
    email: z.string().email().optional().describe('The email address of the person.'),
    phone: z.string().optional().describe('The phone number of the person.'),
    location: z.string().optional().describe('The location of the person.'),
    linkedinProfileUrl: z.string().url().optional().describe('The linkedin profile URL of the person.'),
  }).optional().describe('Personal details extracted from the LinkedIn profile.'),
  education: z.array(z.object({
    school: z.string().optional().describe('The name of the school.'),
    degree: z.string().optional().describe('The degree earned.'),
    dates: z.string().optional().describe('The dates of attendance.'),
    description: z.string().optional().describe('The description of the education.')
  })).optional().describe('Education history extracted from the LinkedIn profile.'),
  experience: z.array(z.object({
    title: z.string().optional().describe('The job title.'),
    company: z.string().optional().describe('The company name.'),
    dates: z.string().optional().describe('The dates of employment.'),
    location: z.string().optional().describe('The location of the job.'),
    description: z.string().optional().describe('The description of the job.'),
  })).optional().describe('Experience history extracted from the LinkedIn profile.'),
  skills: z.array(z.string()).optional().describe('Skills extracted from the LinkedIn profile.'),
});
export type ImportLinkedInProfileOutput = z.infer<typeof ImportLinkedInProfileOutputSchema>;

export async function importLinkedInProfile(input: ImportLinkedInProfileInput): Promise<ImportLinkedInProfileOutput> {
  return importLinkedInProfileFlow(input);
}

const prompt = ai.definePrompt({
  name: 'importLinkedInProfilePrompt',
  input: {schema: ImportLinkedInProfileInputSchema},
  output: {schema: ImportLinkedInProfileOutputSchema},
  prompt: `You are an expert resume data extractor. Given a LinkedIn profile URL, you will extract relevant information such as personal details, education, experience, and skills.

  Return the output in JSON format.

  LinkedIn Profile URL: {{{linkedinProfileUrl}}}`,
});

const importLinkedInProfileFlow = ai.defineFlow(
  {
    name: 'importLinkedInProfileFlow',
    inputSchema: ImportLinkedInProfileInputSchema,
    outputSchema: ImportLinkedInProfileOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
