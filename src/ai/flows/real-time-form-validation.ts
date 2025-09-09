'use server';

/**
 * @fileOverview Provides real-time form validation feedback using Genkit.
 *
 * - validateInput - Validates input fields in forms (login/signup) and returns feedback.
 * - ValidateInputType - The input type for the validateInput function.
 * - ValidationResultType - The return type for the validateInput function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ValidateInputSchema = z.object({
  field: z.string().describe('The name of the input field being validated.'),
  value: z.string().describe('The value of the input field.'),
  type: z.enum(['email', 'password', 'text']).describe('The type of the input field.'),
  required: z.boolean().optional().describe('Whether the field is required.')
});

export type ValidateInputType = z.infer<typeof ValidateInputSchema>;

const ValidationResultSchema = z.object({
  isValid: z.boolean().describe('Whether the input value is valid.'),
  errorMessage: z.string().optional().describe('An error message if the input is invalid.'),
});

export type ValidationResultType = z.infer<typeof ValidationResultSchema>;

export async function validateInput(input: ValidateInputType): Promise<ValidationResultType> {
  return validateInputFlow(input);
}

const validateInputPrompt = ai.definePrompt({
  name: 'validateInputPrompt',
  input: {schema: ValidateInputSchema},
  output: {schema: ValidationResultSchema},
  prompt: `You are a form validation expert. Given the following input field details, determine if the value is valid.

  Field Name: {{{field}}}
  Field Value: {{{value}}}
  Field Type: {{{type}}}
  Required: {{#if required}}Yes{{else}}No{{/if}}

  Consider these rules:
  - If the field is required and the value is empty, it's invalid.
  - If the field type is email, validate email format.
  - If the field type is password, check for minimum length of 8 characters.

  Return a JSON object with 'isValid' (boolean) and 'errorMessage' (string, only if invalid).`,
});

const validateInputFlow = ai.defineFlow(
  {
    name: 'validateInputFlow',
    inputSchema: ValidateInputSchema,
    outputSchema: ValidationResultSchema,
  },
  async input => {
    const {output} = await validateInputPrompt(input);
    return output!;
  }
);
