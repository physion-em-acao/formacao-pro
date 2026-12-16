/**
 * Espelho manual do schema em `supabase/migrations`.
 * Atualizar junto com cada migration até a CLI gerar os tipos.
 */
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type AppRole = "owner" | "admin" | "operator";
export type StudentStatus = "active" | "inactive";
export type EnrollmentStatus =
  | "pending"
  | "active"
  | "cancelled"
  | "completed"
  | "expired"
  | "overdue";
export type WebhookEventStatus =
  | "received"
  | "processed"
  | "ignored"
  | "error";
export type MonthlyReleaseStatus =
  | "planned"
  | "announced"
  | "live_scheduled"
  | "live_completed"
  | "recording_pending"
  | "published"
  | "canceled";
export type CommunicationType =
  | "theme_announcement"
  | "syllabus_announcement"
  | "live_invitation"
  | "recording_available";
export type ReleaseCommunicationStatus =
  | "planned"
  | "draft_created"
  | "awaiting_approval"
  | "sent"
  | "canceled"
  | "error"
  | "needs_admin_decision";
export type ReleaseContentType =
  | "video"
  | "pdf"
  | "material"
  | "link"
  | "other";
export type CampaignStatus =
  | "planned"
  | "draft_created"
  | "awaiting_approval"
  | "sent"
  | "canceled"
  | "error";

