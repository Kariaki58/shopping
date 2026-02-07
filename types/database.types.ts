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
      vendors: {
        Row: {
          id: string
          user_id: string
          business_name: string
          phone: string
          email: string
          description: string | null
          profile_image: string | null
          whatsapp_number: string
          slug: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          business_name: string
          phone: string
          email: string
          description?: string | null
          profile_image?: string | null
          whatsapp_number: string
          slug: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          business_name?: string
          phone?: string
          email?: string
          description?: string | null
          profile_image?: string | null
          whatsapp_number?: string
          slug?: string
          created_at?: string
          updated_at?: string
        }
      }
      products: {
        Row: {
          id: string
          vendor_id: string
          name: string
          description: string | null
          price: number
          images: string[]
          variants: Json | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          vendor_id: string
          name: string
          description?: string | null
          price: number
          images?: string[]
          variants?: Json | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          vendor_id?: string
          name?: string
          description?: string | null
          price?: number
          images?: string[]
          variants?: Json | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      orders: {
        Row: {
          id: string
          vendor_id: string
          customer_name: string
          customer_phone: string
          customer_email: string | null
          items: Json
          total_amount: number
          status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          vendor_id: string
          customer_name: string
          customer_phone: string
          customer_email?: string | null
          items: Json
          total_amount: number
          status?: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          vendor_id?: string
          customer_name?: string
          customer_phone?: string
          customer_email?: string | null
          items?: Json
          total_amount?: number
          status?: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      wallets: {
        Row: {
          id: string
          vendor_id: string
          balance: number
          total_earnings: number
          total_charges: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          vendor_id: string
          balance?: number
          total_earnings?: number
          total_charges?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          vendor_id?: string
          balance?: number
          total_earnings?: number
          total_charges?: number
          created_at?: string
          updated_at?: string
        }
      }
      wallet_transactions: {
        Row: {
          id: string
          wallet_id: string
          type: 'credit' | 'debit'
          amount: number
          description: string
          order_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          wallet_id: string
          type: 'credit' | 'debit'
          amount: number
          description: string
          order_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          wallet_id?: string
          type?: 'credit' | 'debit'
          amount?: number
          description?: string
          order_id?: string | null
          created_at?: string
        }
      }
      analytics: {
        Row: {
          id: string
          vendor_id: string
          event_type: 'visit' | 'click' | 'sale'
          product_id: string | null
          metadata: Json | null
          created_at: string
        }
        Insert: {
          id?: string
          vendor_id: string
          event_type: 'visit' | 'click' | 'sale'
          product_id?: string | null
          metadata?: Json | null
          created_at?: string
        }
        Update: {
          id?: string
          vendor_id?: string
          event_type?: 'visit' | 'click' | 'sale'
          product_id?: string | null
          metadata?: Json | null
          created_at?: string
        }
      }
      daily_sales: {
        Row: {
          id: string
          vendor_id: string
          date: string
          sales_count: number
          total_revenue: number
          charges_applied: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          vendor_id: string
          date: string
          sales_count?: number
          total_revenue?: number
          charges_applied?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          vendor_id?: string
          date?: string
          sales_count?: number
          total_revenue?: number
          charges_applied?: number
          created_at?: string
          updated_at?: string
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
      order_status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
      transaction_type: 'credit' | 'debit'
      analytics_event_type: 'visit' | 'click' | 'sale'
    }
  }
}

