const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

let supabase = null;

if (!supabaseUrl || !supabaseKey) {
  console.warn('[Supabase Config]: SUPABASE_URL or SUPABASE_KEY is missing. Operating in DB MOCK fallback mode.');
} else {
  try {
    supabase = createClient(supabaseUrl, supabaseKey);
    console.log('[Supabase Config]: Supabase client initialized successfully.');
  } catch (error) {
    console.error('[Supabase Config]: Failed to initialize Supabase client:', error.message);
    console.warn('[Supabase Config]: Operating in DB MOCK fallback mode.');
  }
}

module.exports = supabase;
