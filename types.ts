
export interface SensorData {
  id: string;
  roomName: string;
  occupancy: boolean;
  lightStatus: 'on' | 'off';
  hvacStatus: 'on' | 'off' | 'eco';
  currentPowerKW: number;
  lastOccupied: string; // ISO string
  temperature: number;
  prediction?: PredictionData;
}

export interface PredictionData {
  likelihood: number; // 0-100
  timeUntilWaste: number; // minutes
  reason: string;
}

export interface WastageReport {
  roomId: string;
  roomName: string;
  severity: 'low' | 'medium' | 'high';
  explanation: string;
  suggestedAction: string;
  estimatedSaving: number; // in KW/h
  co2Impact: number; // in kg
}

export interface RemediationLog {
  id: string;
  timestamp: string;
  roomName: string;
  action: string;
  reason: string;
  aiJustification: string;
}

export interface BuildingReport {
  summary: string;
  rootCauses: string[];
  recommendations: string[];
  totalCarbonOffset: number;
}
