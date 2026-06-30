import { SymptomEntry, DiagnosticResult, SeverityLevel } from './types';
import { MEDICAL_DATABASE, DEFAULT_FALLBACK } from './data/medicalDb';

export class OfflineAnalysisEngine {
  /**
   * Matches keywords in text and returns diagnostic results.
   */
  public static analyze(text: string, lang: 'fr' | 'en' = 'fr'): DiagnosticResult[] {
    if (!text || typeof text !== 'string') {
      return [this.mapEntryToResult(DEFAULT_FALLBACK, lang, [])];
    }

    const cleanText = text.toLowerCase().trim();
    const results: DiagnosticResult[] = [];
    const matchedEntries = new Set<string>();

    for (const entry of MEDICAL_DATABASE) {
      const matchedKeywords = entry.keywords.filter(keyword => {
        // Simple search: check if word boundary or substring matches
        return cleanText.includes(keyword.toLowerCase());
      });

      if (matchedKeywords.length > 0) {
        results.push(this.mapEntryToResult(entry, lang, matchedKeywords));
        matchedEntries.add(entry.id);
      }
    }

    if (results.length === 0) {
      return [this.mapEntryToResult(DEFAULT_FALLBACK, lang, [])];
    }

    // Sort by severity (critical first, then high, medium, low)
    const severityOrder: Record<SeverityLevel, number> = {
      critical: 4,
      high: 3,
      medium: 2,
      low: 1
    };

    return results.sort((a, b) => severityOrder[b.severity] - severityOrder[a.severity]);
  }

  private static mapEntryToResult(entry: SymptomEntry, lang: 'fr' | 'en', matchedKeywords: string[]): DiagnosticResult {
    const isFr = lang === 'fr';
    return {
      mode: 'offline',
      symptom: isFr ? entry.nameFr : entry.nameEn,
      causes: isFr ? entry.causesFr : entry.causesEn,
      advice: isFr ? entry.adviceFr : entry.adviceEn,
      severity: entry.severity,
      matchedKeywords,
      isEmergency: entry.severity === 'critical' || entry.severity === 'high',
      suggestions: isFr ? [
        "Reposez-vous et évitez les efforts.",
        "Hydratez-vous régulièrement.",
        "Si les symptômes s'aggravent, consultez immédiatement un médecin."
      ] : [
        "Rest and avoid strenuous activities.",
        "Stay hydrated and monitor symptoms.",
        "If symptoms worsen, consult a doctor immediately."
      ]
    };
  }
}
