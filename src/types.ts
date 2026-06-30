export type SeverityLevel = 'low' | 'medium' | 'high' | 'critical';

export interface SymptomEntry {
  id: string;
  nameFr: string;
  nameEn: string;
  keywords: string[];
  causesFr: string;
  causesEn: string;
  adviceFr: string;
  adviceEn: string;
  severity: SeverityLevel;
  categoryFr: string;
  categoryEn: string;
}

export interface DiagnosticResult {
  mode: 'online' | 'offline';
  symptom: string; // Chief symptom detected
  causes: string;
  advice: string;
  severity: SeverityLevel;
  matchedKeywords?: string[];
  explanation?: string; // Additional AI reasoning if online
  suggestions?: string[]; // Self-care or action points
  isEmergency: boolean;
}

export interface AnalysisResponse {
  success: boolean;
  results: DiagnosticResult[];
  inputText: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'system' | 'ai';
  text: string;
  timestamp: string;
  results?: DiagnosticResult[];
  mode?: 'online' | 'offline';
}
