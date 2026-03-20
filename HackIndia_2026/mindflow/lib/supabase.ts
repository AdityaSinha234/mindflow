import { createClient } from '@supabase/supabase-js'
import { Database } from '@/supabase/database.types'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

let supabase: ReturnType<typeof createClient<Database>> | null = null

if (supabaseUrl && supabaseAnonKey) {
  supabase = createClient<Database>(supabaseUrl, supabaseAnonKey)
} else {
  console.warn('[Supabase] Missing environment variables - client not initialized')
}

export function getSupabaseClient() {
  if (!supabase) {
    console.error('[Supabase] Client not available. Check NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY')
    throw new Error('Supabase client not initialized')
  }
  return supabase
}

export { supabase }
