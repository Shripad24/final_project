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
      departments: {
        Row: {
          id: string
          name: string
          description: string
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string
          created_at?: string
        }
      }
      profiles: {
        Row: {
          id: string
          email: string
          role: 'student' | 'staff' | 'admin'
          name: string
          student_id: string | null
          staff_id: string | null
          department_id: string | null
          verified: boolean
          created_at: string
        }
        Insert: {
          id: string
          email: string
          role: 'student' | 'staff' | 'admin'
          name: string
          student_id?: string | null
          staff_id?: string | null
          department_id?: string | null
          verified?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          email?: string
          role?: 'student' | 'staff' | 'admin'
          name?: string
          student_id?: string | null
          staff_id?: string | null
          department_id?: string | null
          verified?: boolean
          created_at?: string
        }
      }
      complaints: {
        Row: {
          id: string
          student_id: string
          title: string
          category: ComplaintCategory
          description: string
          location: string
          room_number: string | null
          image_url: string | null
          status: ComplaintStatus
          priority: Priority
          assigned_staff_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          student_id: string
          title: string
          category: ComplaintCategory
          description: string
          location: string
          room_number?: string | null
          image_url?: string | null
          status?: ComplaintStatus
          priority?: Priority
          assigned_staff_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          student_id?: string
          title?: string
          category?: ComplaintCategory
          description?: string
          location?: string
          room_number?: string | null
          image_url?: string | null
          status?: ComplaintStatus
          priority?: Priority
          assigned_staff_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      complaint_updates: {
        Row: {
          id: string
          complaint_id: string
          status: string
          comment: string
          updated_by: string
          created_at: string
        }
        Insert: {
          id?: string
          complaint_id: string
          status: string
          comment?: string
          updated_by: string
          created_at?: string
        }
        Update: {
          id?: string
          complaint_id?: string
          status?: string
          comment?: string
          updated_by?: string
          created_at?: string
        }
      }
      ratings: {
        Row: {
          id: string
          complaint_id: string
          student_id: string
          rating: number
          feedback: string | null
          created_at: string
        }
        Insert: {
          id?: string
          complaint_id: string
          student_id: string
          rating: number
          feedback?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          complaint_id?: string
          student_id?: string
          rating?: number
          feedback?: string | null
          created_at?: string
        }
      }
    }
  }
}

export type ComplaintCategory =
  | 'Electrical'
  | 'Plumbing'
  | 'Internet/WiFi'
  | 'Furniture'
  | 'Cleanliness'
  | 'Hostel Facilities'
  | 'Classroom Equipment'
  | 'Security'
  | 'IT Services'
  | 'Other'

export type ComplaintStatus = 'Submitted' | 'Assigned' | 'In Progress' | 'Resolved'

export type Priority = 'High' | 'Medium' | 'Low'

export type UserRole = 'student' | 'staff' | 'admin'
