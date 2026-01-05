
export type Label = 'spam' | 'not spam';

export interface EmailData {
  text: string;
  label: Label;
}

export interface PredictionResult {
  label: Label;
  score: number;
  wordProbs: { word: string; spamProb: number; notSpamProb: number; count: number }[];
}

export interface GeminiAnalysis {
  verdict: Label;
  reasoning: string;
  threatLevel: 'Low' | 'Medium' | 'High';
  keyIndicators: string[];
}
