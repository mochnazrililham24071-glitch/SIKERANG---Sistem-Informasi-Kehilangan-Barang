export type ItemType = 'kehilangan' | 'temuan';
export type ItemStatus = 'SEDANG DICARI' | 'AKTIF' | 'DALAM VERIFIKASI' | 'SELESAI';
export type Campus = 'Kampus 1' | 'Kampus 2';
export type ClaimStatus = 'MENUNGGU' | 'DISETUJUI' | 'DITOLAK';

export interface ReporterInfo {
  full_name: string;
  is_verified: boolean;
  is_verified_campus: boolean;
  avatar_url: string | null;
}

/** Baris items versi PUBLIK — TIDAK PERNAH memuat secret_hint. */
export interface PublicItem {
  id: string;
  reporter_id: string;
  title: string;
  type: ItemType;
  status: ItemStatus;
  category: string;
  campus: Campus;
  building_zone: string;
  room_detail: string | null;
  incident_time: string;
  public_description: string;
  public_characteristic: string | null;
  photo_url: string | null;
  pin_x: number;
  pin_y: number;
  created_at: string;
  reporter?: ReporterInfo | null;
}

export interface AppUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  nimNip: string;
  avatarUrl: string;
  points: number;
  verifiedReturns: number;
  isVerifiedCampus: boolean;
  isAdmin: boolean;
}

export interface VoucherRow {
  id: string;
  user_id: string;
  code: string;
  amount: number;
  status: 'AKTIF' | 'TERPAKAI';
  expires_at: string;
  redeemed_at: string | null;
  created_at: string;
}

export interface ClaimRow {
  id: string;
  item_id: string;
  claimant_id: string;
  secret_answer: string;
  contact_whatsapp: string;
  status: ClaimStatus;
  created_at: string;
  claimant?: Pick<ReporterInfo, 'full_name' | 'is_verified' | 'is_verified_campus'> | null;
}

export interface NotificationRow {
  id: string;
  user_id: string;
  type: string;
  title: string;
  body: string | null;
  link: string | null;
  is_read: boolean;
  created_at: string;
}

export interface MessageRow {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  is_read: boolean;
  created_at: string;
}

export type ActionState = {
  ok?: boolean;
  error?: string;
  message?: string;
  fieldErrors?: Record<string, string[] | undefined>;
};
