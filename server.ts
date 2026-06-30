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
