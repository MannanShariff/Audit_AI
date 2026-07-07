const { GoogleGenAI } = require('@google/genai');
const { SYSTEM_INSTRUCTION, RESPONSE_SCHEMA, generatePrompt } = require('../utils/prompt');
require('dotenv').config();

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.warn('[Gemini Service]: GEMINI_API_KEY is not defined. AI calls will be mocked.');
}

const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

/**
 * Sends a transcript to Gemini and returns structured scoring details.
 * @param {string} transcriptText The text of the call transcript
 * @returns {Promise<object>} Parameter scores with numeric scores and justifications
 */
async function scoreTranscript(transcriptText) {
  if (!ai) {
    console.log('[Gemini Service]: Mocking AI response because GEMINI_API_KEY is missing.');
    return {
      Greeting: {
        score: 90,
        justification: "The agent greeted the customer appropriately and offered help immediately (Mocked)."
      },
      Empathy: {
        score: 85,
        justification: "The agent showed strong active listening and validated the customer's issues (Mocked)."
      },
      Compliance: {
        score: 95,
        justification: "The agent verified customer details and adhered to the closing protocol (Mocked)."
      }
    };
  }

  try {
    const prompt = generatePrompt(transcriptText);
    const modelName = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

    console.log(`[Gemini Service]: Sending transcript to Gemini API using model: ${modelName}...`);
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
        responseSchema: RESPONSE_SCHEMA
      }
    });

    const responseText = response.text;
    console.log('[Gemini Service]: Received raw AI response:', responseText ? responseText.trim() : '');
    
    if (!responseText) {
      throw new Error('Empty response received from Gemini API');
    }

    const parsedData = JSON.parse(responseText);

    // Normalize and validate responses to guarantee valid integers and fallback fields
    return {
      Greeting: {
        score: typeof parsedData.Greeting?.score === 'number' ? Math.round(parsedData.Greeting.score) : 0,
        justification: parsedData.Greeting?.justification || 'No justification provided.'
      },
      Empathy: {
        score: typeof parsedData.Empathy?.score === 'number' ? Math.round(parsedData.Empathy.score) : 0,
        justification: parsedData.Empathy?.justification || 'No justification provided.'
      },
      Compliance: {
        score: typeof parsedData.Compliance?.score === 'number' ? Math.round(parsedData.Compliance.score) : 0,
        justification: parsedData.Compliance?.justification || 'No justification provided.'
      }
    };
  } catch (error) {
    console.error('[Gemini Service]: Error during Gemini API call:', error.message);
    throw new Error(`AI Analysis failed: ${error.message}`);
  }
}

module.exports = {
  scoreTranscript
};
