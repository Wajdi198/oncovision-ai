'use client';

import { LogOut, Stethoscope } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { signOutAction } from '@/app/actions/auth';
import Link from 'next/link';

export function DashboardHeader({ prenom, nom, breadcrumb }: { prenom?: string, nom?: string, breadcrumb?: string }) {
  return (
    <header className="px-6 py-4 flex items-center justify-between border-b border-border/40 backdrop-blur-md sticky top-0 z-50 bg-background/80">
      <div className="flex items-center gap-4">
        <Link href="/dashboard" className="flex items-center gap-2 text-primary hover:opacity-80 transition-opacity">
          <Stethoscope className="h-6 w-6" />
          <span className="font-heading font-bold text-xl tracking-tight text-foreground hidden sm:inline-block">OncoVision AI</span>
        </Link>
        {breadcrumb && (
          <div className="flex items-center text-sm text-muted-foreground">
            <span className="mx-2">/</span>
            <span>{breadcrumb}</span>
          </div>
        )}
      </div>
      <div className="flex items-center gap-4">
        {(prenom || nom) && (
          <span className="text-sm font-medium hidden sm:inline-block">
            {prenom} {nom}
          </span>
        )}
        <form action={signOutAction}>
          <Button variant="ghost" size="sm" type="submit" className="text-muted-foreground hover:text-destructive">
            <LogOut className="h-4 w-4 mr-2" />
            Déconnexion
          </Button>
        </form>
      </div>
    </header>
  );
}
