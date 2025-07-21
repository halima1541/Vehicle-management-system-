import { createClient } from "@supabase/supabase-js"

// Use fallback values for development/demo purposes
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://demo.supabase.co"
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "demo-key"

// Create a mock client for demo purposes when real Supabase is not configured
const createMockClient = () => ({
  from: (table: string) => ({
    select: (columns?: string) => ({
      eq: (column: string, value: any) => ({
        order: (column: string, options?: any) => ({
          limit: (count: number) => Promise.resolve({ data: [], error: null }),
        }),
        limit: (count: number) => Promise.resolve({ data: [], error: null }),
      }),
      gte: (column: string, value: any) => ({
        lte: (column: string, value: any) => Promise.resolve({ data: [], error: null }),
      }),
      order: (column: string, options?: any) => ({
        limit: (count: number) => Promise.resolve({ data: [], error: null }),
      }),
      limit: (count: number) => Promise.resolve({ data: [], error: null }),
    }),
    insert: (data: any) => Promise.resolve({ data: null, error: null }),
    update: (data: any) => ({
      eq: (column: string, value: any) => Promise.resolve({ data: null, error: null }),
    }),
    delete: () => ({
      eq: (column: string, value: any) => Promise.resolve({ data: null, error: null }),
    }),
  }),
})

// Check if we have valid Supabase configuration
const hasValidConfig = supabaseUrl !== "https://demo.supabase.co" && supabaseAnonKey !== "demo-key"

export const supabase = hasValidConfig ? createClient(supabaseUrl, supabaseAnonKey) : createMockClient()

// Singleton pattern for client-side usage
let supabaseClient: any = null

export function getSupabaseClient() {
  if (!supabaseClient) {
    supabaseClient = hasValidConfig ? createClient(supabaseUrl, supabaseAnonKey) : createMockClient()
  }
  return supabaseClient
}

// Export configuration status for components to check
export const isSupabaseConfigured = hasValidConfig
