import React, { useState, useEffect } from "react";
import { 
  Activity, 
  AlertTriangle, 
  BookOpen, 
  Brain, 
  Check, 
  CheckCircle2, 
  Clock, 
  FileText, 
  Globe, 
  HeartPulse, 
  History, 
  Info, 
  Layers, 
  LifeBuoy, 
  PhoneCall, 
  RefreshCw, 
  Search, 
  ShieldAlert, 
  Sparkles, 
  Trash2, 
  User, 
  Wifi, 
  WifiOff,
  Printer 
} from "lucide-react";
import { DiagnosticResult, SeverityLevel } from "./types";
import { MEDICAL_DATABASE } from "./data/medicalDb";
import { jsPDF } from "jspdf";

export default function App() {
  // Localization
  const [lang, setLang] = useState<"fr" | "en">("fr");
  
  // App States
  const [inputText, setInputText] = useState("");
  const [analysisMode, setAnalysisMode] = useState<"auto" | "online" | "offline">("auto");
  const [loading, setLoading] = useState(false);
  const [currentResults, setCurrentResults] = useState<DiagnosticResult[] | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  // App health state (API connectivity)
  const [isApiHealthy, setIsApiHealthy] = useState<boolean | null>(null);
  const [checkingHealth, setCheckingHealth] = useState(false);

  // Search/Filter state for offline DB browser
  const [dbSearchQuery, setDbSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"analyze" | "database" | "history" | "sante-canada">("analyze");

  // Health Canada Updates States
  const [santeCanadaAlerts, setSanteCanadaAlerts] = useState<Array<{
    title: string;
    link: string;
    pubDate: string;
    description: string;
    category?: string;
  }>>([]);
  const [santeCanadaLoading, setSanteCanadaLoading] = useState(false);
  const [santeCanadaError, setSanteCanadaError] = useState<string | null>(null);
  const [santeCanadaSource, setSanteCanadaSource] = useState<"live" | "offline_fallback" | null>(null);
  const [santeCanadaSearchQuery, setSanteCanadaSearchQuery] = useState("");

  // History state saved in localstorage
  const [history, setHistory] = useState<Array<{
    id: string;
    timestamp: string;
    inputText: string;
    results: DiagnosticResult[];
    mode: "online" | "offline";
  }>>([]);

  // Self-care checked checklist item state
  const [checkedSuggestions, setCheckedSuggestions] = useState<Record<string, boolean>>({});

  // Translation helpers
  const t = {
    fr: {
      title: "Analyseur de Symptômes",
      subtitle: "Triage médical intelligent par IA & Base locale hors-ligne",
      placeholder: "Décrivez en détail comment vous vous sentez (ex: J'ai une forte fièvre, des courbatures et des frissons depuis hier)...",
      btnAnalyze: "Lancer l'Analyse",
      btnAnalyzing: "Analyse en cours...",
      emergencyTitle: "⚠️ Ligne d'Urgence Médicale",
      emergencyDesc: "Si vous ou un proche présentez des symptômes graves comme une douleur thoracique intense, une perte de parole ou une paralysie, n'attendez pas et appelez immédiatement les secours.",
      callEmergency: "Appeler le SAMU (15 / 112)",
      modeLabel: "Mode d'Analyse",
      modeAuto: "Auto (Recommandé)",
      modeAutoDesc: "Utilise l'IA en ligne (Gemini) avec basculement automatique hors-ligne en cas de panne.",
      modeOnline: "En ligne (IA)",
      modeOnlineDesc: "Analyse avancée par intelligence artificielle (Gemini 3.5).",
      modeOffline: "Hors-ligne uniquement",
      modeOfflineDesc: "Recherche stricte de mots-clés dans la base de données locale sécurisée.",
      apiStatus: "Statut API",
      apiOnline: "Service IA Connecté",
      apiOffline: "Hors-ligne / IA Indisponible",
      quickStart: "Suggestions de test rapide",
      tabAnalyze: "Analyse de Symptômes",
      tabDatabase: "Base Médicale Locale",
      tabHistory: "Historique",
      noHistory: "Aucun diagnostic dans l'historique pour le moment.",
      clearHistory: "Effacer l'historique",
      disclaimerTitle: "Avis de non-responsabilité médicale important",
      disclaimerText: "Cet outil est uniquement destiné à des fins éducatives et d'orientation d'urgence. Il ne remplace en aucun cas une consultation médicale, un diagnostic ou un traitement professionnel. Ne négligez jamais un avis médical et ne tardez pas à le rechercher en raison des informations fournies par cette application.",
      severity: "Niveau d'urgence :",
      causes: "Causes possibles",
      advice: "Conseils de premier secours",
      suggestions: "Plan d'action & Auto-soins",
      matchedKeywords: "Mots-clés locaux détectés :",
      badgeOnline: "Analyse IA",
      badgeOffline: "Analyse Locale",
      searchDbPlaceholder: "Rechercher une condition ou un symptôme dans la base locale...",
      low: "Bénin (Faible)",
      medium: "Modéré (Moyen)",
      high: "Élevé (Prise en charge conseillée)",
      critical: "CRITIQUE (Urgence Vitale)",
      noResults: "Aucun résultat trouvé pour votre recherche.",
      feedbackTitle: "Symptômes analysés avec succès",
      feedbackIntro: "Voici l'évaluation basée sur votre description :",
      localEntriesCount: "conditions médicales documentées hors-ligne",
      quickExampleFlu: "Forte fièvre et frissons",
      quickExampleHeart: "Douleur à la poitrine et au bras gauche",
      quickExampleStroke: "Visage engourdi et difficulté à parler",
      quickExampleMigraine: "Violent mal de tête",
      btnExportPdf: "Générer Rapport PDF",
      btnPrintReport: "Imprimer le rapport",
      pdfTitle: "Rapport de Triage Symptomes",
      pdfSubtitle: "Genere par Analyseur de Symptomes IA",
      pdfDate: "Date d'analyse :",
      pdfSymptomsLabel: "Symptomes Saisis :",
      pdfConditionLabel: "Condition Potentielle :",
      pdfSeverityLabel: "Niveau d'urgence :",
      pdfCausesLabel: "Causes Possibles :",
      pdfAdviceLabel: "Conseils de Premier Secours :",
      pdfSuggestionsLabel: "Recommandations / Auto-soins :",
      pdfDisclaimerTitle: "Avis de Non-Responsabilite :",
      pdfDisclaimerText: "Ce rapport est genere a titre purement indicatif et educatif. Il ne remplace en aucun cas une consultation medicale, un diagnostic ou un traitement professionnel.",
      tabSanteCanada: "Santé Canada",
      santeCanadaTitle: "Mises à jour & Rappels Santé Canada",
      santeCanadaDesc: "Consultez en temps réel les avis de santé publique, rappels de sécurité, de produits de santé et d'aliments diffusés officiellement par le gouvernement du Canada.",
      santeCanadaAlertSource: "Source des alertes :",
      santeCanadaAlertSourceLive: "Flux de données officiel en direct (RSS)",
      santeCanadaAlertSourceOffline: "Base de données locale sécurisée (Hors-ligne)",
      santeCanadaSearchPlaceholder: "Filtrer les alertes canadiennes...",
      santeCanadaEmpty: "Aucune mise à jour trouvée correspondant à vos critères.",
      santeCanadaLearnMore: "Consulter la fiche officielle de Santé Canada",
      santeCanadaRefresh: "Actualiser les alertes",
      santeCanadaLastUpdated: "Dernière mise à jour :",
    },
    en: {
      title: "Symptom Analyzer",
      subtitle: "Intelligent Medical Triage via AI & Offline Local Database",
      placeholder: "Describe in detail how you feel (e.g., I have a high fever, body aches and chills since yesterday)...",
      btnAnalyze: "Start Analysis",
      btnAnalyzing: "Analyzing...",
      emergencyTitle: "⚠️ Emergency Medical Line",
      emergencyDesc: "If you or someone nearby is experiencing critical symptoms like crushing chest pain, speech loss, or paralysis, do not wait. Call emergency services immediately.",
      callEmergency: "Call Emergency Services (911 / 112)",
      modeLabel: "Analysis Mode",
      modeAuto: "Auto (Recommended)",
      modeAutoDesc: "Uses online AI (Gemini) with automatic offline fallback if offline or API is down.",
      modeOnline: "Online (AI)",
      modeOnlineDesc: "Advanced symptom understanding powered by Gemini 3.5.",
      modeOffline: "Offline Only",
      modeOfflineDesc: "Strict keyword search inside the secure local database.",
      apiStatus: "API Status",
      apiOnline: "AI Service Connected",
      apiOffline: "Offline / AI Unavailable",
      quickStart: "Quick test suggestions",
      tabAnalyze: "Analyze Symptoms",
      tabDatabase: "Local Medical Database",
      tabHistory: "Diagnostic History",
      noHistory: "No diagnostic history available yet.",
      clearHistory: "Clear History",
      disclaimerTitle: "Important Medical Disclaimer",
      disclaimerText: "This tool is provided for educational and triage orientation purposes only. It does not constitute professional medical advice, diagnosis, or treatment. Never disregard or delay seeking professional medical assistance due to information provided here.",
      severity: "Severity Level:",
      causes: "Possible Causes",
      advice: "First-Aid & Orientation Advice",
      suggestions: "Action Plan & Self-care checklist",
      matchedKeywords: "Matched local keywords:",
      badgeOnline: "AI Analysis",
      badgeOffline: "Local Analysis",
      searchDbPlaceholder: "Search a condition or symptom in the local database...",
      low: "Mild (Low)",
      medium: "Moderate (Medium)",
      high: "High (Medical care advised)",
      critical: "CRITICAL (Immediate Emergency)",
      noResults: "No results matched your search.",
      feedbackTitle: "Symptoms Successfully Analyzed",
      feedbackIntro: "Here is the triage assessment based on your description:",
      localEntriesCount: "documented offline medical conditions",
      quickExampleFlu: "High fever and chills",
      quickExampleHeart: "Chest pain radiating to left arm",
      quickExampleStroke: "Numb face and trouble speaking",
      quickExampleMigraine: "Severe throbbing headache",
      btnExportPdf: "Export PDF Report",
      btnPrintReport: "Print Report",
      pdfTitle: "Symptom Triage Report",
      pdfSubtitle: "Generated by AI Symptom Analyzer",
      pdfDate: "Analysis Date:",
      pdfSymptomsLabel: "Symptom Description:",
      pdfConditionLabel: "Potential Condition:",
      pdfSeverityLabel: "Severity Level:",
      pdfCausesLabel: "Possible Causes:",
      pdfAdviceLabel: "First-Aid & Orientation:",
      pdfSuggestionsLabel: "Recommendations & Self-care:",
      pdfDisclaimerTitle: "Disclaimer:",
      pdfDisclaimerText: "This report is generated for educational and reference purposes only. It does not replace a professional medical consultation or clinical diagnostic.",
      tabSanteCanada: "Health Canada",
      santeCanadaTitle: "Health Canada Advisories & Recalls",
      santeCanadaDesc: "Stay updated with real-time public health advisories, medical device recalls, drug safety warnings, and food alerts officially issued by the Government of Canada.",
      santeCanadaAlertSource: "Alerts Source:",
      santeCanadaAlertSourceLive: "Official live RSS data stream",
      santeCanadaAlertSourceOffline: "Secure local offline backup",
      santeCanadaSearchPlaceholder: "Filter Canadian advisories...",
      santeCanadaEmpty: "No updates found matching your search criteria.",
      santeCanadaLearnMore: "View official Health Canada advisory",
      santeCanadaRefresh: "Refresh alerts",
      santeCanadaLastUpdated: "Last updated:",
    }
  };

  // Check API health on mount
  const checkHealth = async () => {
    setCheckingHealth(true);
    try {
      const res = await fetch("/api/health");
      if (res.ok) {
        const data = await res.json();
        setIsApiHealthy(data.onlineModeAvailable);
      } else {
        setIsApiHealthy(false);
      }
    } catch (err) {
      console.error("Health check failed:", err);
      setIsApiHealthy(false);
    } finally {
      setCheckingHealth(false);
    }
  };

  useEffect(() => {
    checkHealth();
    // Load local storage history
    const stored = localStorage.getItem("medical_triage_history");
    if (stored) {
      try {
        setHistory(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse local history", e);
      }
    }
  }, []);

  const fetchSanteCanadaAlerts = async (selectedLang: "fr" | "en") => {
    setSanteCanadaLoading(true);
    setSanteCanadaError(null);
    try {
      const res = await fetch(`/api/sante-canada?lang=${selectedLang}`);
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.results) {
          setSanteCanadaAlerts(data.results);
          setSanteCanadaSource(data.source);
        } else {
          throw new Error("Invalid response format");
        }
      } else {
        throw new Error(`Status ${res.status}`);
      }
    } catch (err: any) {
      console.error("Failed to fetch Health Canada alerts:", err);
      setSanteCanadaError(err.message || "Failed to fetch alerts");
    } finally {
      setSanteCanadaLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "sante-canada") {
      fetchSanteCanadaAlerts(lang);
    }
  }, [activeTab, lang]);

  const generatePDF = () => {
    if (!currentResults || currentResults.length === 0) return;

    try {
      const doc = new jsPDF();
      let y = 20;

      // Header Block
      doc.setFont("helvetica", "bold");
      doc.setFontSize(20);
      doc.setTextColor(30, 41, 59); // dark slate grey
      doc.text(t[lang].pdfTitle, 20, y);
      y += 8;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(100, 116, 139); // cool grey
      doc.text(`${t[lang].pdfSubtitle} | ${new Date().toLocaleString()}`, 20, y);
      y += 6;

      // Header Line
      doc.setDrawColor(226, 232, 240);
      doc.line(20, y, 190, y);
      y += 12;

      // Symptoms block
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(71, 85, 105);
      doc.text(t[lang].pdfSymptomsLabel, 20, y);
      y += 6;

      doc.setFont("helvetica", "italic");
      doc.setFontSize(10);
      doc.setTextColor(51, 65, 85);
      const splitInput = doc.splitTextToSize(`"${inputText}"`, 170);
      doc.text(splitInput, 20, y);
      y += (splitInput.length * 5) + 8;

      // Diagnostic findings
      currentResults.forEach((result, index) => {
        // Prevent overflow
        if (y > 240) {
          doc.addPage();
          y = 20;
        }

        // Section header with background
        doc.setFillColor(241, 245, 249);
        doc.rect(20, y - 5, 170, 8, "F");
        
        doc.setFont("helvetica", "bold");
        doc.setFontSize(11);
        doc.setTextColor(79, 70, 229); // indigo-600
        doc.text(`${index + 1}. ${result.symptom}`, 22, y);
        y += 8;

        // Severity
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.setTextColor(71, 85, 105);
        doc.text(t[lang].pdfSeverityLabel, 20, y);

        const severityStyle = getSeverityStyle(result.severity);
        doc.setTextColor(result.severity === "critical" || result.severity === "high" ? 220 : 71, result.severity === "critical" || result.severity === "high" ? 38 : 85, result.severity === "critical" || result.severity === "high" ? 38 : 105);
        doc.text(` ${severityStyle.label}`, 55, y);
        y += 8;

        // Causes
        doc.setFont("helvetica", "bold");
        doc.setTextColor(71, 85, 105);
        doc.text(t[lang].pdfCausesLabel, 20, y);
        y += 5;

        doc.setFont("helvetica", "normal");
        doc.setTextColor(30, 41, 59);
        const splitCauses = doc.splitTextToSize(result.causes, 170);
        doc.text(splitCauses, 20, y);
        y += (splitCauses.length * 5) + 6;

        // Advice
        if (y > 240) {
          doc.addPage();
          y = 20;
        }
        doc.setFont("helvetica", "bold");
        doc.setTextColor(71, 85, 105);
        doc.text(t[lang].pdfAdviceLabel, 20, y);
        y += 5;

        doc.setFont("helvetica", "normal");
        doc.setTextColor(15, 23, 42);
        const splitAdvice = doc.splitTextToSize(result.advice, 170);
        doc.text(splitAdvice, 20, y);
        y += (splitAdvice.length * 5) + 6;

        // Suggestions
        if (result.suggestions && result.suggestions.length > 0) {
          if (y > 240) {
            doc.addPage();
            y = 20;
          }
          doc.setFont("helvetica", "bold");
          doc.setTextColor(71, 85, 105);
          doc.text(t[lang].pdfSuggestionsLabel, 20, y);
          y += 6;

          doc.setFont("helvetica", "normal");
          doc.setTextColor(51, 65, 85);
          result.suggestions.forEach(suggestion => {
            if (y > 260) {
              doc.addPage();
              y = 20;
            }
            const splitSugg = doc.splitTextToSize(`- ${suggestion}`, 165);
            doc.text(splitSugg, 23, y);
            y += (splitSugg.length * 5) + 1;
          });
          y += 6;
        }

        y += 6;
      });

      // Disclaimer block at the end
      if (y > 220) {
        doc.addPage();
        y = 20;
      }
      doc.setDrawColor(226, 232, 240);
      doc.line(20, y, 190, y);
      y += 8;

      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(148, 163, 184);
      doc.text(t[lang].pdfDisclaimerTitle, 20, y);
      y += 5;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      const splitDisclaimer = doc.splitTextToSize(t[lang].pdfDisclaimerText, 170);
      doc.text(splitDisclaimer, 20, y);
      y += (splitDisclaimer.length * 4) + 6;

      if (y > 275) {
        doc.addPage();
        y = 20;
      }
      doc.setFont("courier", "bold");
      doc.setFontSize(8);
      doc.setTextColor(99, 102, 241);
      doc.text("VERIFICATION SIGNATURE: NSP-SIG-MCLDZ", 20, y);

      doc.save(`rapport_triage_${new Date().getTime()}.pdf`);
    } catch (err) {
      console.error("Error generating PDF:", err);
    }
  };

  const handlePrint = () => {
    window.focus();
    window.print();
  };

  const handleQuickSelect = (text: string) => {
    setInputText(text);
    setActiveTab("analyze");
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    setLoading(true);
    setErrorMsg(null);
    setCurrentResults(null);
    setCheckedSuggestions({});

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          input: inputText,
          lang: lang,
          mode: analysisMode
        })
      });

      if (!response.ok) {
        throw new Error(lang === "fr" ? "Le serveur a renvoyé une erreur." : "The server returned an error.");
      }

      const data = await response.json();
      if (data.success && data.results) {
        setCurrentResults(data.results);
        
        // Save to local history
        const newRecord = {
          id: Math.random().toString(36).substring(2, 9),
          timestamp: new Date().toLocaleTimeString(lang === "fr" ? "fr-FR" : "en-US", { hour: '2-digit', minute: '2-digit' }),
          inputText: inputText,
          results: data.results,
          mode: data.mode as "online" | "offline"
        };
        const updatedHistory = [newRecord, ...history].slice(0, 20); // Limit to last 20 entries
        setHistory(updatedHistory);
        localStorage.setItem("medical_triage_history", JSON.stringify(updatedHistory));
      } else {
        throw new Error(data.error || "Failed symptom analysis");
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleClearHistory = () => {
    setHistory([]);
    localStorage.removeItem("medical_triage_history");
  };

  const toggleSuggestion = (key: string) => {
    setCheckedSuggestions(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  // Severity UI details helper
  const getSeverityStyle = (severity: SeverityLevel) => {
    switch (severity) {
      case "critical":
        return {
          bg: "bg-red-50 border-red-200 text-red-900",
          badge: "bg-red-600 text-white animate-pulse",
          icon: <ShieldAlert className="w-5 h-5 text-red-600" />,
          label: t[lang].critical,
          barColor: "bg-red-600"
        };
      case "high":
        return {
          bg: "bg-orange-50 border-orange-200 text-orange-900",
          badge: "bg-orange-500 text-white",
          icon: <AlertTriangle className="w-5 h-5 text-orange-500" />,
          label: t[lang].high,
          barColor: "bg-orange-500"
        };
      case "medium":
        return {
          bg: "bg-amber-50 border-amber-200 text-amber-900",
          badge: "bg-amber-500 text-white",
          icon: <Info className="w-5 h-5 text-amber-600" />,
          label: t[lang].medium,
          barColor: "bg-amber-500"
        };
      case "low":
      default:
        return {
          bg: "bg-emerald-50 border-emerald-100 text-emerald-900",
          badge: "bg-emerald-600 text-white",
          icon: <CheckCircle2 className="w-5 h-5 text-emerald-600" />,
          label: t[lang].low,
          barColor: "bg-emerald-500"
        };
    }
  };

  // Safe translation values for database preview items
  const filteredDbEntries = MEDICAL_DATABASE.filter(entry => {
    const q = dbSearchQuery.toLowerCase();
    return (
      entry.nameFr.toLowerCase().includes(q) ||
      entry.nameEn.toLowerCase().includes(q) ||
      entry.keywords.some(k => k.toLowerCase().includes(q)) ||
      entry.categoryFr.toLowerCase().includes(q) ||
      entry.categoryEn.toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 antialiased flex flex-col transition-colors duration-200" id="app_root">
      
      {/* Dynamic Status / Health Banner */}
      <div className="bg-slate-900 text-white text-xs px-4 py-2 flex justify-between items-center shadow-inner border-b border-slate-800" id="app_top_bar">
        <div className="flex items-center space-x-3">
          <span className="font-mono tracking-wider font-semibold text-slate-400">IA22_IPROXY // CLINICAL LABS</span>
          <span className="h-3 w-px bg-slate-700"></span>
          <div className="flex items-center space-x-1.5">
            {isApiHealthy === null ? (
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-slate-500 animate-pulse"></span>
            ) : isApiHealthy ? (
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
            ) : (
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-amber-400"></span>
            )}
            <span className="text-slate-300">
              {isApiHealthy === null ? "..." : isApiHealthy ? t[lang].apiOnline : t[lang].apiOffline}
            </span>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <button 
            onClick={checkHealth} 
            disabled={checkingHealth}
            className="text-slate-400 hover:text-white p-1 rounded transition duration-150 flex items-center space-x-1"
            title="Rafraîchir la connexion API"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${checkingHealth ? 'animate-spin' : ''}`} />
          </button>
          <div className="flex items-center bg-slate-800 rounded px-1.5 py-0.5 space-x-1">
            <Globe className="w-3 h-3 text-slate-400" />
            <button 
              onClick={() => setLang("fr")} 
              className={`px-1.5 py-0.5 rounded text-[10px] uppercase font-bold transition-all ${lang === "fr" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-slate-200"}`}
            >
              FR
            </button>
            <button 
              onClick={() => setLang("en")} 
              className={`px-1.5 py-0.5 rounded text-[10px] uppercase font-bold transition-all ${lang === "en" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-slate-200"}`}
            >
              EN
            </button>
          </div>
        </div>
      </div>

      {/* Main Layout Banner & Navigation */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs" id="app_header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-indigo-50 border border-indigo-100 rounded-xl text-indigo-600 shadow-xs">
              <HeartPulse className="w-7 h-7 animate-pulse" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-950 flex items-center gap-2 tracking-tight">
                {t[lang].title}
                <span className="text-xs bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-full px-2.5 py-0.5 font-medium">v2.5</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">
                {t[lang].subtitle}
              </p>
            </div>
          </div>

          <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              onClick={() => setActiveTab("analyze")}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-all ${activeTab === "analyze" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}
            >
              <Activity className="w-4 h-4" />
              {t[lang].tabAnalyze}
            </button>
            <button
              onClick={() => setActiveTab("database")}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-all ${activeTab === "database" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}
            >
              <BookOpen className="w-4 h-4" />
              {t[lang].tabDatabase}
            </button>
            <button
              onClick={() => setActiveTab("history")}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg relative transition-all ${activeTab === "history" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}
            >
              <History className="w-4 h-4" />
              {t[lang].tabHistory}
              {history.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-indigo-600 text-white text-[10px] w-4.5 h-4.5 rounded-full flex items-center justify-center font-bold border-2 border-white">
                  {history.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab("sante-canada")}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-all ${activeTab === "sante-canada" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}
            >
              <ShieldAlert className="w-4 h-4" />
              {t[lang].tabSanteCanada}
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace Frame */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full" id="main_workspace">
        
        {/* Urgent Emergency Info Banner (Visible always at top for safety, collapse on user demand or keep elegant) */}
        <div className="mb-8 bg-red-600 text-white rounded-2xl p-4 sm:p-5 shadow-lg border border-red-700 flex flex-col md:flex-row md:items-center justify-between gap-4" id="emergency_banner">
          <div className="flex items-start space-x-3.5">
            <div className="p-2.5 bg-red-700 bg-opacity-40 rounded-lg shrink-0">
              <ShieldAlert className="w-6 h-6 text-red-100" />
            </div>
            <div>
              <h3 className="font-bold text-base sm:text-lg flex items-center gap-2">
                {t[lang].emergencyTitle}
              </h3>
              <p className="text-xs sm:text-sm text-red-100 max-w-3xl mt-0.5">
                {t[lang].emergencyDesc}
              </p>
            </div>
          </div>
          <a 
            href="tel:112"
            className="inline-flex items-center justify-center gap-2.5 bg-white text-red-700 hover:bg-red-50 px-5 py-3 rounded-xl font-bold text-sm shadow-sm transition-all shrink-0 active:scale-95"
          >
            <PhoneCall className="w-4 h-4" />
            {t[lang].callEmergency}
          </a>
        </div>

        {/* Tab 1: Analyze Symptoms */}
        {activeTab === "analyze" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="tab_analyze_container">
            
            {/* Left Triage Controls & Inputs Column */}
            <div className="lg:col-span-7 space-y-6 no-print">
              
              {/* Symptom Input Card */}
              <div className="bg-white rounded-2xl shadow-xs border border-slate-200 overflow-hidden">
                <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center">
                  <div className="flex items-center space-x-2">
                    <Activity className="w-5 h-5 text-indigo-600" />
                    <h2 className="font-bold text-slate-900 text-base">
                      {lang === "fr" ? "Décrivez vos symptômes" : "Describe Your Symptoms"}
                    </h2>
                  </div>
                  <span className="text-xs text-slate-400 font-medium font-mono">
                    {inputText.length} chars
                  </span>
                </div>

                <form onSubmit={handleAnalyze} className="p-6 space-y-5">
                  <div>
                    <textarea
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      placeholder={t[lang].placeholder}
                      rows={5}
                      className="w-full rounded-xl border border-slate-200 p-4 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all outline-none resize-none placeholder-slate-400"
                    ></textarea>
                  </div>

                  {/* Settings Control: Mode of Analysis */}
                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                      {t[lang].modeLabel}
                    </h3>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <label className={`cursor-pointer rounded-lg border p-3 flex flex-col justify-between transition-all ${analysisMode === "auto" ? "bg-white border-indigo-500 ring-2 ring-indigo-50 text-indigo-950" : "bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200/50"}`}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-bold flex items-center gap-1">
                            <Layers className="w-3.5 h-3.5" />
                            {t[lang].modeAuto}
                          </span>
                          <input 
                            type="radio" 
                            name="analysisMode" 
                            value="auto" 
                            checked={analysisMode === "auto"}
                            onChange={() => setAnalysisMode("auto")}
                            className="hidden" 
                          />
                          <div className={`w-3 h-3 rounded-full border flex items-center justify-center ${analysisMode === "auto" ? "border-indigo-600 bg-indigo-600" : "border-slate-300 bg-white"}`}>
                            {analysisMode === "auto" && <span className="w-1.5 h-1.5 rounded-full bg-white"></span>}
                          </div>
                        </div>
                        <span className="text-[10px] leading-relaxed text-slate-500">
                          {t[lang].modeAutoDesc}
                        </span>
                      </label>

                      <label className={`cursor-pointer rounded-lg border p-3 flex flex-col justify-between transition-all ${analysisMode === "online" ? "bg-white border-indigo-500 ring-2 ring-indigo-50 text-indigo-950" : "bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200/50"}`}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-bold flex items-center gap-1">
                            <Brain className="w-3.5 h-3.5" />
                            {t[lang].modeOnline}
                          </span>
                          <input 
                            type="radio" 
                            name="analysisMode" 
                            value="online" 
                            checked={analysisMode === "online"}
                            onChange={() => setAnalysisMode("online")}
                            className="hidden" 
                          />
                          <div className={`w-3 h-3 rounded-full border flex items-center justify-center ${analysisMode === "online" ? "border-indigo-600 bg-indigo-600" : "border-slate-300 bg-white"}`}>
                            {analysisMode === "online" && <span className="w-1.5 h-1.5 rounded-full bg-white"></span>}
                          </div>
                        </div>
                        <span className="text-[10px] leading-relaxed text-slate-500">
                          {t[lang].modeOnlineDesc}
                        </span>
                      </label>

                      <label className={`cursor-pointer rounded-lg border p-3 flex flex-col justify-between transition-all ${analysisMode === "offline" ? "bg-white border-indigo-500 ring-2 ring-indigo-50 text-indigo-950" : "bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200/50"}`}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-bold flex items-center gap-1">
                            <WifiOff className="w-3.5 h-3.5" />
                            {t[lang].modeOffline}
                          </span>
                          <input 
                            type="radio" 
                            name="analysisMode" 
                            value="offline" 
                            checked={analysisMode === "offline"}
                            onChange={() => setAnalysisMode("offline")}
                            className="hidden" 
                          />
                          <div className={`w-3 h-3 rounded-full border flex items-center justify-center ${analysisMode === "offline" ? "border-indigo-600 bg-indigo-600" : "border-slate-300 bg-white"}`}>
                            {analysisMode === "offline" && <span className="w-1.5 h-1.5 rounded-full bg-white"></span>}
                          </div>
                        </div>
                        <span className="text-[10px] leading-relaxed text-slate-500">
                          {t[lang].modeOfflineDesc}
                        </span>
                      </label>
                    </div>
                  </div>

                  {/* Buttons & Validation triggers */}
                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      type="submit"
                      disabled={loading || !inputText.trim()}
                      className={`flex-1 flex items-center justify-center gap-2 bg-indigo-600 text-white rounded-xl py-3.5 px-6 font-semibold text-sm transition-all ${loading || !inputText.trim() ? "opacity-50 cursor-not-allowed bg-slate-400" : "hover:bg-indigo-700 shadow-md shadow-indigo-100 active:scale-[0.98]"}`}
                    >
                      {loading ? (
                        <>
                          <RefreshCw className="w-4.5 h-4.5 animate-spin" />
                          {t[lang].btnAnalyzing}
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4.5 h-4.5 text-indigo-200" />
                          {t[lang].btnAnalyze}
                        </>
                      )}
                    </button>
                    {inputText && (
                      <button
                        type="button"
                        onClick={() => setInputText("")}
                        className="px-5 py-3.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl font-semibold text-sm text-slate-600 transition-all active:scale-[0.98]"
                      >
                        {lang === "fr" ? "Vider" : "Clear"}
                      </button>
                    )}
                  </div>
                </form>
              </div>

              {/* Quick Suggestions / Easy testing templates */}
              <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-6">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3.5 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                  {t[lang].quickStart}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    onClick={() => handleQuickSelect(t[lang].quickExampleFlu)}
                    className="flex items-center text-left p-3.5 rounded-xl border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/20 transition-all group"
                  >
                    <div className="mr-3 p-2 bg-indigo-50 rounded-lg group-hover:bg-indigo-100 transition-all text-indigo-600 shrink-0">
                      <Activity className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900 leading-tight">
                        {lang === "fr" ? "Grippe ou Fièvre" : "Flu or Fever"}
                      </p>
                      <p className="text-[10px] text-slate-500 mt-0.5 font-medium line-clamp-1">
                        "{t[lang].quickExampleFlu}"
                      </p>
                    </div>
                  </button>

                  <button
                    onClick={() => handleQuickSelect(t[lang].quickExampleHeart)}
                    className="flex items-center text-left p-3.5 rounded-xl border border-slate-200 hover:border-red-400 hover:bg-red-50/20 transition-all group"
                  >
                    <div className="mr-3 p-2 bg-red-50 rounded-lg group-hover:bg-red-100 transition-all text-red-600 shrink-0">
                      <ShieldAlert className="w-4 h-4 animate-pulse" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900 leading-tight text-red-700">
                        {lang === "fr" ? "Urgence Cardiaque" : "Cardiac Emergency"}
                      </p>
                      <p className="text-[10px] text-slate-500 mt-0.5 font-medium line-clamp-1">
                        "{t[lang].quickExampleHeart}"
                      </p>
                    </div>
                  </button>

                  <button
                    onClick={() => handleQuickSelect(t[lang].quickExampleStroke)}
                    className="flex items-center text-left p-3.5 rounded-xl border border-slate-200 hover:border-orange-400 hover:bg-orange-50/20 transition-all group"
                  >
                    <div className="mr-3 p-2 bg-orange-50 rounded-lg group-hover:bg-orange-100 transition-all text-orange-600 shrink-0">
                      <AlertTriangle className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900 leading-tight text-orange-700">
                        {lang === "fr" ? "Alerte AVC / Paralysie" : "Stroke Triage Warning"}
                      </p>
                      <p className="text-[10px] text-slate-500 mt-0.5 font-medium line-clamp-1">
                        "{t[lang].quickExampleStroke}"
                      </p>
                    </div>
                  </button>

                  <button
                    onClick={() => handleQuickSelect(t[lang].quickExampleMigraine)}
                    className="flex items-center text-left p-3.5 rounded-xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/20 transition-all group"
                  >
                    <div className="mr-3 p-2 bg-emerald-50 rounded-lg group-hover:bg-emerald-100 transition-all text-emerald-600 shrink-0">
                      <Activity className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900 leading-tight">
                        {lang === "fr" ? "Migraine / Maux de tête" : "Migraine or Headache"}
                      </p>
                      <p className="text-[10px] text-slate-500 mt-0.5 font-medium line-clamp-1">
                        "{t[lang].quickExampleMigraine}"
                      </p>
                    </div>
                  </button>
                </div>
              </div>
            </div>

            {/* Right Diagnostic Reports Column */}
            <div className="lg:col-span-5 space-y-6 print-full-width">
              
              {/* If loading view */}
              {loading && (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-8 flex flex-col items-center justify-center text-center space-y-4 py-16">
                  <div className="relative">
                    <div className="w-14 h-14 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
                    <HeartPulse className="w-6 h-6 text-indigo-600 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">{t[lang].btnAnalyzing}</h3>
                    <p className="text-xs text-slate-500 max-w-xs mt-1">
                      {lang === "fr" 
                        ? "Notre moteur intelligent ausculte les bases de connaissances..." 
                        : "Our intelligent analyzer is querying triage databases..."}
                    </p>
                  </div>
                </div>
              )}

              {/* Error boundary view */}
              {errorMsg && (
                <div className="bg-red-50 rounded-2xl border border-red-200 p-6 space-y-4">
                  <div className="flex items-start space-x-3 text-red-800">
                    <AlertTriangle className="w-5 h-5 shrink-0 text-red-600 mt-0.5" />
                    <div>
                      <h4 className="font-bold text-sm">
                        {lang === "fr" ? "Une erreur est survenue lors de l'analyse" : "An error occurred during analysis"}
                      </h4>
                      <p className="text-xs text-red-700 mt-1">{errorMsg}</p>
                    </div>
                  </div>
                  <button 
                    onClick={handleAnalyze}
                    className="w-full py-2 bg-red-100 hover:bg-red-200 text-red-900 font-bold rounded-xl text-xs transition"
                  >
                    {lang === "fr" ? "Réessayer l'analyse" : "Retry Analysis"}
                  </button>
                </div>
              )}

              {/* Report output results */}
              {!loading && !errorMsg && currentResults && (
                <div className="space-y-6 animate-fade-in" id="report_results">
                  
                  {/* Summary card header banner */}
                  <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-md border border-slate-800">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <div className="inline-flex items-center gap-1.5 text-[10px] bg-slate-800 border border-slate-700 px-2 py-0.5 rounded-md font-mono font-bold text-indigo-300 uppercase tracking-widest">
                          {currentResults[0]?.mode === "online" ? (
                            <>
                              <Brain className="w-3 h-3" />
                              {t[lang].badgeOnline}
                            </>
                          ) : (
                            <>
                              <WifiOff className="w-3 h-3" />
                              {t[lang].badgeOffline}
                            </>
                          )}
                        </div>
                        <h3 className="font-extrabold text-lg mt-2 tracking-tight">
                          {t[lang].feedbackTitle}
                        </h3>
                        <p className="text-xs text-slate-400 mt-0.5 font-medium">
                          {t[lang].feedbackIntro}
                        </p>
                      </div>
                      
                      <div className="flex flex-wrap items-center gap-2 shrink-0 self-start sm:self-center no-print">
                        <button
                          onClick={generatePDF}
                          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white rounded-xl text-xs font-bold transition-all shadow-sm shadow-indigo-950/40 active:scale-95 cursor-pointer shrink-0"
                        >
                          <FileText className="w-4 h-4" />
                          {t[lang].btnExportPdf}
                        </button>
                        <button
                          onClick={handlePrint}
                          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 active:bg-slate-900 border border-slate-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm active:scale-95 cursor-pointer shrink-0"
                        >
                          <Printer className="w-4 h-4" />
                          {t[lang].btnPrintReport}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Individual Diagnostic Findings */}
                  {currentResults.map((result, idx) => {
                    const style = getSeverityStyle(result.severity);
                    return (
                      <div 
                        key={idx} 
                        className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden transition-all hover:shadow-sm"
                        id={`finding_${idx}`}
                      >
                        {/* Upper Header strip */}
                        <div className="p-5 border-b border-slate-100 flex items-start gap-4">
                          <div className={`p-2 rounded-xl shrink-0 ${style.bg} border`}>
                            {style.icon}
                          </div>
                          
                          <div className="flex-1 space-y-1">
                            <h4 className="font-bold text-slate-900 text-base leading-snug">
                              {result.symptom}
                            </h4>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${style.badge}`}>
                                {style.label}
                              </span>
                              <span className="text-[10px] text-slate-400 font-medium">
                                {t[lang].severity}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Causes section */}
                        <div className="p-5 space-y-4">
                          <div className="space-y-1">
                            <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                              <Activity className="w-3.5 h-3.5 text-slate-400" />
                              {t[lang].causes}
                            </h5>
                            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
                              {result.causes}
                            </p>
                          </div>

                          {/* Advice section */}
                          <div className={`p-4 rounded-xl border ${result.isEmergency ? 'bg-red-50 border-red-200' : 'bg-slate-50 border-slate-200'}`}>
                            <h5 className={`text-xs font-bold uppercase tracking-wider mb-1.5 flex items-center gap-1.5 ${result.isEmergency ? 'text-red-800' : 'text-slate-500'}`}>
                              <LifeBuoy className="w-3.5 h-3.5" />
                              {t[lang].advice}
                            </h5>
                            <p className={`text-xs sm:text-sm leading-relaxed font-semibold ${result.isEmergency ? 'text-red-950' : 'text-slate-800'}`}>
                              {result.advice}
                            </p>
                          </div>

                          {/* Suggestions Checklist */}
                          {result.suggestions && result.suggestions.length > 0 && (
                            <div className="space-y-2.5">
                              <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                                <CheckCircle2 className="w-3.5 h-3.5 text-slate-400" />
                                {t[lang].suggestions}
                              </h5>
                              <div className="space-y-2">
                                {result.suggestions.map((item, itemIdx) => {
                                  const itemKey = `${idx}_${itemIdx}`;
                                  const isChecked = !!checkedSuggestions[itemKey];
                                  return (
                                    <button
                                      key={itemIdx}
                                      type="button"
                                      onClick={() => toggleSuggestion(itemKey)}
                                      className={`w-full text-left p-3 rounded-xl border flex items-center space-x-3 transition-all ${isChecked ? 'bg-indigo-50/40 border-indigo-200 text-indigo-900' : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'}`}
                                    >
                                      <div className={`w-4.5 h-4.5 rounded-md border flex items-center justify-center shrink-0 transition-all ${isChecked ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300 bg-white'}`}>
                                        {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                                      </div>
                                      <span className={`text-xs sm:text-sm font-medium leading-normal ${isChecked ? 'line-through opacity-70' : ''}`}>
                                        {item}
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {/* Local Match tag indicators (If offline) */}
                          {result.matchedKeywords && result.matchedKeywords.length > 0 && (
                            <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-1.5">
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mr-1">
                                {t[lang].matchedKeywords}
                              </span>
                              {result.matchedKeywords.map((kw, kwIdx) => (
                                <span key={kwIdx} className="text-[10px] font-semibold font-mono bg-slate-100 text-slate-600 border border-slate-200 rounded px-1.5 py-0.5">
                                  {kw}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {/* Security verification signature block */}
                  <div className="flex items-center justify-between border border-dashed border-slate-200 bg-slate-50/50 rounded-2xl p-4 text-[11px] text-slate-400 font-mono">
                    <div className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                      <span>SECURE REPORT SIGNATURE</span>
                    </div>
                    <span className="font-extrabold text-indigo-600 bg-white border border-slate-200 rounded px-2.5 py-1 select-all tracking-wider">
                      NSP-SIG-MCLDZ
                    </span>
                  </div>
                </div>
              )}

              {/* Placeholder when no search report exists */}
              {!loading && !errorMsg && !currentResults && (
                <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-4 py-16">
                  <div className="w-14 h-14 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto shadow-xs">
                    <Activity className="w-7 h-7" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">
                      {lang === "fr" ? "Prêt pour le diagnostic" : "Ready for Symptom Diagnostic"}
                    </h4>
                    <p className="text-xs text-slate-500 max-w-xs mx-auto mt-1 leading-relaxed">
                      {lang === "fr" 
                        ? "Saisissez vos symptômes dans le champ de gauche pour recevoir une évaluation guidée de premier niveau."
                        : "Describe your clinical concerns or conditions on the left panel to trigger triage feedback."}
                    </p>
                  </div>
                </div>
              )}

            </div>
          </div>
        )}

        {/* Tab 2: Database Explorer */}
        {activeTab === "database" && (
          <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-6 space-y-6 animate-fade-in" id="tab_database_container">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
              <div>
                <h2 className="text-lg font-bold text-slate-950 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-indigo-600" />
                  {lang === "fr" ? "Base de Données Médicale Locale" : "Local Triage Database"}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {MEDICAL_DATABASE.length} {t[lang].localEntriesCount}
                </p>
              </div>

              {/* Search Bar inside Database View */}
              <div className="relative w-full md:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder={t[lang].searchDbPlaceholder}
                  value={dbSearchQuery}
                  onChange={(e) => setDbSearchQuery(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 pl-9 pr-4 py-2 text-xs focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all outline-none"
                />
              </div>
            </div>

            {/* List of elements inside Offline DB */}
            {filteredDbEntries.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredDbEntries.map((entry) => {
                  const style = getSeverityStyle(entry.severity);
                  return (
                    <div 
                      key={entry.id} 
                      className="border border-slate-200 hover:border-slate-300 rounded-xl p-5 space-y-4 transition bg-slate-50/40 relative overflow-hidden"
                    >
                      {/* Left color bar based on urgency */}
                      <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${style.barColor}`}></div>

                      <div className="flex items-start justify-between gap-4 pl-2">
                        <div>
                          <span className="text-[10px] font-mono tracking-wide bg-white border border-slate-200 text-slate-500 rounded px-1.5 py-0.5 uppercase font-semibold">
                            {lang === "fr" ? entry.categoryFr : entry.categoryEn}
                          </span>
                          <h4 className="font-extrabold text-slate-900 text-sm mt-1.5">
                            {lang === "fr" ? entry.nameFr : entry.nameEn}
                          </h4>
                        </div>
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full shrink-0 ${style.badge}`}>
                          {style.label}
                        </span>
                      </div>

                      <div className="space-y-2 text-xs pl-2">
                        <div>
                          <p className="font-bold text-slate-400 uppercase text-[9px] tracking-wider">{t[lang].causes}</p>
                          <p className="text-slate-600 mt-0.5 leading-relaxed font-medium">
                            {lang === "fr" ? entry.causesFr : entry.causesEn}
                          </p>
                        </div>
                        <div>
                          <p className="font-bold text-slate-400 uppercase text-[9px] tracking-wider">{t[lang].advice}</p>
                          <p className="text-slate-700 mt-0.5 leading-relaxed font-semibold">
                            {lang === "fr" ? entry.adviceFr : entry.adviceEn}
                          </p>
                        </div>
                      </div>

                      {/* Display underlying keywords list */}
                      <div className="flex flex-wrap items-center gap-1.5 pt-2 pl-2 border-t border-slate-200/60 text-[9px] text-slate-400">
                        <span className="font-bold uppercase tracking-wider">Keywords:</span>
                        {entry.keywords.map((kw, kwIdx) => (
                          <span key={kwIdx} className="font-mono bg-white border border-slate-200 px-1 rounded">
                            {kw}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12 text-slate-400">
                <Search className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                <p className="text-sm font-medium">{t[lang].noResults}</p>
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Diagnostic History */}
        {activeTab === "history" && (
          <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-6 space-y-6 animate-fade-in" id="tab_history_container">
            <div className="flex justify-between items-center border-b border-slate-100 pb-5">
              <div>
                <h2 className="text-lg font-bold text-slate-950 flex items-center gap-2">
                  <History className="w-5 h-5 text-indigo-600" />
                  {lang === "fr" ? "Historique des Analyses" : "Diagnostic History Logs"}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {lang === "fr" 
                    ? "Historique local stocké de manière sécurisée sur votre appareil." 
                    : "Local reports kept on your client browser cache."}
                </p>
              </div>

              {history.length > 0 && (
                <button
                  onClick={handleClearHistory}
                  className="flex items-center gap-1.5 text-xs font-bold text-red-600 hover:text-red-700 hover:bg-red-50 px-3 py-2 rounded-xl border border-red-100 transition-all active:scale-95"
                >
                  <Trash2 className="w-4 h-4" />
                  {t[lang].clearHistory}
                </button>
              )}
            </div>

            {history.length > 0 ? (
              <div className="space-y-4">
                {history.map((record) => (
                  <div 
                    key={record.id} 
                    className="border border-slate-200 hover:border-indigo-100 rounded-xl p-5 space-y-4 transition bg-slate-50/30"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                      <div className="flex items-center space-x-2.5">
                        <Clock className="w-4 h-4 text-slate-400" />
                        <span className="text-xs font-bold text-slate-500 font-mono">
                          {record.timestamp}
                        </span>
                        <span className="h-3.5 w-px bg-slate-200"></span>
                        <span className={`inline-flex items-center gap-1 text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded ${record.mode === "online" ? "bg-indigo-50 text-indigo-700 border border-indigo-100" : "bg-slate-100 text-slate-600 border border-slate-200"}`}>
                          {record.mode === "online" ? t[lang].badgeOnline : t[lang].badgeOffline}
                        </span>
                      </div>
                      
                      <button
                        onClick={() => {
                          setInputText(record.inputText);
                          setCurrentResults(record.results);
                          setActiveTab("analyze");
                        }}
                        className="text-xs font-bold text-indigo-600 hover:underline text-left self-start"
                      >
                        {lang === "fr" ? "Recharger cette analyse" : "Reload Assessment"}
                      </button>
                    </div>

                    <div>
                      <p className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">Symptômes Saisis</p>
                      <p className="text-xs sm:text-sm text-slate-800 font-semibold italic bg-white border border-slate-100 p-3 rounded-lg mt-1 line-clamp-2">
                        "{record.inputText}"
                      </p>
                    </div>

                    <div className="space-y-2">
                      <p className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">Résultats Détectés</p>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {record.results.map((res, resIdx) => {
                          const style = getSeverityStyle(res.severity);
                          return (
                            <span 
                              key={resIdx} 
                              className={`text-xs font-bold px-3 py-1.5 rounded-lg border flex items-center space-x-2 bg-white`}
                            >
                              <span className={`w-2 h-2 rounded-full ${style.barColor}`}></span>
                              <span className="text-slate-900">{res.symptom}</span>
                              <span className="text-[10px] text-slate-400">({style.label})</span>
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16 text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                <History className="w-10 h-10 mx-auto text-slate-300 mb-2.5" />
                <p className="text-sm font-semibold">{t[lang].noHistory}</p>
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Health Canada Updates */}
        {activeTab === "sante-canada" && (
          <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-6 space-y-6 animate-fade-in" id="tab_sante_canada_container">
            
            {/* Tab Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
              <div>
                <h2 className="text-lg font-bold text-slate-950 flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-indigo-600" />
                  {t[lang].santeCanadaTitle}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5 max-w-2xl">
                  {t[lang].santeCanadaDesc}
                </p>
              </div>

              <button
                onClick={() => fetchSanteCanadaAlerts(lang)}
                disabled={santeCanadaLoading}
                className="inline-flex items-center justify-center gap-2 px-3.5 py-2 bg-indigo-50 hover:bg-indigo-100 disabled:bg-slate-100 text-indigo-700 disabled:text-slate-400 rounded-xl text-xs font-bold transition-all border border-indigo-100/50 cursor-pointer active:scale-95 shrink-0"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${santeCanadaLoading ? "animate-spin" : ""}`} />
                {t[lang].santeCanadaRefresh}
              </button>
            </div>

            {/* Source Indicators & Filtering Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50 border border-slate-150 rounded-2xl p-4">
              <div className="flex items-center space-x-2 text-xs">
                <span className="text-slate-500 font-semibold">{t[lang].santeCanadaAlertSource}</span>
                {santeCanadaLoading ? (
                  <span className="inline-flex items-center gap-1 bg-slate-100 border border-slate-200 text-slate-500 px-2.5 py-0.5 rounded-full font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-pulse"></span>
                    Chargement...
                  </span>
                ) : santeCanadaSource === "live" ? (
                  <span className="inline-flex items-center gap-1 bg-emerald-50 border border-emerald-150 text-emerald-700 px-2.5 py-0.5 rounded-full font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                    {t[lang].santeCanadaAlertSourceLive}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 bg-amber-50 border border-amber-150 text-amber-700 px-2.5 py-0.5 rounded-full font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                    {t[lang].santeCanadaAlertSourceOffline}
                  </span>
                )}
              </div>

              <div className="relative w-full md:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder={t[lang].santeCanadaSearchPlaceholder}
                  value={santeCanadaSearchQuery}
                  onChange={(e) => setSanteCanadaSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-hidden transition"
                />
              </div>
            </div>

            {/* Content area */}
            {santeCanadaLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="border border-slate-100 rounded-2xl p-5 space-y-3 animate-pulse">
                    <div className="flex items-center space-x-3">
                      <div className="h-5 w-24 bg-slate-100 rounded-md"></div>
                      <div className="h-4 w-32 bg-slate-150 rounded-md"></div>
                    </div>
                    <div className="h-6 w-3/4 bg-slate-100 rounded-md"></div>
                    <div className="space-y-2">
                      <div className="h-4 w-full bg-slate-50 rounded-md"></div>
                      <div className="h-4 w-5/6 bg-slate-50 rounded-md"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : santeCanadaError && santeCanadaAlerts.length === 0 ? (
              <div className="text-center py-12 border border-dashed border-red-100 rounded-2xl bg-red-50/20 text-red-700 space-y-2">
                <AlertTriangle className="w-8 h-8 mx-auto text-red-500" />
                <p className="text-sm font-bold">{lang === "fr" ? "Erreur de chargement" : "Loading Error"}</p>
                <p className="text-xs text-red-600 max-w-md mx-auto">{santeCanadaError}</p>
                <button
                  onClick={() => fetchSanteCanadaAlerts(lang)}
                  className="mt-2 text-xs font-bold text-white bg-red-600 hover:bg-red-700 px-4 py-2 rounded-xl transition"
                >
                  {lang === "fr" ? "Réessayer" : "Retry"}
                </button>
              </div>
            ) : (
              (() => {
                const filtered = santeCanadaAlerts.filter(alert => {
                  const q = santeCanadaSearchQuery.toLowerCase();
                  return (
                    alert.title.toLowerCase().includes(q) ||
                    alert.description.toLowerCase().includes(q) ||
                    (alert.category && alert.category.toLowerCase().includes(q))
                  );
                });

                if (filtered.length === 0) {
                  return (
                    <div className="text-center py-16 text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                      <Search className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                      <p className="text-sm font-medium">{t[lang].santeCanadaEmpty}</p>
                    </div>
                  );
                }

                return (
                  <div className="space-y-4">
                    {filtered.map((alert, idx) => (
                      <div
                        key={idx}
                        className="border border-slate-150 hover:border-indigo-150 rounded-2xl p-5 space-y-3 transition-all duration-200 bg-slate-50/10 hover:bg-white hover:shadow-xs group"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-[10px] bg-indigo-50 text-indigo-700 border border-indigo-100/50 px-2.5 py-0.5 rounded-full font-semibold">
                            {alert.category || (lang === "fr" ? "Avis Santé Canada" : "Health Canada Advisory")}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono font-medium">
                            {alert.pubDate}
                          </span>
                        </div>

                        <h3 className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-indigo-900 transition-colors">
                          {alert.title}
                        </h3>

                        <p className="text-xs sm:text-sm text-slate-650 leading-relaxed font-medium">
                          {alert.description}
                        </p>

                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                          <a
                            href={alert.link}
                            target="_blank"
                            rel="noopener noreferrer referrer"
                            className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-800 hover:underline"
                          >
                            <span>{t[lang].santeCanadaLearnMore}</span>
                            <Globe className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()
            )}
          </div>
        )}

        {/* Global Disclaimer Box at page level */}
        <footer className="mt-12 bg-indigo-50/50 border border-indigo-100 rounded-2xl p-6 space-y-3" id="app_disclaimer">
          <div className="flex items-center space-x-2 text-indigo-800">
            <Info className="w-5 h-5 text-indigo-600" />
            <h4 className="font-bold text-sm sm:text-base">
              {t[lang].disclaimerTitle}
            </h4>
          </div>
          <p className="text-xs text-indigo-950/80 leading-relaxed font-medium">
            {t[lang].disclaimerText}
          </p>
        </footer>

      </main>

      {/* Subtle site credit footer */}
      <footer className="bg-white border-t border-slate-200 py-6 mt-auto text-center text-xs text-slate-400 font-mono tracking-wide" id="global_footer">
        © 2026 CLINICAL TRIAGE LABS • AI_AUTO SERVICE LAYER • PROUDLY HOSTED ON CLOUD RUN
      </footer>

    </div>
  );
}
