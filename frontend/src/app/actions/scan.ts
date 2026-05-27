'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function uploadAndAnalyzeScan(formData: FormData) {
  const file = formData.get('file') as File;
  
  if (!file) {
    return { error: "Aucun fichier fourni." };
  }

  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: "Non authentifié." };
  }

  const { data: patientData, error: dbError } = await supabase
    .from('patients')
    .select('patient_id')
    .eq('id', user.id)
    .single();

  if (dbError || !patientData) {
    return { error: "Patient introuvable." };
  }

  // 1. Upload file to Supabase Storage
  const fileExt = file.name.split('.').pop();
  const fileName = `${patientData.patient_id}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
  const filePath = `${user.id}/${fileName}`;

  const { data: uploadData, error: uploadError } = await supabase.storage
    .from('scans')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) {
    return { error: "Erreur lors du téléversement de l'image: " + uploadError.message };
  }

  // Get publicUrl for database persistent URL
  const { data: { publicUrl } } = supabase.storage.from('scans').getPublicUrl(filePath);

  // Generate a temporary signed URL (valid for 5 minutes / 300 seconds) for prediction route fetching
  console.log(`[scanAction] Génération de l'URL signée pour le fichier : ${filePath}`);
  const { data: signedUrlData, error: signedUrlError } = await supabase.storage
    .from('scans')
    .createSignedUrl(filePath, 300);

  if (signedUrlError || !signedUrlData) {
    console.error("[scanAction] Échec de la génération de l'URL signée :", signedUrlError);
    return { error: "Erreur lors de la génération de l'URL d'accès sécurisée: " + signedUrlError.message };
  }
  const signedUrl = signedUrlData.signedUrl;
  console.log("[scanAction] URL signée générée avec succès");

  // 2. Call local API for prediction
  // Because this is running on the server, we need the absolute URL
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  
  console.log("[scanAction] Appel de la route API /api/predict avec l'URL signée...");
  const predictResponse = await fetch(`${appUrl}/api/predict`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ imageUrl: signedUrl }),
  });

  if (!predictResponse.ok) {
    const errorData = await predictResponse.json().catch(() => ({}));
    console.error("[scanAction] Échec de l'analyse /api/predict :", errorData);
    return { error: errorData.error || "Erreur lors de l'analyse IA." };
  }

  const { prediction, confidence } = await predictResponse.json();
  console.log(`[scanAction] Prédiction reçue avec succès : ${prediction} (Confiance: ${confidence})`);

  const { data: scanData, error: insertError } = await supabase
    .from('scans')
    .insert([
      {
        patient_id: patientData.patient_id,
        image_url: publicUrl,
        prediction,
        confidence,
        date_analyse: new Date().toISOString(),
      }
    ])
    .select('id')
    .single();

  if (insertError) {
    return { error: "Erreur lors de la sauvegarde du scan." };
  }

  revalidatePath('/dashboard');
  return { scanId: scanData.id };
}
