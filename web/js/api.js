import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export async function listItems(kind, search = '') {
  const selectFields =
    kind === 'hq'
      ? 'id, kind, title, year, notes, created_at, hq_details(publisher, issue_number, format)'
      : 'id, kind, title, year, notes, created_at, media_details(artist, album, label, format)';

  let query = supabase
    .from('items')
    .select(selectFields)
    .eq('kind', kind)
    .order('created_at', { ascending: false });

  if (search.trim()) {
    query = query.ilike('title', `%${search.trim()}%`);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function createItem(kind, payload) {
  const { data: item, error: itemError } = await supabase
    .from('items')
    .insert({
      kind,
      title: payload.title,
      year: payload.year ? Number(payload.year) : null,
      notes: payload.notes || null,
    })
    .select()
    .single();

  if (itemError) throw itemError;

  if (kind === 'hq') {
    const { error } = await supabase.from('hq_details').insert({
      item_id: item.id,
      publisher: payload.publisher || null,
      issue_number: payload.issue_number || null,
      format: payload.format || null,
    });
    if (error) throw error;
  } else {
    const { error } = await supabase.from('media_details').insert({
      item_id: item.id,
      artist: payload.artist || null,
      album: payload.album || null,
      label: payload.label || null,
      format: kind,
    });
    if (error) throw error;
  }

  return item;
}