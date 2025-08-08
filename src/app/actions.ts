'use server';

import type { GenerateTreatmentRecommendationsOutput } from '@/ai/flows/generate-treatment-recommendations';
import { generateTreatmentRecommendations } from '@/ai/flows/generate-treatment-recommendations';
import type { AnalyzeProductImageOutput } from '@/ai/flows/analyze-product-image';
import { analyzeProductImage } from '@/ai/flows/analyze-product-image';
import type { GenerateCropAdviceOutput } from '@/ai/flows/generate-crop-advice';
import { generateCropAdvice } from '@/ai/flows/generate-crop-advice';
import type { DiagnosePlantOutput } from '@/ai/flows/diagnose-plant';
import { diagnosePlant } from '@/ai/flows/diagnose-plant';
import type { GenerateListingVideoOutput } from '@/ai/flows/generate-listing-video';
import { generateListingVideo } from '@/ai/flows/generate-listing-video';

import { signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from "firebase/firestore"; 
import { auth, db } from '@/lib/firebase';
import type { UserRole } from '@/lib/types';

interface ActionResult {
  error?: string;
  data?: GenerateTreatmentRecommendationsOutput | AnalyzeProductImageOutput | GenerateCropAdviceOutput | DiagnosePlantOutput | GenerateListingVideoOutput;
  success?: boolean;
}

export async function getTreatmentAdvice(
  photoDataUri: string,
  diseaseName: string,
  locale: string
): Promise<ActionResult> {
  try {
    const result = await generateTreatmentRecommendations({
      photoDataUri,
      diseaseName,
      locale,
    });
    return { data: result };
  } catch (e: unknown) {
    const error = e instanceof Error ? e.message : 'An unknown error occurred.';
    console.error('Error getting treatment recommendations:', error);
    return { error: `Failed to get recommendations. ${error}` };
  }
}

export async function getProductInfoFromImage(
  photoDataUri: string
): Promise<ActionResult> {
  try {
    const result = await analyzeProductImage({ photoDataUri });
    return { data: result };
  } catch (e: unknown) {
    const error = e instanceof Error ? e.message : 'An unknown error occurred.';
    console.error('Error analyzing product image:', error);
    return { error: `Failed to analyze image. ${error}` };
  }
}

export async function getCropAdvice(
  cropName: string,
  growthStage: string,
  soilType: string,
  weather: string,
  query: string
): Promise<ActionResult> {
  try {
    const result = await generateCropAdvice({ cropName, growthStage, soilType, weather, query });
    return { data: result };
  } catch (e: unknown)
 {
    const error = e instanceof Error ? e.message : 'An unknown error occurred.';
    console.error('Error getting crop advice:', error);
    return { error: `Failed to get crop advice. ${error}` };
  }
}

export async function signInAdmin(
  formData: FormData
): Promise<ActionResult> {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { error: 'Email and password are required.' };
  }

  try {
    await signInWithEmailAndPassword(auth, email, password);
    return { success: true };
  } catch (e: unknown) {
    const error = e instanceof Error ? e.message : 'An unknown error occurred.';
    console.error('Admin sign in error:', error);
    return { error: 'Failed to sign in. Please check your credentials.' };
  }
}

export async function signInVendor(
  formData: FormData
): Promise<ActionResult> {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { error: 'Email and password are required.' };
  }

  try {
    await signInWithEmailAndPassword(auth, email, password);
    return { success: true };
  } catch (e: unknown) {
    const error = e instanceof Error ? e.message : 'An unknown error occurred.';
    console.error('Vendor sign in error:', error);
    return { error: 'Failed to sign in. Please check your credentials.' };
  }
}


export async function diagnosePlantHealth(
    photoDataUri: string
): Promise<ActionResult> {
    try {
        const result = await diagnosePlant({photoDataUri});
        return {data: result};
    } catch (e: unknown) {
        const error = e instanceof Error ? e.message : 'An unknown error occurred.';
        console.error('Error diagnosing plant:', error);
        return {error: `Failed to diagnose plant. ${error}`};
    }
}

export async function getListingVideo(
  photoDataUri: string,
  title: string,
): Promise<ActionResult> {
  try {
    const result = await generateListingVideo({ photoDataUri, title });
    return { data: result };
  } catch (e: unknown) {
    const error = e instanceof Error ? e.message : 'An unknown error occurred.';
    console.error('Error generating listing video:', error);
    return { error: `Failed to generate video. ${error}` };
  }
}

export async function signUpWithEmail(formData: FormData): Promise<ActionResult> {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;
  const name = formData.get('name') as string;
  const role = formData.get('role') as UserRole;


  if (!email || !password || !name || !role) {
    return { error: 'Name, email, password and role are required.' };
  }

  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(userCredential.user, { displayName: name });

    // Create user profile in Firestore
    const userProfile = {
        uid: userCredential.user.uid,
        name,
        email,
        role,
        joined: serverTimestamp(),
    };
    await setDoc(doc(db, "users", userCredential.user.uid), userProfile);
    
    // If the user is a vendor, create a vendor profile
    if (role === 'Vendor') {
      const vendorProfile = {
        name, // Or a separate business name field
        contact: email,
        status: 'Pending',
        joined: serverTimestamp(),
      };
      await setDoc(doc(db, "vendors", userCredential.user.uid), vendorProfile);
    }

    return { success: true };
  } catch (e: unknown) {
    const error = e instanceof Error ? e.message : 'An unknown error occurred.';
    console.error('Email sign up error:', error);
    return { error: `Failed to sign up. ${error}` };
  }
}
