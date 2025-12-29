
export interface AgentOutput {
  threat_detected: boolean;
  confidence: number;
  observation: string;
}

export interface MentalWellbeingOutput {
  risk_level: 'low' | 'medium' | 'high' | 'none';
  detected_mood: 'happy' | 'sad' | 'neutral' | 'fearful' | 'angry' | 'anxious';
  confidence: number;
  observation: string;
}

export interface OrchestratorDecision {
  final_threat_level: 0 | 1 | 2 | 3;
  reasoning: string;
  recommended_action: string;
}

export interface SahayakReport {
  vision_agent: AgentOutput;
  audio_agent: AgentOutput;
  mental_wellbeing_agent: MentalWellbeingOutput;
  orchestrator_decision: OrchestratorDecision;
  timestamp: number;
}

export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  isFavorite: boolean;
}

export enum ThreatLevel {
  NONE = 0,
  LOW = 1,
  MEDIUM = 2,
  HIGH = 3
}
