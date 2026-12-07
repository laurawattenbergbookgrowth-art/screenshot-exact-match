export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      article_categories: {
        Row: {
          description: string | null
          image_url: string | null
          name: string
          slug: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          image_url?: string | null
          name: string
          slug: string
          sort_order?: number
        }
        Update: {
          description?: string | null
          image_url?: string | null
          name?: string
          slug?: string
          sort_order?: number
        }
        Relationships: []
      }
      articles: {
        Row: {
          body: string
          byline: string
          category_slug: string
          cover_url: string | null
          created_at: string
          excerpt: string | null
          id: string
          is_demo: boolean
          published_at: string | null
          slug: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          byline?: string
          category_slug: string
          cover_url?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          is_demo?: boolean
          published_at?: string | null
          slug: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          body?: string
          byline?: string
          category_slug?: string
          cover_url?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          is_demo?: boolean
          published_at?: string | null
          slug?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "articles_category_slug_fkey"
            columns: ["category_slug"]
            isOneToOne: false
            referencedRelation: "article_categories"
            referencedColumns: ["slug"]
          },
        ]
      }
      assessment_requests: {
        Row: {
          book_description: string | null
          book_id: string | null
          book_title: string
          category: string | null
          completed_at: string | null
          consent_given: boolean
          country: string | null
          created_at: string
          email: string
          full_name: string
          genre: string | null
          guidelines_url: string | null
          id: string
          manuscript_status: string | null
          publishing_goal: string | null
          results_shared: boolean
          status: Database["public"]["Enums"]["assessment_status"]
          summary: string | null
          target_company: string | null
          target_name: string | null
          target_website: string | null
          updated_at: string
          user_id: string
          website: string | null
          word_count: number | null
        }
        ComputedFields: never
        Insert: {
          book_description?: string | null
          book_id?: string | null
          book_title: string
          category?: string | null
          completed_at?: string | null
          consent_given?: boolean
          country?: string | null
          created_at?: string
          email: string
          full_name: string
          genre?: string | null
          guidelines_url?: string | null
          id?: string
          manuscript_status?: string | null
          publishing_goal?: string | null
          results_shared?: boolean
          status?: Database["public"]["Enums"]["assessment_status"]
          summary?: string | null
          target_company?: string | null
          target_name?: string | null
          target_website?: string | null
          updated_at?: string
          user_id: string
          website?: string | null
          word_count?: number | null
        }
        Update: {
          book_description?: string | null
          book_id?: string | null
          book_title?: string
          category?: string | null
          completed_at?: string | null
          consent_given?: boolean
          country?: string | null
          created_at?: string
          email?: string
          full_name?: string
          genre?: string | null
          guidelines_url?: string | null
          id?: string
          manuscript_status?: string | null
          publishing_goal?: string | null
          results_shared?: boolean
          status?: Database["public"]["Enums"]["assessment_status"]
          summary?: string | null
          target_company?: string | null
          target_name?: string | null
          target_website?: string | null
          updated_at?: string
          user_id?: string
          website?: string | null
          word_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "assessment_requests_book_id_fkey"
            columns: ["book_id"]
            isOneToOne: false
            referencedRelation: "books"
            referencedColumns: ["id"]
          },
        ]
      }
      assessment_results: {
        Row: {
          assessment_id: string
          created_at: string
          explanation: string | null
          id: string
          material: string | null
          next_step: string | null
          requirement: string
          sort_order: number
          status: Database["public"]["Enums"]["result_status"]
        }
        ComputedFields: never
        Insert: {
          assessment_id: string
          created_at?: string
          explanation?: string | null
          id?: string
          material?: string | null
          next_step?: string | null
          requirement: string
          sort_order?: number
          status?: Database["public"]["Enums"]["result_status"]
        }
        Update: {
          assessment_id?: string
          created_at?: string
          explanation?: string | null
          id?: string
          material?: string | null
          next_step?: string | null
          requirement?: string
          sort_order?: number
          status?: Database["public"]["Enums"]["result_status"]
        }
        Relationships: [
          {
            foreignKeyName: "assessment_results_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "assessment_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      assessment_review_notes: {
        Row: {
          assessment_id: string
          author_id: string | null
          created_at: string
          id: string
          note: string
        }
        ComputedFields: never
        Insert: {
          assessment_id: string
          author_id?: string | null
          created_at?: string
          id?: string
          note: string
        }
        Update: {
          assessment_id?: string
          author_id?: string | null
          created_at?: string
          id?: string
          note?: string
        }
        Relationships: [
          {
            foreignKeyName: "assessment_review_notes_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "assessment_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      author_feedback: {
        Row: {
          created_at: string
          email: string
          full_name: string
          id: string
          message: string
          permission_to_publish: boolean
          service_used: string | null
          status: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          full_name: string
          id?: string
          message: string
          permission_to_publish?: boolean
          service_used?: string | null
          status?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          message?: string
          permission_to_publish?: boolean
          service_used?: string | null
          status?: string
          user_id?: string | null
        }
        Relationships: []
      }
      billing_documents: {
        Row: {
          amount: number | null
          created_at: string
          currency: string
          description: string | null
          due_date: string | null
          id: string
          kind: string
          reference: string | null
          related_research_id: string | null
          status: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          created_at?: string
          currency?: string
          description?: string | null
          due_date?: string | null
          id?: string
          kind?: string
          reference?: string | null
          related_research_id?: string | null
          status?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number | null
          created_at?: string
          currency?: string
          description?: string | null
          due_date?: string | null
          id?: string
          kind?: string
          reference?: string | null
          related_research_id?: string | null
          status?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "billing_documents_related_research_id_fkey"
            columns: ["related_research_id"]
            isOneToOne: false
            referencedRelation: "research_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      books: {
        Row: {
          category: string | null
          created_at: string
          description: string | null
          genre: string | null
          id: string
          manuscript_status: string | null
          publishing_goal: string | null
          title: string
          updated_at: string
          user_id: string
          word_count: number | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          description?: string | null
          genre?: string | null
          id?: string
          manuscript_status?: string | null
          publishing_goal?: string | null
          title: string
          updated_at?: string
          user_id: string
          word_count?: number | null
        }
        Update: {
          category?: string | null
          created_at?: string
          description?: string | null
          genre?: string | null
          id?: string
          manuscript_status?: string | null
          publishing_goal?: string | null
          title?: string
          updated_at?: string
          user_id?: string
          word_count?: number | null
        }
        Relationships: []
      }
      client_showcase: {
        Row: {
          book_title: string | null
          bravonic_role: string | null
          created_at: string
          description: string | null
          external_url: string | null
          id: string
          image_url: string | null
          is_published: boolean
          kind: string
          name: string
          outcome_verified: boolean
          permission_confirmed: boolean
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          book_title?: string | null
          bravonic_role?: string | null
          created_at?: string
          description?: string | null
          external_url?: string | null
          id?: string
          image_url?: string | null
          is_published?: boolean
          kind?: string
          name: string
          outcome_verified?: boolean
          permission_confirmed?: boolean
          sort_order?: number
        }
        Update: {
          book_title?: string | null
          bravonic_role?: string | null
          created_at?: string
          description?: string | null
          external_url?: string | null
          id?: string
          image_url?: string | null
          is_published?: boolean
          kind?: string
          name?: string
          outcome_verified?: boolean
          permission_confirmed?: boolean
          sort_order?: number
        }
        Relationships: []
      }
      contact_enquiries: {
        Row: {
          created_at: string
          email: string
          enquiry_type: string
          full_name: string
          id: string
          message: string
          status: string
          subject: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          enquiry_type: string
          full_name: string
          id?: string
          message: string
          status?: string
          subject: string
        }
        Update: {
          created_at?: string
          email?: string
          enquiry_type?: string
          full_name?: string
          id?: string
          message?: string
          status?: string
          subject?: string
        }
        Relationships: []
      }
      documents: {
        Row: {
          assessment_id: string | null
          created_at: string
          doc_type: string
          file_name: string
          id: string
          size_bytes: number | null
          storage_path: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assessment_id?: string | null
          created_at?: string
          doc_type: string
          file_name: string
          id?: string
          size_bytes?: number | null
          storage_path: string
          user_id: string
        }
        Update: {
          assessment_id?: string | null
          created_at?: string
          doc_type?: string
          file_name?: string
          id?: string
          size_bytes?: number | null
          storage_path?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "documents_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "assessment_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      featured_author_books: {
        Row: {
          author_slug: string
          book_url: string | null
          cover_url: string | null
          created_at: string
          id: string
          imprint: string | null
          is_published: boolean
          isbn13: string | null
          publisher: string | null
          sort_order: number
          source_label: string | null
          source_url: string | null
          title: string
          year: number | null
        }
        ComputedFields: never
        Insert: {
          author_slug: string
          book_url?: string | null
          cover_url?: string | null
          created_at?: string
          id?: string
          imprint?: string | null
          is_published?: boolean
          isbn13?: string | null
          publisher?: string | null
          sort_order?: number
          source_label?: string | null
          source_url?: string | null
          title: string
          year?: number | null
        }
        Update: {
          author_slug?: string
          book_url?: string | null
          cover_url?: string | null
          created_at?: string
          id?: string
          imprint?: string | null
          is_published?: boolean
          isbn13?: string | null
          publisher?: string | null
          sort_order?: number
          source_label?: string | null
          source_url?: string | null
          title?: string
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "featured_author_books_author_slug_fkey"
            columns: ["author_slug"]
            isOneToOne: false
            referencedRelation: "featured_authors"
            referencedColumns: ["slug"]
          },
        ]
      }
      featured_authors: {
        Row: {
          agency: string | null
          agent_name: string | null
          amazon_url: string | null
          author_bio: string | null
          author_name: string
          author_photo_credit: string | null
          author_photo_url: string | null
          book_summary: string | null
          book_title: string
          cover_credit: string | null
          cover_url: string | null
          created_at: string
          id: string
          imprint: string | null
          is_published: boolean
          isbn13: string | null
          publisher: string | null
          reference_links: NonNullable<Json>
          slug: string
          sort_order: number
          updated_at: string
          verification_notes: string | null
          verification_status: Database["public"]["Enums"]["verification_status"]
        }
        ComputedFields: never
        Insert: {
          agency?: string | null
          agent_name?: string | null
          amazon_url?: string | null
          author_bio?: string | null
          author_name: string
          author_photo_credit?: string | null
          author_photo_url?: string | null
          book_summary?: string | null
          book_title: string
          cover_credit?: string | null
          cover_url?: string | null
          created_at?: string
          id?: string
          imprint?: string | null
          is_published?: boolean
          isbn13?: string | null
          publisher?: string | null
          reference_links?: NonNullable<Json>
          slug: string
          sort_order?: number
          updated_at?: string
          verification_notes?: string | null
          verification_status?: Database["public"]["Enums"]["verification_status"]
        }
        Update: {
          agency?: string | null
          agent_name?: string | null
          amazon_url?: string | null
          author_bio?: string | null
          author_name?: string
          author_photo_credit?: string | null
          author_photo_url?: string | null
          book_summary?: string | null
          book_title?: string
          cover_credit?: string | null
          cover_url?: string | null
          created_at?: string
          id?: string
          imprint?: string | null
          is_published?: boolean
          isbn13?: string | null
          publisher?: string | null
          reference_links?: NonNullable<Json>
          slug?: string
          sort_order?: number
          updated_at?: string
          verification_notes?: string | null
          verification_status?: Database["public"]["Enums"]["verification_status"]
        }
        Relationships: []
      }
      literary_agents: {
        Row: {
          agency: string | null
          created_at: string
          genres: string | null
          guidelines_url: string | null
          id: string
          is_published: boolean
          name: string
          public_info: string | null
          sort_order: number
          submission_preferences: string | null
          updated_at: string
          verification_status: Database["public"]["Enums"]["verification_status"]
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          agency?: string | null
          created_at?: string
          genres?: string | null
          guidelines_url?: string | null
          id?: string
          is_published?: boolean
          name: string
          public_info?: string | null
          sort_order?: number
          submission_preferences?: string | null
          updated_at?: string
          verification_status?: Database["public"]["Enums"]["verification_status"]
          website_url?: string | null
        }
        Update: {
          agency?: string | null
          created_at?: string
          genres?: string | null
          guidelines_url?: string | null
          id?: string
          is_published?: boolean
          name?: string
          public_info?: string | null
          sort_order?: number
          submission_preferences?: string | null
          updated_at?: string
          verification_status?: Database["public"]["Enums"]["verification_status"]
          website_url?: string | null
        }
        Relationships: []
      }
      messages: {
        Row: {
          body: string
          client_id: string
          created_at: string
          from_admin: boolean
          id: string
          sender_id: string
          subject: string | null
        }
        ComputedFields: never
        Insert: {
          body: string
          client_id: string
          created_at?: string
          from_admin?: boolean
          id?: string
          sender_id: string
          subject?: string | null
        }
        Update: {
          body?: string
          client_id?: string
          created_at?: string
          from_admin?: boolean
          id?: string
          sender_id?: string
          subject?: string | null
        }
        Relationships: []
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string
          id: string
          is_read: boolean
          link: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          link?: string | null
          title: string
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          link?: string | null
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      portfolio_samples: {
        Row: {
          category: string
          content: string | null
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          is_demo: boolean
          is_published: boolean
          sort_order: number
          title: string
        }
        ComputedFields: never
        Insert: {
          category: string
          content?: string | null
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_demo?: boolean
          is_published?: boolean
          sort_order?: number
          title: string
        }
        Update: {
          category?: string
          content?: string | null
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_demo?: boolean
          is_published?: boolean
          sort_order?: number
          title?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          bio: string | null
          client_status: string
          country: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          updated_at: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          bio?: string | null
          client_status?: string
          country?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          updated_at?: string
          website?: string | null
        }
        Update: {
          bio?: string | null
          client_status?: string
          country?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          updated_at?: string
          website?: string | null
        }
        Relationships: []
      }
      publishers: {
        Row: {
          created_at: string
          description: string | null
          guidelines_url: string | null
          id: string
          imprints: string | null
          is_published: boolean
          name: string
          sort_order: number
          submission_policy: string | null
          updated_at: string
          verification_status: Database["public"]["Enums"]["verification_status"]
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          guidelines_url?: string | null
          id?: string
          imprints?: string | null
          is_published?: boolean
          name: string
          sort_order?: number
          submission_policy?: string | null
          updated_at?: string
          verification_status?: Database["public"]["Enums"]["verification_status"]
          website_url?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          guidelines_url?: string | null
          id?: string
          imprints?: string | null
          is_published?: boolean
          name?: string
          sort_order?: number
          submission_policy?: string | null
          updated_at?: string
          verification_status?: Database["public"]["Enums"]["verification_status"]
          website_url?: string | null
        }
        Relationships: []
      }
      research_agents: {
        Row: {
          agency: string | null
          agent_name: string
          created_at: string
          fit_notes: string | null
          guidelines_url: string | null
          id: string
          research_request_id: string
          sort_order: number
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          agency?: string | null
          agent_name: string
          created_at?: string
          fit_notes?: string | null
          guidelines_url?: string | null
          id?: string
          research_request_id: string
          sort_order?: number
          website_url?: string | null
        }
        Update: {
          agency?: string | null
          agent_name?: string
          created_at?: string
          fit_notes?: string | null
          guidelines_url?: string | null
          id?: string
          research_request_id?: string
          sort_order?: number
          website_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "research_agents_research_request_id_fkey"
            columns: ["research_request_id"]
            isOneToOne: false
            referencedRelation: "research_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      research_requests: {
        Row: {
          book_title: string
          category: string | null
          comparable_titles: string | null
          created_at: string
          deliverable_summary: string | null
          genre: string | null
          id: string
          notes: string | null
          scope: string | null
          status: Database["public"]["Enums"]["research_status"]
          target_audience: string | null
          updated_at: string
          user_id: string
          word_count: number | null
        }
        ComputedFields: never
        Insert: {
          book_title: string
          category?: string | null
          comparable_titles?: string | null
          created_at?: string
          deliverable_summary?: string | null
          genre?: string | null
          id?: string
          notes?: string | null
          scope?: string | null
          status?: Database["public"]["Enums"]["research_status"]
          target_audience?: string | null
          updated_at?: string
          user_id: string
          word_count?: number | null
        }
        Update: {
          book_title?: string
          category?: string | null
          comparable_titles?: string | null
          created_at?: string
          deliverable_summary?: string | null
          genre?: string | null
          id?: string
          notes?: string | null
          scope?: string | null
          status?: Database["public"]["Enums"]["research_status"]
          target_audience?: string | null
          updated_at?: string
          user_id?: string
          word_count?: number | null
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          contact_email: string | null
          contact_note: string | null
          hero_description: string | null
          hero_headline: string | null
          id: number
          social_links: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          contact_email?: string | null
          contact_note?: string | null
          hero_description?: string | null
          hero_headline?: string | null
          id?: number
          social_links?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          contact_email?: string | null
          contact_note?: string | null
          hero_description?: string | null
          hero_headline?: string | null
          id?: number
          social_links?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      specialist_categories: {
        Row: {
          description: string | null
          id: string
          is_active: boolean
          name: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          sort_order?: number
        }
        Update: {
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      specialist_requests: {
        Row: {
          book_title: string | null
          communication_log: string | null
          created_at: string
          email: string
          full_name: string
          id: string
          project_description: string
          service: string
          status: Database["public"]["Enums"]["introduction_status"]
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          book_title?: string | null
          communication_log?: string | null
          created_at?: string
          email: string
          full_name: string
          id?: string
          project_description: string
          service: string
          status?: Database["public"]["Enums"]["introduction_status"]
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          book_title?: string | null
          communication_log?: string | null
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          project_description?: string
          service?: string
          status?: Database["public"]["Enums"]["introduction_status"]
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      team_members: {
        Row: {
          bio: string | null
          created_at: string
          experience: string | null
          id: string
          is_published: boolean
          name: string
          photo_url: string | null
          responsibilities: string | null
          sort_order: number
          title: string | null
        }
        ComputedFields: never
        Insert: {
          bio?: string | null
          created_at?: string
          experience?: string | null
          id?: string
          is_published?: boolean
          name: string
          photo_url?: string | null
          responsibilities?: string | null
          sort_order?: number
          title?: string | null
        }
        Update: {
          bio?: string | null
          created_at?: string
          experience?: string | null
          id?: string
          is_published?: boolean
          name?: string
          photo_url?: string | null
          responsibilities?: string | null
          sort_order?: number
          title?: string | null
        }
        Relationships: []
      }
      testimonials: {
        Row: {
          context: string | null
          created_at: string
          id: string
          is_published: boolean
          is_sample: boolean
          name: string
          permission_confirmed: boolean
          quote: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          context?: string | null
          created_at?: string
          id?: string
          is_published?: boolean
          is_sample?: boolean
          name: string
          permission_confirmed?: boolean
          quote: string
          sort_order?: number
        }
        Update: {
          context?: string | null
          created_at?: string
          id?: string
          is_published?: boolean
          is_sample?: boolean
          name?: string
          permission_confirmed?: boolean
          quote?: string
          sort_order?: number
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      notify_user: {
        Args: { _body: string; _link: string; _title: string; _user_id: string }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin" | "user"
      assessment_status: "submitted" | "in_review" | "completed" | "closed"
      introduction_status:
        | "new"
        | "matching"
        | "introduced"
        | "declined"
        | "closed"
      research_status:
        | "requested"
        | "quoted"
        | "in_progress"
        | "delivered"
        | "closed"
      result_status:
        | "meets_requirement"
        | "needs_improvement"
        | "missing"
        | "not_yet_reviewed"
      verification_status:
        | "awaiting_verification"
        | "verified"
        | "needs_correction"
        | "unpublished"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
      assessment_status: ["submitted", "in_review", "completed", "closed"],
      introduction_status: [
        "new",
        "matching",
        "introduced",
        "declined",
        "closed",
      ],
      research_status: [
        "requested",
        "quoted",
        "in_progress",
        "delivered",
        "closed",
      ],
      result_status: [
        "meets_requirement",
        "needs_improvement",
        "missing",
        "not_yet_reviewed",
      ],
      verification_status: [
        "awaiting_verification",
        "verified",
        "needs_correction",
        "unpublished",
      ],
    },
  },
} as const
