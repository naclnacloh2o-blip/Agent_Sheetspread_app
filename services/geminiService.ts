import { GoogleGenAI, Type } from "@google/genai";
import { ColumnDef, Intent, IntentAction } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const interpretCommand = async (command: string, columns: ColumnDef[]): Promise<Intent | null> => {
  if (!apiKey) {
    console.warn("Gemini API Key not found. Returning mock intent.");
    return mockInterpret(command);
  }

  const model = "gemini-2.0-flash-exp"; // Using a fast model for interpretation

  const prompt = `
    You are an AI interpreter for a Spreadsheet App.
    User Command: "${command}"
    Current Columns: ${JSON.stringify(columns.map(c => ({ id: c.id, label: c.label })))}

    Map the user command to one of these actions:
    - CREATE_COLUMN (needs column_name, formula)
    - ADD_ROW (needs values object)
    - DELETE_ROW (needs row_index)
    - SORT (needs column_id, order)
    - FILTER (needs column_id, operator, value)
    - UNKNOWN

    Output strict JSON matching this schema:
    {
      "action": "ACTION_NAME",
      "payload": { ...args }
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash", // Using gemini-2.0-flash as per instructions/latest model availability
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            action: { type: Type.STRING },
            payload: { type: Type.OBJECT },
          }
        }
      }
    });

    const text = response.text;
    if (text) {
      return JSON.parse(text) as Intent;
    }
  } catch (error) {
    console.error("Gemini API Error:", error);
  }
  
  return mockInterpret(command);
};

const mockInterpret = (command: string): Intent => {
  const lower = command.toLowerCase();
  if (lower.includes("row")) {
    if (lower.includes("add") || lower.includes("create")) return { action: IntentAction.ADD_ROW, payload: {} };
    if (lower.includes("delete") || lower.includes("remove")) return { action: IntentAction.DELETE_ROW, payload: { row_index: 1 } };
  }
  if (lower.includes("sort")) {
    return { action: IntentAction.SORT, payload: { column_id: 'D', order: 'desc' } }; // Mock default
  }
  return { action: IntentAction.UNKNOWN, payload: {} };
};
