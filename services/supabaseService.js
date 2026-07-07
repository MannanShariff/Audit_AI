const supabase = require('../config/supabase');
require('dotenv').config();

const tableName = process.env.SUPABASE_TABLE || 'calls';

/**
 * Saves the audit result to Supabase. Fallbacks to mock logs if database is not configured.
 * 
 * @param {object} auditData Object containing all auditing fields to save
 * @returns {Promise<object>} The inserted or mock record
 */
async function saveAuditResult({ agent_id, transcript_text, parameter_scores, total_score, status }) {
  const record = {
    agent_id,
    transcript_text,
    parameter_scores, // Full JSON object containing parameter scores and justifications
    total_score,
    status,
    created_at: new Date().toISOString()
  };

  if (!supabase) {
    console.log('\n================== [SUPABASE MOCK INSERT] ==================');
    console.log(`Table: "${tableName}"`);
    console.log('Record details:');
    console.log(JSON.stringify(record, null, 2));
    console.log('============================================================\n');
    return { id: 'mocked-uuid-1111-2222-3333-444455556666', ...record };
  }

  try {
    console.log(`[Supabase Service]: Attempting to insert audit record into table "${tableName}"...`);
    const { data, error } = await supabase
      .from(tableName)
      .insert([record])
      .select();

    if (error) {
      throw error;
    }

    console.log('[Supabase Service]: Audit record saved successfully to database.');
    return data[0];
  } catch (error) {
    console.error('[Supabase Service]: Error saving audit record to Supabase:', error.message);
    console.warn('[Supabase Service]: Falling back to mock insertion behavior.');
    console.log('\n================== [SUPABASE FALLBACK LOG] ==================');
    console.log(`Table: "${tableName}"`);
    console.log('Record details:');
    console.log(JSON.stringify(record, null, 2));
    console.log('============================================================\n');
    
    return { id: 'mocked-uuid-fallback', ...record };
  }
}

module.exports = {
  saveAuditResult
};
