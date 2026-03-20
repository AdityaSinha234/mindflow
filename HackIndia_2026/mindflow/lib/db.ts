// lib/db.ts
// Database operation utilities with error handling

import { getSupabaseClient } from './supabase'
import { TABLE_NAMES } from './constants'

export async function getUserProfile(userId: string) {
  try {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from(TABLE_NAMES.USERS)
      .select('*')
      .eq('id', userId)
      .single()

    if (error) throw error
    return { data, error: null }
  } catch (error: any) {
    return { data: null, error: error.message }
  }
}

export async function updateUserProfile(
  userId: string,
  updates: Record<string, any>
): Promise<{ data: any; error: string | null }> {
  try {
    const supabase = getSupabaseClient()
    const { data, error } = await (supabase
      .from(TABLE_NAMES.USERS) as any)
      .update(updates)
      .eq('id', userId)
      .select()

    if (error) throw error
    return { data, error: null }
  } catch (error: any) {
    return { data: null, error: error.message }
  }
}

export async function getWorkouts(userId: string, limit: number = 10) {
  try {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from(TABLE_NAMES.WORKOUTS)
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error) throw error
    return { data, error: null }
  } catch (error: any) {
    return { data: null, error: error.message }
  }
}

export async function createWorkout(workoutData: any) {
  try {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from(TABLE_NAMES.WORKOUTS)
      .insert(workoutData)
      .select()

    if (error) throw error
    return { data, error: null }
  } catch (error: any) {
    return { data: null, error: error.message }
  }
}

export async function getDietLogs(userId: string, days: number = 7) {
  try {
    const supabase = getSupabaseClient()
    const daysAgo = new Date()
    daysAgo.setDate(daysAgo.getDate() - days)

    const { data, error } = await supabase
      .from(TABLE_NAMES.DIET_LOGS)
      .select('*')
      .eq('user_id', userId)
      .gte('created_at', daysAgo.toISOString())
      .order('created_at', { ascending: false })

    if (error) throw error
    return { data, error: null }
  } catch (error: any) {
    return { data: null, error: error.message }
  }
}

export async function createDietLog(logData: any) {
  try {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from(TABLE_NAMES.DIET_LOGS)
      .insert(logData)
      .select()

    if (error) throw error
    return { data, error: null }
  } catch (error: any) {
    return { data: null, error: error.message }
  }
}

export async function getLeaderboard() {
  try {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from(TABLE_NAMES.USERS)
      .select('username, total_xp, cs_rank')
      .order('total_xp', { ascending: false })

    if (error) throw error
    return { data, error: null }
  } catch (error: any) {
    return { data: null, error: error.message }
  }
}

export async function getGhostOperatives() {
  try {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from(TABLE_NAMES.GHOST_OPERATIVES)
      .select('username, total_xp, cs_rank')

    if (error) throw error
    return { data, error: null }
  } catch (error: any) {
    return { data: null, error: error.message }
  }
}
