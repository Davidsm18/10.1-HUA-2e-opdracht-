import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Zonder Supabase-gegevens draait de app op de standaardinhoud en werkt het CMS in demo-modus.
export const supabaseEnabled = Boolean(supabaseUrl && supabaseAnonKey)

export const supabase = supabaseEnabled ? createClient(supabaseUrl, supabaseAnonKey) : null

export const OPSLAG_BUCKET = 'oudegracht'
