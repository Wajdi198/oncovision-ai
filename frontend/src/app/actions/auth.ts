'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

function generatePatientId() {
  const randomStr = Math.random().toString(36).substring(2, 5).toUpperCase();
  const randomNum = Math.floor(100 + Math.random() * 900);
  return `PAT-2026-${randomStr}${randomNum}`;
}

export async function signUpAction(formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;
  const prenom = formData.get('prenom') as string;
  const nom = formData.get('nom') as string;
  const age = parseInt(formData.get('age') as string, 10);
  const sexe = formData.get('sexe') as string;

  const supabase = await createClient();

  // 1. Create the user in Supabase Auth
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        prenom,
        nom,
      },
    },
  });

  if (authError) {
    return { error: authError.message };
  }

  if (!authData.user) {
    return { error: "Erreur lors de la création du compte." };
  }

  // 2. Insert into the patients table
  const patientId = generatePatientId();
  const { error: dbError } = await supabase
    .from('patients')
    .insert([
      {
        id: authData.user.id,
        patient_id: patientId,
        nom,
        prenom,
        email,
        age,
        sexe,
        date_inscription: new Date().toISOString(),
        date_derniere_connexion: new Date().toISOString(),
      },
    ]);

  if (dbError) {
    // Ideally we should rollback or log the error
    return { error: "Erreur lors de l'enregistrement des données du patient: " + dbError.message };
  }

  revalidatePath('/dashboard');
  redirect('/dashboard');
}

export async function signInAction(formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  const supabase = await createClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { error: "Email ou mot de passe incorrect." };
  }

  if (data.user) {
    // Update date_derniere_connexion
    await supabase
      .from('patients')
      .update({ date_derniere_connexion: new Date().toISOString() })
      .eq('id', data.user.id);
  }

  revalidatePath('/dashboard');
  redirect('/dashboard');
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/login');
}
