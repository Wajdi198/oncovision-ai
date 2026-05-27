'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ShieldCheck, Zap, Activity, ChevronRight, Stethoscope } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';

export default function Home() {
  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Navbar */}
      <header className="px-6 py-4 flex items-center justify-between border-b border-border/40 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-2 text-primary">
          <Stethoscope className="h-6 w-6" />
          <span className="font-heading font-bold text-xl tracking-tight text-foreground">OncoVision AI</span>
        </div>
        <nav className="flex gap-4">
          <Link href="/login" className={buttonVariants({ variant: "ghost" })}>
            Se connecter
          </Link>
          <Link href="/signup" className={buttonVariants({ className: "rounded-full shadow-lg shadow-primary/20" })}>
            S'inscrire
          </Link>
        </nav>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative px-6 py-24 md:py-32 overflow-hidden flex flex-col items-center text-center">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background -z-10" />
          
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeIn}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary mb-8 border border-primary/20 text-sm font-medium"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            IA Médicale de Nouvelle Génération
          </motion.div>

          <motion.h1
            initial="hidden"
            animate="visible"
            variants={fadeIn}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="font-heading text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight max-w-4xl mb-6 text-foreground"
          >
            Détection du cancer de la peau <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-emerald-400">assistée par IA</span>
          </motion.h1>

          <motion.p
            initial="hidden"
            animate="visible"
            variants={fadeIn}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-muted-foreground text-lg md:text-xl max-w-2xl mb-10 font-sans"
          >
            Une plateforme professionnelle, sécurisée et rapide permettant aux patients d'obtenir une analyse instantanée de leurs images dermatoscopiques de lésions cutanées.
          </motion.p>

          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeIn}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto"
          >
            <Link href="/signup" className={buttonVariants({ size: "lg", className: "rounded-full shadow-lg shadow-primary/25 group" })}>
              Commencer l'analyse
              <ChevronRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link href="/login" className={buttonVariants({ size: "lg", variant: "outline", className: "rounded-full" })}>
              Accéder à mon espace
            </Link>
          </motion.div>
        </section>

        {/* Features Section */}
        <section className="px-6 py-24 bg-card/50 border-y border-border/40">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="font-heading text-3xl font-bold mb-4">Pourquoi choisir OncoVision AI ?</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">Notre technologie combine les dernières avancées en apprentissage profond avec une interface pensée pour le patient.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  icon: <Activity className="h-6 w-6 text-primary" />,
                  title: "Haute Précision",
                  description: "Notre modèle d'intelligence artificielle a été entraîné sur des milliers d'images dermatoscopiques de lésions cutanées pour une fiabilité maximale."
                },
                {
                  icon: <Zap className="h-6 w-6 text-primary" />,
                  title: "Analyse Instantanée",
                  description: "Obtenez un résultat indicatif en quelques secondes après le téléchargement de votre examen."
                },
                {
                  icon: <ShieldCheck className="h-6 w-6 text-primary" />,
                  title: "100% Sécurisé",
                  description: "Vos données médicales sont chiffrées et stockées de manière sécurisée. Vous seul y avez accès."
                }
              ].map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="bg-background border border-border/50 p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                    {feature.icon}
                  </div>
                  <h3 className="font-bold text-xl mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="px-6 py-8 border-t border-border/40 text-center text-muted-foreground text-sm flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-2">
          <Stethoscope className="h-4 w-4" />
          <span className="font-heading font-medium text-foreground">OncoVision AI</span>
        </div>
        <p>© 2026 OncoVision AI. Tous droits réservés.</p>
        <p className="text-xs max-w-xs text-left">
          Avertissement: Les résultats fournis par l'IA sont indicatifs et ne remplacent en aucun cas un avis médical professionnel.
        </p>
      </footer>
    </div>
  );
}
