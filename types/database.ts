export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

type Table<Row, Insert, Update = Partial<Insert>, Relationships = []> = {
  Row: Row
  Insert: Insert
  Update: Update
  Relationships: Relationships
}

export type Database = {
  __InternalSupabase: { PostgrestVersion: '14.18' }
  public: {
    Tables: {
      catalog_admins: Table<
        { created_at: string; is_active: boolean; role: string; user_id: string },
        { created_at?: string; is_active?: boolean; role?: string; user_id: string }
      >
      categories: Table<
        {
          created_at: string
          description: string
          id: string
          image_url: string | null
          is_active: boolean
          name: string
          slug: string
          updated_at: string
        },
        {
          created_at?: string
          description?: string
          id?: string
          image_url?: string | null
          is_active?: boolean
          name: string
          slug: string
          updated_at?: string
        }
      >
      enquiries: Table<
        {
          company_name: string | null
          created_at: string
          customer_name: string
          email: string
          id: string
          message: string
          phone: string
          product_id: string | null
          quantity: string | null
          status: string
        },
        {
          company_name?: string | null
          created_at?: string
          customer_name: string
          email: string
          id?: string
          message: string
          phone: string
          product_id?: string | null
          quantity?: string | null
          status?: string
        },
        Partial<{
          company_name: string | null
          created_at: string
          customer_name: string
          email: string
          id: string
          message: string
          phone: string
          product_id: string | null
          quantity: string | null
          status: string
        }>,
        [
          {
            foreignKeyName: 'enquiries_product_id_fkey'
            columns: ['product_id']
            isOneToOne: false
            referencedRelation: 'products'
            referencedColumns: ['id']
          },
        ]
      >
      product_categories: Table<
        { category_id: string; created_at: string; product_id: string },
        { category_id: string; created_at?: string; product_id: string },
        Partial<{ category_id: string; created_at: string; product_id: string }>,
        [
          {
            foreignKeyName: 'product_categories_category_id_fkey'
            columns: ['category_id']
            isOneToOne: false
            referencedRelation: 'categories'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'product_categories_product_id_fkey'
            columns: ['product_id']
            isOneToOne: false
            referencedRelation: 'products'
            referencedColumns: ['id']
          },
        ]
      >
      products: Table<
        {
          availability_status: string
          created_at: string
          description: string
          id: string
          images: string[]
          is_featured: boolean
          is_published: boolean
          name: string
          short_description: string
          slug: string
          specifications: Json
          updated_at: string
        },
        {
          availability_status?: string
          created_at?: string
          description?: string
          id?: string
          images?: string[]
          is_featured?: boolean
          is_published?: boolean
          name: string
          short_description?: string
          slug: string
          specifications?: Json
          updated_at?: string
        }
      >
    }
    Views: Record<string, never>
    Functions: {
      cbg_allow_enquiry: { Args: { p_key_hash: string }; Returns: boolean }
      cbg_save_catalog_product: {
        Args: {
          p_product_id: string | null
          p_name: string
          p_slug: string
          p_short_description: string
          p_description: string
          p_images: string[]
          p_specifications: Json
          p_availability_status: string
          p_is_featured: boolean
          p_is_published: boolean
          p_category_ids: string[]
        }
        Returns: string
      }
      is_catalog_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
    }
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}

export type Tables<Name extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][Name]['Row']
