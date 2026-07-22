import type { RowDataPacket } from "mysql2";

export interface MagazineRow extends RowDataPacket {
  id: number;
  title: string;
  brand_family: string;
  category: string;
  cover_price_cents: number;
  annual_price_cents: number;
  launch_year: number;
  is_digital_only: number;
}

export interface SubscriberRow extends RowDataPacket {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  city: string;
  country: string;
  joined_at: string;
  tier: "digital" | "print" | "all_access" | "patron";
}

export interface SubscriptionRow extends RowDataPacket {
  id: number;
  subscriber_id: number;
  magazine_id: number;
  status: "active" | "paused" | "lapsed" | "cancelled";
  started_at: string;
  renews_at: string;
  auto_renew: number;
  price_paid_cents: number;
}

export interface EngagementSummaryRow extends RowDataPacket {
  subscriber_id: number;
  event_count: number;
  last_event_at: string | null;
  total_duration_seconds: number;
}
