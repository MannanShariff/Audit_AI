const geminiService = require('../services/geminiService');
const scoreService = require('../services/scoreService');
const supabaseService = require('../services/supabaseService');

/**
 * Controller to handle POST /api/test-call
 * Orchestrates transcript validation, AI scoring, score weighting, status determination,
 * database insertion, and response generation.
 */
async function evaluateCall(req, res) {
  try {
    const { transcript_text, agent_id } = req.body;

    // Validate transcript exists
    if (!transcript_text || typeof transcript_text !== 'string' || transcript_text.trim() === '') {
      return res.status(400).json({ error: "Missing transcript" });
    }

    // Validate agent_id exists
    if (!agent_id || typeof agent_id !== 'string' || agent_id.trim() === '') {
      return res.status(400).json({ error: "Missing agent_id" });
    }

    console.log(`[Controller]: Received evaluation request for agent_id: ${agent_id}`);

    // Call Gemini API to score the transcript parameters
    const parameterScores = await geminiService.scoreTranscript(transcript_text);

    // Calculate the weighted total score
    const weightedTotal = scoreService.calculateWeightedScore(parameterScores);

    // Determine the audit status based on the score
    const status = scoreService.determineStatus(weightedTotal);

    // Prepare scores dictionary for database insert and API return
    const scores = {
      Greeting: parameterScores.Greeting.score,
      Empathy: parameterScores.Empathy.score,
      Compliance: parameterScores.Compliance.score
    };

    // Save the audit results asynchronously.
    // If Supabase fails, it will fall back to logging in supabaseService.
    await supabaseService.saveAuditResult({
      agent_id,
      transcript_text,
      parameter_scores: parameterScores, // saves scores + justifications in JSONB
      total_score: weightedTotal,
      status
    });

    // Return the response JSON payload
    return res.status(200).json({
      agent_id,
      scores,
      weighted_total: weightedTotal,
      status
    });

  } catch (error) {
    console.error('[Controller Error]:', error);
    return res.status(500).json({
      error: "Internal Server Error during transcript evaluation",
      details: error.message
    });
  }
}

module.exports = {
  evaluateCall
};
