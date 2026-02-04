import { createClient } from '@supabase/supabase-js';

// Mock values for now - the user should provide real ones in a real scenario
const supabaseUrl = 'https://placeholder.supabase.co';
const supabaseKey = 'placeholder-key';

export const supabase = createClient(supabaseUrl, supabaseKey);

export const BoltDatabase = supabase;
