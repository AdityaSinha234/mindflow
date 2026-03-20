// supabase/database.types.ts
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          username: string
          total_xp: number
          cs_rank: string
          current_weight: number | null
          target_weight: number | null
          mission_objective: string | null
          diet_preference: string | null
          daily_budget: number
          target_calories: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          username: string
          total_xp?: number
          cs_rank?: string
          current_weight?: number | null
          target_weight?: number | null
          mission_objective?: string | null
          diet_preference?: string | null
          daily_budget?: number
          target_calories?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          username?: string
          total_xp?: number
          cs_rank?: string
          current_weight?: number | null
          target_weight?: number | null
          mission_objective?: string | null
          diet_preference?: string | null
          daily_budget?: number
          target_calories?: number
          created_at?: string
          updated_at?: string
        }
      }
      workouts: {
        Row: {
          id: string
          user_id: string
          exercise_name: string
          muscle_group: string
          sets: number
          reps: number
          weight: number
          xp_awarded: number
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          exercise_name: string
          muscle_group: string
          sets: number
          reps: number
          weight?: number
          xp_awarded?: number
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          exercise_name?: string
          muscle_group?: string
          sets?: number
          reps?: number
          weight?: number
          xp_awarded?: number
          created_at?: string
        }
      }
      diet_logs: {
        Row: {
          id: string
          user_id: string
          meal_name: string
          calories: number
          protein: number
          carbs: number
          fat: number
          cost: number
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          meal_name: string
          calories: number
          protein?: number
          carbs?: number
          fat?: number
          cost?: number
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          meal_name?: string
          calories?: number
          protein?: number
          carbs?: number
          fat?: number
          cost?: number
          created_at?: string
        }
      }
      ghost_operatives: {
        Row: {
          id: string
          username: string
          total_xp: number
          cs_rank: string
        }
        Insert: {
          id?: string
          username: string
          total_xp?: number
          cs_rank?: string
        }
        Update: {
          id?: string
          username?: string
          total_xp?: number
          cs_rank?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
