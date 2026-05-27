# OncoVision AI - Detection du Cancer de la Peau assistee par IA

Application web medicale full-stack permettant la detection automatique de lesions cutanees (benignes / malignes) a partir d images dermatoscopiques, grace a un modele d apprentissage profond.

Projet individuel - Ecole Nationale des Sciences et Technologies Avancees (ENSTA), Borj Cedria.

## Description

OncoVision AI permet aux patients de :
- Creer un compte securise et se connecter
- Televerser une image dermatoscopique d une lesion cutanee
- Recevoir une prediction instantanee (benin / malin) avec un pourcentage de confiance
- Consulter l historique de leurs analyses

Chaque patient recoit un identifiant unique. Toutes les donnees sont stockees de maniere securisee dans une base de donnees.

## Apercu de l application

### Page d accueil
![Landing Page](screenshots/landing.png)

### Inscription
![Inscription](screenshots/signup.png)

### Connexion
![Connexion](screenshots/login.png)

### Tableau de bord
![Dashboard](screenshots/dashboard.png)

### Analyse d une image
![Analyse](screenshots/scan.png)

### Resultat de la prediction
![Resultat](screenshots/result.png)

## Technologies utilisees

### Frontend
- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS + shadcn/ui
- Framer Motion

### Backend IA
- Flask (Python)
- TensorFlow / Keras
- Pillow + NumPy

### Base de donnees et Authentification
- Supabase (PostgreSQL, Auth, Storage)
- Row Level Security (RLS)

### Modele d IA
- Reseau de neurones convolutif base sur MobileNetV2 (apprentissage par transfert)
- Entraine sur des images dermatoscopiques de lesions cutanees
- Classification binaire : benin / malin

## Fonctionnalites

- Inscription et connexion securisees des patients
- Identifiant unique genere automatiquement
- Televersement d images dermatoscopiques
- Prediction par IA en temps reel
- Tableau de bord personnalise avec statistiques
- Historique complet des analyses
- Stockage securise des images et des resultats

## Architecture

Le projet est compose de deux parties :
- frontend/ : application web Next.js (port 3000)
- backend/  : serveur de prediction Flask avec le modele IA (port 5000)

## Installation et lancement

### Prerequis
- Node.js 18+
- Python 3.11
- Un projet Supabase configure

### Backend IA (Flask)

cd backend
python -m venv venv
venv\Scripts\activate
pip install flask flask-cors tensorflow pillow numpy
python app.py

Le backend demarre sur http://localhost:5000

### Frontend (Next.js)

Dans un second terminal :

cd frontend
npm install
npm run dev

Le site est accessible sur http://localhost:3000

### Variables d environnement

Creer un fichier frontend/.env.local :

NEXT_PUBLIC_SUPABASE_URL=votre_url_supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=votre_cle_publique
BACKEND_URL=http://localhost:5000

Les deux serveurs doivent tourner en meme temps.

## Avertissement

Cette application a ete developpee dans un cadre academique. Les predictions generees par le modele d IA sont indicatives et ne remplacent en aucun cas un diagnostic ou une consultation medicale professionnelle.

## Auteur

Wajdi Belam - Eleve ingenieur, ENSTA Borj Cedria
Classe 1TA1 - Annee universitaire 2025-2026
