import { config } from 'dotenv';
config();

import '@/ai/flows/generate-treatment-recommendations.ts';
import '@/ai/flows/analyze-product-image.ts';
import '@/ai/flows/generate-crop-advice.ts';
import '@/ai/flows/diagnose-plant.ts';
import '@/ai/flows/generate-listing-video.ts';
