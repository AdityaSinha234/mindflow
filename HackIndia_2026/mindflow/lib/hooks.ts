// lib/hooks.ts
// Custom hooks for common patterns across the app

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { getSupabaseClient } from './supabase'
import { Database } from '@/supabase/database.types'

/**
 * Hook to check authentication and redirect if not logged in
 */
export function useAuth() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const client = getSupabaseClient()
        const { data: { user }, error } = await client.auth.getUser()

        if (error || !user) {
          router.push('/login')
          return
        }
        setUser(user)
      } catch (err: any) {
        setError(err.message)
        router.push('/login')
      } finally {
        setIsLoading(false)
      }
    }

    checkAuth()
  }, [router])

  return { user, isLoading, error }
}

/**
 * Hook to fetch user profile
 */
export function useUserProfile(userId: string | null) {
  const [profile, setProfile] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!userId) return

    const fetchProfile = async () => {
      try {
        const supabase = getSupabaseClient()
        const { data, error } = await supabase
          .from('users')
          .select('*')
          .eq('id', userId)
          .single()

        if (error) throw error
        setProfile(data)
      } catch (err: any) {
        setError(err.message)
      } finally {
        setIsLoading(false)
      }
    }

    fetchProfile()
  }, [userId])

  return { profile, isLoading, error }
}

/**
 * Hook to logout
 */
export function useLogout() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)

  const logout = useCallback(async () => {
    try {
      setIsLoading(true)
      const client = getSupabaseClient()
      if (client) await client.auth.signOut()
      router.push('/login')
    } catch (err: any) {
      console.error('Logout error:', err.message)
    } finally {
      setIsLoading(false)
    }
  }, [router])

  return { logout, isLoading }
}

/**
 * Hook to wrap async operations with loading/error states
 */
export function useAsync<T>(
  asyncFunction: () => Promise<T>,
  immediate: boolean = true
) {
  const [status, setStatus] = useState<'idle' | 'pending' | 'success' | 'error'>('idle')
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)

  const execute = useCallback(async () => {
    setStatus('pending')
    setData(null)
    setError(null)
    try {
      const response = await asyncFunction()
      setData(response)
      setStatus('success')
      return response
    } catch (err: any) {
      setError(err.message)
      setStatus('error')
    }
  }, [asyncFunction])

  useEffect(() => {
    if (immediate) {
      execute()
    }
  }, [execute, immediate])

  return { execute, status, data, error }
}
