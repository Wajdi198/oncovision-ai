'use client';

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadCloud, FileImage, X, AlertCircle, Loader2, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { uploadAndAnalyzeScan } from '@/app/actions/scan';
import { useRouter } from 'next/navigation';

export default function ScanUploadClient() {
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [status, setStatus] = useState<'idle' | 'uploading' | 'analyzing' | 'done'>('idle');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFileSelect(e.target.files[0]);
    }
  };

  const handleFileSelect = (selectedFile: File) => {
    const validTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    if (!validTypes.includes(selectedFile.type)) {
      toast.error('Format de fichier non supporté. Veuillez utiliser PNG ou JPG.');
      return;
    }
    
    if (selectedFile.size > 10 * 1024 * 1024) {
      toast.error('Le fichier est trop volumineux (Max 10 MB).');
      return;
    }
    
    setFile(selectedFile);
  };

  const startAnalysis = async () => {
    if (!file) return;
    
    setStatus('uploading');
    
    const formData = new FormData();
    formData.append('file', file);
    
    // Simulating steps for UI feedback
    setTimeout(() => {
      if (status !== 'done') setStatus('analyzing');
    }, 1500);

    const result = await uploadAndAnalyzeScan(formData);
    
    if (result.error) {
      toast.error(result.error);
      setStatus('idle');
    } else if (result.scanId) {
      setStatus('done');
      // Redirect to the result page
      router.push(`/scan/${result.scanId}`);
    }
  };

  return (
    <div className="flex-1 p-6 md:p-12 max-w-5xl mx-auto w-full">
      <div className="mb-10">
        <h1 className="font-heading text-3xl md:text-4xl font-bold mb-2">Nouvelle Analyse Cutanée</h1>
        <p className="text-muted-foreground text-lg">Téléversez une image dermatoscopique de lésion cutanée pour analyse par IA</p>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          <Card className={`border-2 border-dashed transition-all duration-200 ${isDragging ? 'border-primary bg-primary/5' : 'border-border'} ${status !== 'idle' ? 'opacity-50 pointer-events-none' : ''}`}>
            <CardContent className="p-0">
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept="image/png, image/jpeg, image/jpg"
                onChange={handleFileInput}
              />
              
              <AnimatePresence mode="wait">
                {!file ? (
                  <motion.div
                    key="upload-zone"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center justify-center py-20 px-6 text-center cursor-pointer min-h-[400px]"
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <div className="h-16 w-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-6">
                      <UploadCloud className="h-8 w-8" />
                    </div>
                    <h3 className="text-xl font-bold mb-2">Glissez votre image ici ou cliquez pour parcourir</h3>
                    <p className="text-muted-foreground mb-6">PNG, JPG, JPEG &middot; Max 10 MB</p>
                    <Button variant="outline">Sélectionner un fichier</Button>
                  </motion.div>
                ) : (
                  <motion.div
                    key="file-preview"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center justify-center py-10 px-6 min-h-[400px]"
                  >
                    <div className="relative w-full max-w-[400px] aspect-square rounded-lg overflow-hidden border border-border bg-black/5 mb-6 group">
                      {/* Using object URL for preview */}
                      <img 
                        src={URL.createObjectURL(file)} 
                        alt="Preview" 
                        className="w-full h-full object-contain"
                      />
                      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button size="icon" variant="destructive" className="h-8 w-8 rounded-full shadow-lg" onClick={(e) => { e.stopPropagation(); setFile(null); }}>
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3 mb-8 bg-card border border-border p-3 rounded-lg w-full max-w-[400px]">
                      <div className="h-10 w-10 bg-primary/10 text-primary rounded flex items-center justify-center shrink-0">
                        <FileImage className="h-5 w-5" />
                      </div>
                      <div className="flex-1 overflow-hidden">
                        <p className="text-sm font-medium truncate">{file.name}</p>
                        <p className="text-xs text-muted-foreground">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                      </div>
                      <Button variant="ghost" size="sm" onClick={() => setFile(null)}>Changer</Button>
                    </div>

                    <Button 
                      size="lg" 
                      className="w-full max-w-[400px] rounded-full shadow-lg shadow-primary/20 text-md"
                      onClick={startAnalysis}
                      disabled={status !== 'idle'}
                    >
                      Lancer l'analyse
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card className="bg-card/50">
            <CardContent className="p-6">
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-primary" />
                Information
              </h3>
              <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
                Ce résultat est généré par une intelligence artificielle à des fins indicatives. Il ne remplace en aucun cas une consultation médicale professionnelle.
              </p>
              
              {status !== 'idle' && (
                <div className="space-y-4 mt-8 pt-8 border-t border-border">
                  <h4 className="font-medium flex items-center gap-2">
                    {status === 'uploading' && <Loader2 className="h-4 w-4 animate-spin text-primary" />}
                    {status === 'analyzing' && <Loader2 className="h-4 w-4 animate-spin text-primary" />}
                    {status === 'done' && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                    Analyse en cours...
                  </h4>
                  
                  <div className="space-y-3">
                    <div className="flex flex-col gap-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-foreground font-medium">Préparation de l'image</span>
                        <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                      </div>
                      <Progress value={100} className="h-1" />
                    </div>
                    
                    <div className="flex flex-col gap-1">
                      <div className="flex justify-between text-xs">
                        <span className={status === 'analyzing' || status === 'done' ? 'text-foreground font-medium' : 'text-muted-foreground'}>Analyse par le réseau de neurones</span>
                        {status === 'done' && <CheckCircle2 className="h-3 w-3 text-emerald-500" />}
                      </div>
                      <Progress value={status === 'uploading' ? 30 : status === 'analyzing' ? 75 : 100} className={`h-1 ${status === 'uploading' && 'animate-pulse'}`} />
                    </div>
                    
                    <div className="flex flex-col gap-1">
                      <div className="flex justify-between text-xs">
                        <span className={status === 'done' ? 'text-foreground font-medium' : 'text-muted-foreground'}>Génération du rapport</span>
                        {status === 'done' && <CheckCircle2 className="h-3 w-3 text-emerald-500" />}
                      </div>
                      <Progress value={status === 'done' ? 100 : 0} className="h-1" />
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
