'use client';

import { motion } from 'framer-motion';
import { LogOut, Stethoscope, UploadCloud, Activity, Calendar, ShieldCheck } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Progress } from '@/components/ui/progress';
import { signOutAction } from '@/app/actions/auth';
import Link from 'next/link';

import { DashboardHeader } from '@/components/DashboardHeader';

type Scan = {
  id: string;
  image_url: string;
  prediction: string;
  confidence: number;
  date_analyse: string;
};

type PatientData = {
  nom: string;
  prenom: string;
  patient_id: string;
  date_inscription: string;
  scans: Scan[];
};

export default function DashboardClient({ patient }: { patient: PatientData }) {
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const lastAnalysisDate = patient.scans.length > 0
    ? formatDate(patient.scans[0].date_analyse)
    : 'Aucune analyse';

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <DashboardHeader prenom={patient.prenom} nom={patient.nom} />

      <main className="flex-1 p-6 md:p-12 max-w-7xl mx-auto w-full">
        <motion.div variants={container} initial="hidden" animate="show" className="space-y-8">
          
          {/* Hero */}
          <motion.div variants={item} className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
            <div>
              <h1 className="font-heading text-3xl md:text-4xl font-bold mb-2">
                Bonjour, {patient.prenom} 👋
              </h1>
              <p className="text-muted-foreground text-lg">Voici votre espace patient sécurisé</p>
            </div>
            <div className="bg-primary/10 text-primary px-4 py-2 rounded-lg font-mono text-sm font-semibold border border-primary/20">
              ID Patient: {patient.patient_id}
            </div>
          </motion.div>

          {/* Stats Cards */}
          <motion.div variants={item} className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center">
                  <Activity className="h-4 w-4 mr-2" />
                  Total des analyses
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{patient.scans.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center">
                  <Calendar className="h-4 w-4 mr-2" />
                  Dernière analyse
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-xl font-bold">{lastAnalysisDate}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center">
                  <ShieldCheck className="h-4 w-4 mr-2" />
                  Statut compte
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-xl font-bold text-primary">Actif</div>
                <p className="text-xs text-muted-foreground mt-1">Depuis le {formatDate(patient.date_inscription)}</p>
              </CardContent>
            </Card>
          </motion.div>

          {/* CTA */}
          <motion.div variants={item}>
            <Card className="border-primary/20 bg-primary/5">
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <div className="h-16 w-16 bg-primary/20 text-primary rounded-full flex items-center justify-center mb-4">
                  <UploadCloud className="h-8 w-8" />
                </div>
                <h2 className="text-2xl font-bold mb-2">Nouvelle analyse cutanée</h2>
                <p className="text-muted-foreground max-w-md mx-auto mb-6">
                  Téléversez une image dermatoscopique de lésion cutanée pour obtenir une prédiction immédiate générée par notre modèle IA.
                </p>
                <Link href="/scan/new" className={buttonVariants({ size: "lg", className: "rounded-full shadow-lg shadow-primary/20" })}>
                  Analyser une image
                </Link>
              </CardContent>
            </Card>
          </motion.div>

          {/* History */}
          <motion.div variants={item}>
            <h2 className="font-heading text-2xl font-bold mb-6">Historique de vos analyses cutanées</h2>
            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Image</TableHead>
                    <TableHead>Résultat</TableHead>
                    <TableHead>Confiance IA</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {patient.scans.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                        Aucune analyse pour le moment. Commencez votre première analyse.
                      </TableCell>
                    </TableRow>
                  ) : (
                    patient.scans.map((scan) => (
                      <TableRow key={scan.id}>
                        <TableCell className="font-medium">
                          {formatDate(scan.date_analyse)}
                        </TableCell>
                        <TableCell>
                          <div className="h-10 w-10 bg-muted rounded-md overflow-hidden flex items-center justify-center">
                            {/* Will be replaced by real image later */}
                            <Activity className="h-4 w-4 text-muted-foreground" />
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={scan.prediction === 'Bénin' ? 'default' : 'destructive'}>
                            {scan.prediction}
                          </Badge>
                        </TableCell>
                        <TableCell className="w-[200px]">
                          <div className="flex items-center gap-2">
                            <Progress value={scan.confidence * 100} className="h-2" />
                            <span className="text-xs font-mono">{(scan.confidence * 100).toFixed(1)}%</span>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </Card>
          </motion.div>

        </motion.div>
      </main>
    </div>
  );
}