type Timestamps = {
  created_at: string;
  updated_at: string;
};

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          role: AppRole;
          is_active: boolean;
        } & Timestamps;
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          role?: AppRole;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
        Relationships: [];
      };
      audit_logs: {
        Row: {
          id: string;
          actor_id: string | null;
          action: string;
          entity_type: string;
          entity_id: string | null;
          metadata: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          actor_id?: string | null;
          action: string;
          entity_type: string;
          entity_id?: string | null;
          metadata?: Json;
          created_at?: string;
        };
        Update: never;
        Relationships: [];
      };
      students: {
        Row: {
          id: string;
          full_name: string;
          email: string;
          phone: string | null;
          cpf: string | null;
          address_street: string | null;
          address_number: string | null;
          address_complement: string | null;
          address_neighborhood: string | null;
          address_city: string | null;
          address_state: string | null;
          address_postal_code: string | null;
          status: StudentStatus;
          email_opt_in: boolean;
          whatsapp_opt_in: boolean;
          unsubscribed_at: string | null;
          email_bounced_at: string | null;
          eduzz_buyer_id: string | null;
          notes: string | null;
        } & Timestamps;
        Insert: {
          id?: string;
          full_name: string;
          email: string;
          phone?: string | null;
          cpf?: string | null;
          address_street?: string | null;
          address_number?: string | null;
          address_complement?: string | null;
          address_neighborhood?: string | null;
          address_city?: string | null;
          address_state?: string | null;
          address_postal_code?: string | null;
          status?: StudentStatus;
          email_opt_in?: boolean;
          whatsapp_opt_in?: boolean;
          unsubscribed_at?: string | null;
          email_bounced_at?: string | null;
          eduzz_buyer_id?: string | null;
          notes?: string | null;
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
          nutror_course_hash: string | null;
        } & Timestamps;
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description?: string | null;
          is_active?: boolean;
          eduzz_product_id?: string | null;
          nutror_course_hash?: string | null;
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
          status: EnrollmentStatus;
          enrolled_at: string;
          expires_at: string | null;
          cancelled_at: string | null;
          eduzz_transaction_id: string | null;
          eduzz_invoice_id: string | null;
          eduzz_contract_id: string | null;
          eduzz_sale_id: string | null;
          sale_amount_cents: number | null;
          sale_currency: string;
        } & Timestamps;
        Insert: {
          id?: string;
          student_id: string;
          course_id: string;
          status?: EnrollmentStatus;
          enrolled_at?: string;
          expires_at?: string | null;
          cancelled_at?: string | null;
          eduzz_transaction_id?: string | null;
          eduzz_invoice_id?: string | null;
          eduzz_contract_id?: string | null;
          eduzz_sale_id?: string | null;
          sale_amount_cents?: number | null;
          sale_currency?: string;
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
      eduzz_sales: {
        Row: {
          id: string;
          eduzz_sale_id: string;
          course_id: string | null;
          student_id: string | null;
          enrollment_id: string | null;
          status: string;
          amount_cents: number;
          currency: string;
          paid_at: string | null;
          /** createdAt da fatura na Eduzz */
          sale_created_at: string | null;
          /** creditDate da fatura na Eduzz */
          credit_at: string | null;
          /** dueDate (vencimento) da fatura na Eduzz */
          due_at: string | null;
          utm_source: string | null;
          utm_medium: string | null;
          utm_campaign: string | null;
          affiliate_id: string | null;
          affiliate_name: string | null;
          origin_label: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          eduzz_sale_id: string;
          course_id?: string | null;
          student_id?: string | null;
          enrollment_id?: string | null;
          status: string;
          amount_cents: number;
          currency?: string;
          paid_at?: string | null;
          sale_created_at?: string | null;
          credit_at?: string | null;
          due_at?: string | null;
          utm_source?: string | null;
          utm_medium?: string | null;
          utm_campaign?: string | null;
          affiliate_id?: string | null;
          affiliate_name?: string | null;
          origin_label?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["eduzz_sales"]["Insert"]>;
        Relationships: [];
      };
      webhook_events: {
        Row: {
          id: string;
          provider: string;
          external_event_id: string | null;
          idempotency_key: string;
          event_name: string | null;
          payload: Json;
          status: WebhookEventStatus;
          error_message: string | null;
          processed_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          provider: string;
          external_event_id?: string | null;
          idempotency_key: string;
          event_name?: string | null;
          payload: Json;
          status?: WebhookEventStatus;
          error_message?: string | null;
          processed_at?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["webhook_events"]["Insert"]>;
        Relationships: [];
      };
      monthly_releases: {
        Row: {
          id: string;
          course_id: string;
          reference_month: string;
          title: string;
          description: string | null;
          syllabus: string | null;
          professor: string | null;
          live_at: string;
          timezone: string;
          live_url: string | null;
          status: MonthlyReleaseStatus;
          recording_url: string | null;
          recording_published_at: string | null;
          created_by: string | null;
        } & Timestamps;
        Insert: {
          id?: string;
          course_id: string;
          reference_month: string;
          title: string;
          description?: string | null;
          syllabus?: string | null;
          professor?: string | null;
          live_at: string;
          timezone?: string;
          live_url?: string | null;
          status?: MonthlyReleaseStatus;
          recording_url?: string | null;
          recording_published_at?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["monthly_releases"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "monthly_releases_course_id_fkey";
            columns: ["course_id"];
            isOneToOne: false;
            referencedRelation: "courses";
            referencedColumns: ["id"];
          },
        ];
      };
      release_contents: {
        Row: {
          id: string;
          monthly_release_id: string;
          title: string;
          description: string | null;
          content_type: ReleaseContentType;
          content_url: string;
          sort_order: number;
        } & Timestamps;
        Insert: {
          id?: string;
          monthly_release_id: string;
          title: string;
          description?: string | null;
          content_type?: ReleaseContentType;
          content_url: string;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["release_contents"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "release_contents_monthly_release_id_fkey";
            columns: ["monthly_release_id"];
            isOneToOne: false;
            referencedRelation: "monthly_releases";
            referencedColumns: ["id"];
          },
        ];
      };
      release_communication_rules: {
        Row: {
          id: string;
          course_id: string | null;
          communication_type: CommunicationType;
          days_before_live: number | null;
          enabled: boolean;
          template_id: string | null;
        } & Timestamps;
        Insert: {
          id?: string;
          course_id?: string | null;
          communication_type: CommunicationType;
          days_before_live?: number | null;
          enabled?: boolean;
          template_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<
          Database["public"]["Tables"]["release_communication_rules"]["Insert"]
        >;
        Relationships: [];
      };
      release_communications: {
        Row: {
          id: string;
          monthly_release_id: string;
          communication_type: CommunicationType;
          scheduled_at: string | null;
          status: ReleaseCommunicationStatus;
          mailchimp_campaign_id: string | null;
          campaign_id: string | null;
          approved_by: string | null;
          approved_at: string | null;
          sent_at: string | null;
          error_message: string | null;
        } & Timestamps;
        Insert: {
          id?: string;
          monthly_release_id: string;
          communication_type: CommunicationType;
          scheduled_at?: string | null;
          status?: ReleaseCommunicationStatus;
          mailchimp_campaign_id?: string | null;
          campaign_id?: string | null;
          approved_by?: string | null;
          approved_at?: string | null;
          sent_at?: string | null;
          error_message?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<
          Database["public"]["Tables"]["release_communications"]["Insert"]
        >;
        Relationships: [];
      };
      message_templates: {
        Row: {
          id: string;
          name: string;
          communication_type: CommunicationType;
          subject: string;
          html_body: string;
          is_active: boolean;
        } & Timestamps;
        Insert: {
          id?: string;
          name: string;
          communication_type: CommunicationType;
          subject: string;
          html_body: string;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["message_templates"]["Insert"]>;
        Relationships: [];
      };
      campaigns: {
        Row: {
          id: string;
          name: string;
          subject: string;
          html_body: string;
          status: CampaignStatus;
          release_communication_id: string | null;
          mailchimp_campaign_id: string | null;
          mailchimp_web_id: string | null;
          audience_tag: string | null;
          approved_by: string | null;
          approved_at: string | null;
          sent_at: string | null;
          error_message: string | null;
        } & Timestamps;
        Insert: {
          id?: string;
          name: string;
          subject: string;
          html_body: string;
          status?: CampaignStatus;
          release_communication_id?: string | null;
          mailchimp_campaign_id?: string | null;
          mailchimp_web_id?: string | null;
          audience_tag?: string | null;
          approved_by?: string | null;
          approved_at?: string | null;
          sent_at?: string | null;
          error_message?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["campaigns"]["Insert"]>;
        Relationships: [];
      };
      message_logs: {
        Row: {
          id: string;
          campaign_id: string | null;
          action: string;
          detail: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          campaign_id?: string | null;
          action: string;
          detail?: Json;
          created_at?: string;
        };
        Update: never;
        Relationships: [];
      };
      push_subscriptions: {
        Row: {
          id: string;
          user_id: string;
          endpoint: string;
          p256dh: string;
          auth: string;
          user_agent: string | null;
          created_at: string;
          last_used_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          endpoint: string;
          p256dh: string;
          auth: string;
          user_agent?: string | null;
          created_at?: string;
          last_used_at?: string | null;
        };
        Update: Partial<
          Database["public"]["Tables"]["push_subscriptions"]["Insert"]
        >;
        Relationships: [];
      };
      short_links: {
        Row: {
          id: string;
          slug: string;
          destination_url: string;
          title: string;
          is_active: boolean;
          clicks: number;
          last_clicked_at: string | null;
          created_by: string | null;
        } & Timestamps;
        Insert: {
          id?: string;
          slug: string;
          destination_url: string;
          title: string;
          is_active?: boolean;
          clicks?: number;
          last_clicked_at?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["short_links"]["Insert"]>;
        Relationships: [];
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          kind: string;
          title: string;
          body: string | null;
          url: string | null;
          dedupe_key: string | null;
          read_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          kind: string;
          title: string;
          body?: string | null;
          url?: string | null;
          dedupe_key?: string | null;
          read_at?: string | null;
          created_at?: string;
        };
        Update: Partial<
          Database["public"]["Tables"]["notifications"]["Insert"]
        >;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      current_app_role: {
        Args: Record<string, never>;
        Returns: AppRole;
      };
      has_any_role: {
        Args: { roles: AppRole[] };
        Returns: boolean;
      };
      resolve_short_link: {
        Args: { p_slug: string };
        Returns: string | null;
      };
    };
    Enums: {
      app_role: AppRole;
      student_status: StudentStatus;
      enrollment_status: EnrollmentStatus;
      webhook_event_status: WebhookEventStatus;
      monthly_release_status: MonthlyReleaseStatus;
      communication_type: CommunicationType;
      release_communication_status: ReleaseCommunicationStatus;
      release_content_type: ReleaseContentType;
      campaign_status: CampaignStatus;
    };
    CompositeTypes: Record<string, never>;
  };
}
