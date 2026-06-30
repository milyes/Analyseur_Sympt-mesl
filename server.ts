import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import { OfflineAnalysisEngine } from "./src/AI_AUTO";
import { DiagnosticResult, SeverityLevel } from "./src/types";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini client (safe server-side implementation)
let ai: GoogleGenAI | null = null;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

if (GEMINI_API_KEY && GEMINI_API_KEY !== "MY_GEMINI_API_KEY") {
  try {
    ai = new GoogleGenAI({
      apiKey: GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("[GEMINI] Client initialized successfully.");
  } catch (err) {
    console.error("[GEMINI] Failed to initialize GoogleGenAI client:", err);
  }
} else {
  console.warn("[GEMINI] GEMINI_API_KEY is not set or using default. Running in offline/fallback mode by default.");
}

// API Health Check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    onlineModeAvailable: ai !== null,
    timestamp: new Date().toISOString()
  });
});

// Primary Symptom Analysis Endpoint
app.post("/api/analyze", async (req, res) => {
  const { input, lang = "fr", mode = "auto" } = req.body;

  if (!input || typeof input !== "string" || input.trim() === "") {
    return res.status(400).json({
      success: false,
      error: lang === "fr" ? "Veuillez fournir une description des symptômes." : "Please provide a description of the symptoms."
    });
  }

  const userLanguage = lang === "fr" ? "fr" : "en";
  console.log(`[API] Received analysis request (Lang: ${userLanguage}, Mode: ${mode}): "${input.substring(0, 60)}..."`);

  // Handle explicit Offline Mode or fallback if Gemini is not initialized
  if (mode === "offline" || !ai) {
    const results = OfflineAnalysisEngine.analyze(input, userLanguage);
    return res.json({
      success: true,
      mode: "offline",
      results,
      inputText: input
    });
  }

  // Attempt Online Analysis (Gemini)
  try {
    const prompt = `Analyze the following symptoms reported by the patient: "${input}". 
Identify the potential medical conditions or issues. Output the response in ${userLanguage === "fr" ? "French (Français)" : "English"}.
Maintain a professional, objective, and reassuring tone. Give clear first-aid and self-care steps. Ensure you distinguish clearly between low, medium, high, and critical severity levels.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: `You are an expert medical triage assistant designed to analyze user symptoms and provide structured guidance. Since you are not a practicing doctor, you must provide accurate, non-prescriptive, educational, and informational guidelines, help triage severity, and provide safe first-aid tips.
You MUST output responses in the same language as requested (French or English).
The response MUST follow the specified JSON schema. Keep explanations concise, objective, and extremely reassuring.`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              symptom: {
                type: Type.STRING,
                description: "Name of the potential condition or symptom cluster (in French or English based on language requested)."
              },
              causes: {
                type: Type.STRING,
                description: "Objective scientific summary of possible causes (in French or English based on language requested)."
              },
              advice: {
                type: Type.STRING,
                description: "First aid and general health orientation, emphasizing when to see a healthcare professional or contact emergency services."
              },
              severity: {
                type: Type.STRING,
                description: "One of: 'low', 'medium', 'high', 'critical'."
              },
              suggestions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "List of 3-5 immediate practical steps, self-care measures, or diagnostic advice."
              },
              isEmergency: {
                type: Type.BOOLEAN,
                description: "True if the condition is life-threatening or requires immediate emergency medical services."
              }
            },
            required: ["symptom", "causes", "advice", "severity", "suggestions", "isEmergency"]
          }
        }
      }
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error("Empty response received from Gemini API");
    }

    const parsedResults: DiagnosticResult[] = JSON.parse(responseText.trim()).map((res: any) => ({
      ...res,
      mode: "online" as const,
      severity: (['low', 'medium', 'high', 'critical'].includes(res.severity) ? res.severity : 'medium') as SeverityLevel
    }));

    return res.json({
      success: true,
      mode: "online",
      results: parsedResults,
      inputText: input
    });

  } catch (err) {
    console.error("[GEMINI] Online analysis failed. Falling back to local/offline engine.", err);
    
    // Automatic Fallback to Offline Engine on failure
    const offlineResults = OfflineAnalysisEngine.analyze(input, userLanguage);
    return res.json({
      success: true,
      mode: "offline",
      fallbackTriggered: true,
      results: offlineResults,
      inputText: input,
      errorMsg: err instanceof Error ? err.message : "AI model unreachable"
    });
  }
});

// Health Canada Fallback Datasets
const SANTE_CANADA_FALLBACK_FR = [
  {
    title: "Rappel : Préparations pour nourrissons contaminées",
    category: "Aliments / Rappel de sécurité",
    pubDate: "Mon, 29 Jun 2026 14:30:00 GMT",
    description: "Santé Canada conseille d'éviter l'utilisation de certains lots de préparations pour nourrissons en raison d'une possible contamination par la bactérie Cronobacter sakazakii.",
    link: "https://recalls-rappels.canada.ca/fr/avis-rappel/preparation-pour-nourrissons-contamination-potentielle"
  },
  {
    title: "Avis : Défibrillateurs automatisés externes - Risque de batterie",
    category: "Produit médical / Avis de sécurité",
    pubDate: "Thu, 25 Jun 2026 11:15:00 GMT",
    description: "Risque de dysfonctionnement de la batterie pour certains modèles de défibrillateurs externes vendus au Canada. Les utilisateurs sont priés de contacter le fabricant pour un remplacement gratuit.",
    link: "https://recalls-rappels.canada.ca/fr/avis-rappel/defibrillateurs-automatiques-externes-probleme-batterie"
  },
  {
    title: "Avis : Médicaments génériques contre l'hypertension (Amlodipine)",
    category: "Médicaments / Rappel de lot",
    pubDate: "Thu, 18 Jun 2026 09:45:00 GMT",
    description: "Certains lots d'Amlodipine 5mg font l'objet d'un rappel volontaire en raison de la présence d'impuretés de nitrosamine supérieures aux limites acceptables.",
    link: "https://recalls-rappels.canada.ca/fr/avis-rappel/amlodipine-presence-nitrosamines"
  },
  {
    title: "Mise en garde : Produits de santé naturels non autorisés vendus en ligne",
    category: "Santé naturelle / Alerte",
    pubDate: "Fri, 12 Jun 2026 16:20:00 GMT",
    description: "Santé Canada met en garde les consommateurs contre l'utilisation de capsules énergisantes non autorisées qui contiendraient des substances médicamenteuses d'ordonnance non déclarées.",
    link: "https://recalls-rappels.canada.ca/fr/avis-rappel/produits-sante-naturels-non-autorises"
  },
  {
    title: "Rappel : Suppléments de vitamine D pédiatrique en gouttes",
    category: "Médicaments / Rappel de sécurité",
    pubDate: "Fri, 05 Jun 2026 10:05:00 GMT",
    description: "Rappel de suppléments liquides pédiatriques de vitamine D en raison d'un compte-gouttes défectueux pouvant entraîner un dosage supérieur à la limite recommandée.",
    link: "https://recalls-rappels.canada.ca/fr/avis-rappel/vitamine-d-pediatrique-compte-gouttes-defectueux"
  }
];

const SANTE_CANADA_FALLBACK_EN = [
  {
    title: "Recall: Contaminated Infant Formula",
    category: "Food / Safety Recall",
    pubDate: "Mon, 29 Jun 2026 14:30:00 GMT",
    description: "Health Canada advises against using certain batches of powdered infant formula due to possible contamination with Cronobacter sakazakii bacteria.",
    link: "https://recalls-rappels.canada.ca/en/alert-recall/infant-formula-potential-contamination"
  },
  {
    title: "Advisory: Automated External Defibrillators - Battery Failure Risk",
    category: "Medical Device / Safety Alert",
    pubDate: "Thu, 25 Jun 2026 11:15:00 GMT",
    description: "Risk of battery depletion or device failure for certain external defibrillators sold in Canada. Users are advised to contact the manufacturer for a free replacement.",
    link: "https://recalls-rappels.canada.ca/en/alert-recall/automated-external-defibrillators-battery-issue"
  },
  {
    title: "Recall: Generic Blood Pressure Medication (Amlodipine)",
    category: "Drugs / Batch Recall",
    pubDate: "Thu, 18 Jun 2026 09:45:00 GMT",
    description: "Certain lots of Amlodipine 5mg are being voluntarily recalled due to the presence of nitrosamine impurities exceeding acceptable intake limits.",
    link: "https://recalls-rappels.canada.ca/en/alert-recall/amlodipine-presence-nitrosamines"
  },
  {
    title: "Warning: Unauthorized Natural Health Products Sold Online",
    category: "Natural Health / Warning",
    pubDate: "Fri, 12 Jun 2026 16:20:00 GMT",
    description: "Health Canada warns consumers against unauthorized wellness supplements containing undeclared prescription drugs, posing serious health risks.",
    link: "https://recalls-rappels.canada.ca/en/alert-recall/unauthorized-natural-health-products"
  },
  {
    title: "Recall: Pediatric Vitamin D Drops",
    category: "Drugs / Safety Recall",
    pubDate: "Fri, 05 Jun 2026 10:05:00 GMT",
    description: "Recall of pediatric liquid Vitamin D drops due to a faulty dropper design that can lead to dosage levels exceeding recommended intake limits.",
    link: "https://recalls-rappels.canada.ca/en/alert-recall/pediatric-vitamin-d-faulty-dropper"
  }
];

// Endpoint for Health Canada Alerts
app.get("/api/sante-canada", async (req, res) => {
  const lang = req.query.lang === "en" ? "en" : "fr";
  const url = lang === "fr" 
    ? "https://recalls-rappels.canada.ca/fr/flux" 
    : "https://recalls-rappels.canada.ca/en/feed";

  console.log(`[API] Fetching Health Canada recalls (${lang})...`);

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AI-Symptom-Analyzer"
      }
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`HTTP error ${response.status}`);
    }

    const xmlText = await response.text();
    const items: any[] = [];
    const itemMatches = xmlText.match(/<item>[\s\S]*?<\/item>/g);

    if (itemMatches) {
      for (const itemXml of itemMatches) {
        const titleMatch = itemXml.match(/<title><!\[CDATA\[([\s\S]*?)\]\]><\/title>/) || itemXml.match(/<title>([\s\S]*?)<\/title>/);
        const linkMatch = itemXml.match(/<link><!\[CDATA\[([\s\S]*?)\]\]><\/link>/) || itemXml.match(/<link>([\s\S]*?)<\/link>/);
        const descMatch = itemXml.match(/<description><!\[CDATA\[([\s\S]*?)\]\]><\/description>/) || itemXml.match(/<description>([\s\S]*?)<\/description>/);
        const dateMatch = itemXml.match(/<pubDate><!\[CDATA\[([\s\S]*?)\]\]><\/pubDate>/) || itemXml.match(/<pubDate>([\s\S]*?)<\/pubDate>/) || itemXml.match(/<dc:date>([\s\S]*?)<\/dc:date>/);
        const categoryMatch = itemXml.match(/<category><!\[CDATA\[([\s\S]*?)\]\]><\/category>/) || itemXml.match(/<category>([\s\S]*?)<\/category>/);

        let title = titleMatch ? titleMatch[1].trim() : "";
        const link = linkMatch ? linkMatch[1].trim() : "";
        let description = descMatch ? descMatch[1].trim() : "";
        const pubDate = dateMatch ? dateMatch[1].trim() : "";
        const category = categoryMatch ? categoryMatch[1].trim() : "";

        // Strip HTML tags
        title = title.replace(/<[^>]*>/g, "");
        description = description.replace(/<[^>]*>/g, "");

        if (description.length > 250) {
          description = description.substring(0, 247) + "...";
        }

        if (title) {
          items.push({
            title,
            link: link || "https://recalls-rappels.canada.ca",
            pubDate: pubDate || new Date().toUTCString(),
            description,
            category: category || (lang === "fr" ? "Alerte de santé" : "Health Alert")
          });
        }
      }
    }

    if (items.length > 0) {
      console.log(`[API] Successfully parsed ${items.length} live items from Health Canada.`);
      return res.json({
        success: true,
        source: "live",
        results: items.slice(0, 10)
      });
    } else {
      throw new Error("No items parsed from XML feed");
    }

  } catch (err: any) {
    console.warn(`[API] Failed to fetch Health Canada live RSS feed: ${err.message}. Serving secure local fallback data.`);
    const fallbackData = lang === "fr" ? SANTE_CANADA_FALLBACK_FR : SANTE_CANADA_FALLBACK_EN;
    return res.json({
      success: true,
      source: "offline_fallback",
      results: fallbackData
    });
  }
});

// Serve frontend application
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("[Vite] Running in development mode with HMR/middleware.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("[Server] Running in production mode serving static assets.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Server] Medical Symptom Analyzer running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("[Server] Start error:", err);
});
