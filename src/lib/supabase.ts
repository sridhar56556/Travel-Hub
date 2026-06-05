import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://stygoznylvebwbruzdtf.supabase.co';
const supabaseKey = 'sb_publishable_MrhipyEZZzaElpEGOQ-6Mg_9u2uxEoM';

export const supabase = createClient(supabaseUrl, supabaseKey);
