import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { DashboardHeader } from '@/components/DashboardHeader';
import ScanUploadClient from './ScanUploadClient';

export default async function NewScanPage() {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect('/login');
  }

  const { data: patient } = await supabase
    .from('patients')
    .select('prenom, nom')
    .eq('id', user.id)
    .single();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <DashboardHeader 
        prenom={patient?.prenom} 
        nom={patient?.nom} 
        breadcrumb="Nouvelle analyse" 
      />
      <ScanUploadClient />
    </div>
  );
}
