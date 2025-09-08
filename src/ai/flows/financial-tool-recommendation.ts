// This is a server-side file.
'use server';

/**
 * @fileOverview Provides personalized financial tool recommendations based on mortgage inputs.
 *
 * - `getFinancialToolRecommendation` -  A function that takes mortgage details and returns a recommendation of financial tools and resources.
 * - `FinancialToolRecommendationInput` - The input type for `getFinancialToolRecommendation`.
 * - `FinancialToolRecommendationOutput` - The return type for `getFinancialToolRecommendation`.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const FinancialToolRecommendationInputSchema = z.object({
  principal: z.number().describe('The principal amount of the mortgage.'),
  interestRate: z.number().describe('The annual interest rate of the mortgage.'),
  loanTerm: z.number().describe('The loan term in years.'),
  monthlyPayment: z.number().describe('The calculated monthly mortgage payment.'),
});
export type FinancialToolRecommendationInput = z.infer<
  typeof FinancialToolRecommendationInputSchema
>;

const FinancialToolRecommendationOutputSchema = z.object({
  recommendation: z
    .string()
    .describe(
      'A personalized recommendation of financial tools, resources, and tips to improve the users financial situation, with links to the recommended resources.'
    ),
});
export type FinancialToolRecommendationOutput = z.infer<
  typeof FinancialToolRecommendationOutputSchema
>;

export async function getFinancialToolRecommendation(
  input: FinancialToolRecommendationInput
): Promise<FinancialToolRecommendationOutput> {
  return financialToolRecommendationFlow(input);
}

const financialToolRecommendationPrompt = ai.definePrompt({
  name: 'financialToolRecommendationPrompt',
  input: {schema: FinancialToolRecommendationInputSchema},
  output: {schema: FinancialToolRecommendationOutputSchema},
  prompt: `You are a financial advisor providing advice to prospective home buyers.

  Based on the following mortgage details, provide a personalized recommendation of financial tools, resources, and tips that will improve their financial situation. Include links to the recommended resources.

  Mortgage Principal: {{{principal}}}
  Interest Rate: {{{interestRate}}}
  Loan Term (years): {{{loanTerm}}}
  Monthly Payment: {{{monthlyPayment}}}
  `,
});

const financialToolRecommendationFlow = ai.defineFlow(
  {
    name: 'financialToolRecommendationFlow',
    inputSchema: FinancialToolRecommendationInputSchema,
    outputSchema: FinancialToolRecommendationOutputSchema,
  },
  async input => {
    const {output} = await financialToolRecommendationPrompt(input);
    return output!;
  }
);
