import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import DashboardClient from './DashboardClient';

export default async function DashboardPage() {
  const supabase = await createClient();

  // Get current user session
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect('/login');
  }

  // Fetch patient data from Supabase
  const { data: patientData, error: dbError } = await supabase
    .from('patients')
    .select('*')
    .eq('id', user.id)
    .single();

  if (dbError || !patientData) {
    // If no patient found in DB, maybe they didn't complete signup properly
    // or we can redirect to a setup profile page. For now, redirect to login.
    redirect('/login');
  }

  // Fetch scans history for this patient
  const { data: scansData, error: scansError } = await supabase
    .from('scans')
    .select('*')
    .eq('patient_id', patientData.patient_id)
    .order('date_analyse', { ascending: false });

  const patient = {
    ...patientData,
    scans: scansData || [],
  };

  return <DashboardClient patient={patient} />;
}
