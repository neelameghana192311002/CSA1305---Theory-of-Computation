import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://tomflohpjcmowqqptxdo.supabase.co';
const supabaseKey = 'sb_publishable_NLD4UO8m79LrgLudSxiWQw_Sq3N9XuM';

export const supabase = createClient(supabaseUrl, supabaseKey);
