"use client"

import { AlertTriangle, ExternalLink } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { isSupabaseConfigured } from "@/lib/supabase"

export function ConfigNotice() {
  if (isSupabaseConfigured) return null

  return (
    <Alert className="mb-6 border-yellow-200 bg-yellow-50">
      <AlertTriangle className="h-4 w-4 text-yellow-600" />
      <AlertTitle className="text-yellow-800">Demo Mode</AlertTitle>
      <AlertDescription className="text-yellow-700">
        This is a demo version with mock data. To use real data, configure Supabase by adding your environment
        variables.
        <div className="mt-2">
          <Button variant="outline" size="sm" asChild>
            <a href="https://supabase.com" target="_blank" rel="noopener noreferrer">
              Get Supabase <ExternalLink className="ml-1 h-3 w-3" />
            </a>
          </Button>
        </div>
      </AlertDescription>
    </Alert>
  )
}
