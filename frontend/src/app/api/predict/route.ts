import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { imageUrl } = await request.json();
    console.log("[api/predict] Requête reçue avec l'URL de l'image :", imageUrl);

    if (!imageUrl) {
      console.warn("[api/predict] L'URL de l'image est manquante dans la requête.");
      return NextResponse.json({ error: "L'URL de l'image est manquante." }, { status: 400 });
    }

    // 1. Fetch image from Supabase Storage
    console.log("[api/predict] Téléchargement de l'image depuis Supabase Storage...");
    const imageResponse = await fetch(imageUrl);
    if (!imageResponse.ok) {
      console.error(`[api/predict] Échec du téléchargement de l'image. Status HTTP: ${imageResponse.status}`);
      return NextResponse.json(
        { error: "Impossible de récupérer l'image depuis l'URL de stockage fournie." },
        { status: 400 }
      );
    }
    const blob = await imageResponse.blob();
    console.log(`[api/predict] Image téléchargée avec succès. Taille : ${blob.size} octets`);

    // 2. Prepare FormData to send to Flask
    const formData = new FormData();
    formData.append('image', blob, 'scan.jpg');

    const backendUrl = process.env.BACKEND_URL || 'http://localhost:5000';
    console.log(`[api/predict] Envoi de l'image au backend Flask : ${backendUrl}/predict`);

    // 3. Setup timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 seconds timeout

    try {
      const backendResponse = await fetch(`${backendUrl}/predict`, {
        method: 'POST',
        body: formData,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      const responseText = await backendResponse.text();
      console.log("[api/predict] Réponse brute reçue du backend Flask :", responseText);

      let data;
      try {
        data = JSON.parse(responseText);
      } catch {
        console.error("[api/predict] Format de réponse non JSON du backend Flask :", responseText);
        return NextResponse.json(
          { error: "Le serveur d'analyse a retourné une réponse invalide." },
          { status: 502 }
        );
      }

      if (!backendResponse.ok) {
        console.error(`[api/predict] Le backend Flask a retourné une erreur HTTP ${backendResponse.status} :`, data);
        return NextResponse.json(
          { error: data?.error || "Erreur lors de la prédiction par le serveur Flask." },
          { status: backendResponse.status }
        );
      }

      // Convert "Benin" to "Bénin" for UI/Database consistency
      let prediction = data.prediction;
      if (prediction === 'Benin') {
        prediction = 'Bénin';
      }

      console.log(`[api/predict] Prédiction traitée avec succès : ${prediction} (Confiance: ${data.confidence})`);

      return NextResponse.json({
        prediction,
        confidence: data.confidence,
        raw_value: data.raw_value,
      });
    } catch (error: unknown) {
      clearTimeout(timeoutId);

      if (error instanceof Error && error.name === 'AbortError') {
        console.error("[api/predict] Requête expirée après 30 secondes (Timeout)");
        return NextResponse.json(
          { error: "Le serveur d'analyse IA a mis trop de temps à répondre (timeout de 30 secondes)." },
          { status: 504 }
        );
      }

      console.error("[api/predict] Erreur de connexion au backend Flask:", error);
      return NextResponse.json(
        { error: "Le serveur d'analyse IA est injoignable. Veuillez vous assurer que le service est démarré." },
        { status: 503 }
      );
    }
  } catch (error) {
    console.error("[api/predict] Erreur interne dans la route d'analyse:", error);
    return NextResponse.json({ error: "Une erreur interne est survenue lors de l'analyse." }, { status: 500 });
  }
}
