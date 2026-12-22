CREATE TABLE items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('hq', 'cd', 'vinyl')),
  title TEXT NOT NULL,
  cover_url TEXT,
  year INT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE hq_details (
  item_id UUID PRIMARY KEY REFERENCES items(id) ON DELETE CASCADE,
  publisher TEXT,
  issue_number TEXT,
  format TEXT -- ex.: 'capa_dura', 'mensal', 'encadernado'
);

CREATE TABLE media_details (
  item_id UUID PRIMARY KEY REFERENCES items(id) ON DELETE CASCADE,
  artist TEXT,
  album TEXT,
  label TEXT,
  format TEXT -- ex.: 'cd', 'lp', 'rpm_33', 'rpm_45'
);

CREATE INDEX idx_items_kind ON items(kind);