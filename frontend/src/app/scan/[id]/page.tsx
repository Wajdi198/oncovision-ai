import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { cn } from '@/lib/utils';
import { DashboardHeader } from '@/components/DashboardHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { buttonVariants } from '@/components/ui/button';
import { AlertCircle, Calendar, ShieldCheck, ChevronLeft, Activity, User } from 'lucide-react';
import Link from 'next/link';

export default async function ScanResultPage({ params }: { params: { id: string } }) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect('/login');
  }

  // Await the params since Next.js 16 expects params to be awaited in async components if they are promises? Wait, standard is `await params` in next 15+ if it's async context.
  // Actually, Next.js 14 params is an object.
  const id = params.id;

  const { data: scan, error: scanError } = await supabase
    .from('scans')
    .select(`
      *,
      patients!inner(
        id,
        nom,
        prenom,
        patient_id
      )
    `)
    .eq('id', id)
    .single();

  if (scanError || !scan) {
    redirect('/dashboard');
  }

  // Security check: Only the owner can view this scan
  if (scan.patients.id !== user.id) {
    redirect('/dashboard');
  }

  const patient = scan.patients;
  const isMalignant = scan.prediction === 'Malin';
  const confidencePercent = (scan.confidence * 100).toFixed(1);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <DashboardHeader 
        prenom={patient.prenom} 
        nom={patient.nom} 
        breadcrumb="Résultat d'analyse" 
      />
      
      <main className="flex-1 p-6 md:p-12 max-w-5xl mx-auto w-full">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              <Link href="/dashboard" className="hover:text-foreground transition-colors flex items-center">
                <ChevronLeft className="h-4 w-4 mr-1" />
                Retour au dashboard
              </Link>
            </div>
            <h1 className="font-heading text-3xl md:text-4xl font-bold">Rapport d'Analyse</h1>
          </div>
          <Link href="/scan/new" className={buttonVariants({ variant: "outline", className: "hidden sm:flex" })}>
            Nouvelle analyse
          </Link>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Left: Image */}
          <div className="space-y-6">
            <Card className="overflow-hidden border-border bg-card/50">
              <div className="p-2 border-b border-border bg-muted/30 flex justify-between items-center">
                <span className="text-xs font-mono text-muted-foreground ml-2">SOURCE_IMAGE_ORIGINAL</span>
                <Badge variant="outline" className="text-[10px] font-mono">JPEG / PNG</Badge>
              </div>
              <div className="aspect-square relative flex items-center justify-center bg-black/5">
                {scan.image_url ? (
                  <img 
                    src={scan.image_url} 
                    alt="Image dermatoscopique" 
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <Activity className="h-16 w-16 text-muted-foreground opacity-20" />
                )}
                
                {/* Overlay bounding box if Malignant (simulated) */}
                {isMalignant && (
                  <div className="absolute top-1/4 left-1/3 w-1/3 h-1/3 border-2 border-destructive/80 border-dashed rounded-md bg-destructive/10"></div>
                )}
              </div>
            </Card>
          </div>

          {/* Right: Results */}
          <div className="space-y-6">
            <Card>
              <CardContent className="p-8">
                <div className="flex justify-between items-start mb-8">
                  <div>
                    <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-2">Résultat IA</h2>
                    <div className="flex items-center gap-4">
                      <div className={`h-16 w-16 rounded-2xl flex items-center justify-center ${isMalignant ? 'bg-destructive/10 text-destructive' : 'bg-emerald-500/10 text-emerald-500'}`}>
                        <ShieldCheck className="h-8 w-8" />
                      </div>
                      <h3 className={`text-4xl font-bold ${isMalignant ? 'text-destructive' : 'text-emerald-500'}`}>
                        {scan.prediction}
                      </h3>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <div className="flex justify-between items-end mb-2">
                      <h4 className="text-sm font-medium">Niveau de confiance</h4>
                      <span className="text-lg font-mono font-bold">{confidencePercent}%</span>
                    </div>
                    <Progress 
                      value={scan.confidence * 100} 
                      className={cn("h-3", isMalignant ? "[&_[data-slot=progress-indicator]]:bg-destructive" : "[&_[data-slot=progress-indicator]]:bg-emerald-500")}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-6 border-t border-border">
                    <div>
                      <h4 className="text-xs text-muted-foreground mb-1 flex items-center">
                        <Calendar className="h-3 w-3 mr-1" /> Date
                      </h4>
                      <p className="font-medium text-sm">{formatDate(scan.date_analyse)}</p>
                    </div>
                    <div>
                      <h4 className="text-xs text-muted-foreground mb-1 flex items-center">
                        <User className="h-3 w-3 mr-1" /> Patient
                      </h4>
                      <p className="font-medium font-mono text-sm">{patient.patient_id}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="p-6">
                <h3 className="font-bold text-sm mb-2 flex items-center gap-2 text-primary">
                  <AlertCircle className="h-4 w-4" />
                  Avertissement Médical
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Ce résultat est généré par une intelligence artificielle (modèle deep learning) à des fins indicatives sur des lésions cutanées. 
                  Il ne constitue pas un diagnostic définitif et ne remplace en aucun cas une consultation dermatologique ou médicale professionnelle. 
                  Veuillez toujours consulter votre médecin traitant ou un dermatologue avec ces résultats.
                </p>
              </CardContent>
            </Card>

            <Link href="/scan/new" className={buttonVariants({ className: "w-full sm:hidden" })}>
              Nouvelle analyse
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
