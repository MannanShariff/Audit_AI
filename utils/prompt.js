// Schema definition for modern @google/genai SDK

/**
 * System instruction defining the role and parameters for the AI auditor.
 */
const SYSTEM_INSTRUCTION = `
You are an expert Call Quality Auditor. Analyze the provided customer support call transcript and score it on three parameters:

1. Greeting (Weight: 20%)
   - Criteria: Did the agent greet the customer politely, mention the company name/brand (if applicable), and offer assistance clearly?
   - Score range: 0 to 100

2. Empathy (Weight: 30%)
   - Criteria: Did the agent demonstrate active listening, acknowledge the customer's emotions or concerns, use polite language, and show a helpful attitude?
   - Score range: 0 to 100

3. Compliance (Weight: 50%)
   - Criteria: Did the agent follow regulatory/company guidelines, verify customer identity (if required), avoid promising things they cannot deliver, and close the call professionally?
   - Score range: 0 to 100

For each parameter, provide:
- A numeric score (0-100) based on the criteria.
- A concise, one-sentence justification explaining why that score was awarded.

You must output valid JSON matching the schema precisely. Do not include markdown code blocks, apologies, or extra text.
`;

/**
 * Schema defining the exact structure of the JSON output.
 * Ensures the response from Gemini is strictly formatted as expected by the backend.
 */
const RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    Greeting: {
      type: 'OBJECT',
      properties: {
        score: {
          type: 'INTEGER',
          description: "Greeting score between 0 and 100"
        },
        justification: {
          type: 'STRING',
          description: "A one-sentence justification for the Greeting score"
        }
      },
      required: ["score", "justification"]
    },
    Empathy: {
      type: 'OBJECT',
      properties: {
        score: {
          type: 'INTEGER',
          description: "Empathy score between 0 and 100"
        },
        justification: {
          type: 'STRING',
          description: "A one-sentence justification for the Empathy score"
        }
      },
      required: ["score", "justification"]
    },
    Compliance: {
      type: 'OBJECT',
      properties: {
        score: {
          type: 'INTEGER',
          description: "Compliance score between 0 and 100"
        },
        justification: {
          type: 'STRING',
          description: "A one-sentence justification for the Compliance score"
        }
      },
      required: ["score", "justification"]
    }
  },
  required: ["Greeting", "Empathy", "Compliance"]
};

/**
 * Builds the user prompt template with the transcript.
 * @param {string} transcriptText The text of the transcript to evaluate
 * @returns {string} The formatted prompt
 */
function generatePrompt(transcriptText) {
  return `
Transcript to evaluate:
---
${transcriptText}
---
Please audit the transcript above and return the score details.
`;
}

module.exports = {
  SYSTEM_INSTRUCTION,
  RESPONSE_SCHEMA,
  generatePrompt
};
