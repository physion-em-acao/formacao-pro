/**
 * Tipagem base do banco. Será substituída/gerada via Supabase CLI
 * (`supabase gen types typescript`) quando o schema estiver estável.
 */
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      students: {
        Row: {
          id: string;
          full_name: string;
          email: string;
          phone: string | null;
          eduzz_buyer_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          full_name: string;
          email: string;
          phone?: string | null;
          eduzz_buyer_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["students"]["Insert"]>;
        Relationships: [];
      };
      courses: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          is_active: boolean;
          eduzz_product_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description?: string | null;
          is_active?: boolean;
          eduzz_product_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["courses"]["Insert"]>;
        Relationships: [];
      };
      enrollments: {
        Row: {
          id: string;
          student_id: string;
          course_id: string;
          status: string;
          enrolled_at: string;
          expires_at: string | null;
          eduzz_transaction_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          course_id: string;
          status?: string;
          enrolled_at?: string;
          expires_at?: string | null;
          eduzz_transaction_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["enrollments"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "enrollments_student_id_fkey";
            columns: ["student_id"];
            isOneToOne: false;
            referencedRelation: "students";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "enrollments_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          },
        ];
      };
      live_calendars: {
        Row: {
          id: string;
          course_id: string;
          name: string;
          timezone: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          course_id: string;
          name: string;
          timezone?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["live_calendars"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "live_calendars_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          },
        ];
      };
      live_events: {
        Row: {
          id: string;
          calendar_id: string;
          title: string;
          description: string | null;
          starts_at: string;
          ends_at: string | null;
          meeting_url: string | null;
          status: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          calendar_id: string;
          title: string;
          description?: string | null;
          starts_at: string;
          ends_at?: string | null;
          meeting_url?: string | null;
          status?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["live_events"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "live_events_calendar_id_fkey";
            columns: ["calendar_id"];
            isOneToOne: false;
            referencedRelation: "live_calendars";
            referencedColumns: ["id"];
          },
        ];
      };
      recordings: {
        Row: {
          id: string;
          course_id: string;
          live_event_id: string | null;
          title: string;
          description: string | null;
          media_url: string;
          status: string;
          published_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          course_id: string;
          live_event_id?: string | null;
          title: string;
          description?: string | null;
          media_url: string;
          status?: string;
          published_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["recordings"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "recordings_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "recordings_live_event_id_fkey";
            columns: ["live_event_id"];
            isOneToOne: false;
            referencedRelation: "live_events";
            referencedColumns: ["id"];
          },
        ];
      };
      email_campaigns: {
        Row: {
          id: string;
          name: string;
          subject: string;
          preview_text: string | null;
          html_body: string;
          status: string;
          audience_tag: string | null;
          approved_at: string | null;
          approved_by: string | null;
          sent_at: string | null;
          mailchimp_campaign_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          subject: string;
          preview_text?: string | null;
          html_body: string;
          status?: string;
          audience_tag?: string | null;
          approved_at?: string | null;
          approved_by?: string | null;
          sent_at?: string | null;
          mailchimp_campaign_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["email_campaigns"]["Insert"]>;
        Relationships: [];
      };
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          role: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          role?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      user_role: "admin" | "staff" | "student";
      enrollment_status:
        | "active"
        | "pending"
        | "cancelled"
        | "completed"
        | "expired";
      campaign_status:
        | "draft"
        | "pending_approval"
        | "approved"
        | "sent"
        | "cancelled";
      live_event_status: "scheduled" | "live" | "completed" | "cancelled";
      recording_status: "draft" | "published" | "archived";
    };
    CompositeTypes: Record<string, never>;
  };
}
