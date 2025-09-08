'use server';

import { getFinancialToolRecommendation, type FinancialToolRecommendationInput } from '@/ai/flows/financial-tool-recommendation';

export async function getRecommendationAction(input: FinancialToolRecommendationInput) {
  try {
    const result = await getFinancialToolRecommendation(input);
    return { success: true, recommendation: result.recommendation };
  } catch (error) {
    console.error(error);
    // It's better to return a generic error message to the user
    if (error instanceof Error) {
        return { success: false, error: 'An unexpected error occurred while fetching recommendations. Please try again later.' };
    }
    return { success: false, error: 'An unknown error occurred.' };
  }
}
