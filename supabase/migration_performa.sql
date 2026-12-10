-- OPSIONAL: untuk database yang SUDAH berjalan (project baru tidak perlu; sudah termasuk di schema.sql)
-- Indeks pendukung query halaman (Aktivitas, Detail, Chat) agar tetap cepat saat data membesar
create index if not exists claims_item_status_idx   on public.claims (item_id, status);
create index if not exists items_reporter_created_idx on public.items (reporter_id, created_at desc);
create index if not exists messages_conv_unread_idx on public.messages (conversation_id) where is_read = false;
create index if not exists conversations_item_idx   on public.conversations (item_id);
