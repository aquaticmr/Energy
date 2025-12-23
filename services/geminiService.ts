
import { GoogleGenAI, Type } from "@google/genai";
import { SensorData, WastageReport, BuildingReport } from "../types";

const extractJson = (text: string) => {
  try {
    const startBracket = text.indexOf('[');
    const startBrace = text.indexOf('{');
    const start = (startBracket !== -1 && (startBrace === -1 || startBracket < startBrace)) ? startBracket : startBrace;
    if (start === -1) return null;
    const endBracket = text.lastIndexOf(']');
    const endBrace = text.lastIndexOf('}');
    const end = (endBracket !== -1 && (endBrace === -1 || endBracket > endBrace)) ? endBracket : endBrace;
    if (end === -1) return null;
    return text.substring(start, end + 1);
  } catch (e) { return null; }
};

export const analyzeWastage = async (data: SensorData[]): Promise<WastageReport[]> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) return [];
  const ai = new GoogleGenAI({ apiKey });
  
  const prompt = `Analyze building energy usage. 
  Rules:
  - NO occupancy + systems ON = Wastage.
  - Calculate CO2 impact (0.4kg per kWh).
  - Return JSON array of WastageReport objects.
  Data: ${JSON.stringify(data)}`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              roomId: { type: Type.STRING },
              roomName: { type: Type.STRING },
              severity: { type: Type.STRING },
              explanation: { type: Type.STRING },
              suggestedAction: { type: Type.STRING },
              estimatedSaving: { type: Type.NUMBER },
              co2Impact: { type: Type.NUMBER }
            },
            required: ["roomId", "roomName", "severity", "explanation", "suggestedAction", "estimatedSaving", "co2Impact"]
          }
        }
      }
    });
    const jsonStr = extractJson(response.text || "[]");
    return jsonStr ? JSON.parse(jsonStr) : [];
  } catch (error) {
    return data.filter(r => !r.occupancy && r.lightStatus === 'on').map(r => ({
      roomId: r.id, roomName: r.roomName, severity: 'high', explanation: "Unoccupied zone with active lights.",
      suggestedAction: "Power down", estimatedSaving: 1.2, co2Impact: 0.5
    }));
  }
};

export const predictFutureWastage = async (room: SensorData): Promise<any> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) return null;
  const ai = new GoogleGenAI({ apiKey });

  const prompt = `Based on current state: ${JSON.stringify(room)}, predict if this room will waste energy in the next 30-60 mins. 
  Historical context: It's currently late afternoon. 
  Return JSON: { likelihood: number, timeUntilWaste: number, reason: string }`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });
    return JSON.parse(extractJson(response.text) || "{}");
  } catch (e) { return null; }
};

export const generateRootCauseReport = async (logs: any[], wastage: any[]): Promise<BuildingReport> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) return { summary: "AI unavailable", rootCauses: [], recommendations: [], totalCarbonOffset: 0 };
  const ai = new GoogleGenAI({ apiKey });

  const prompt = `Generate a high-level building management report. 
  Inputs: Logs=${JSON.stringify(logs)}, ActiveWastage=${JSON.stringify(wastage)}.
  Identify patterns (e.g., 'Lights often left on in Finance').
  Return JSON: { summary: string, rootCauses: string[], recommendations: string[] }`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });
    const data = JSON.parse(extractJson(response.text) || "{}");
    return { ...data, totalCarbonOffset: logs.length * 0.45 };
  } catch (e) { 
    return { summary: "Report generation failed.", rootCauses: ["Sensor drift", "Schedule mismatch"], recommendations: ["Update HVAC timer"], totalCarbonOffset: 0 };
  }
};

export const getAutoRemediationJustification = async (room: SensorData, action: string): Promise<string> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) return "Automated safety override.";
  const ai = new GoogleGenAI({ apiKey });
  const prompt = `Justify: "${action}" in "${room.roomName}" (vacant). 1 sentence.`;
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    return response.text.trim();
  } catch (e) { return "System intervention."; }
};
