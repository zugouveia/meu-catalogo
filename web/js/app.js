import { listItems, createItem } from './api.js';

let currentKind = 'hq';

const tabs = document.querySelectorAll('.tab');
const grid = document.getElementById('grid');
const statusEl = document.getElementById('status');
const searchInput = document.getElementById('search');
const modal = document.getElementById('modal');
const form = document.getElementById('item-form');
const fieldsHq = document.getElementById('fields-hq');
const fieldsMedia = document.getElementById('fields-media');

function setKind(kind) {
  currentKind = kind;
  tabs.forEach((t) => t.classList.toggle('is-active', t.dataset.kind === kind));
  fieldsHq.hidden = kind !== 'hq';
  fieldsMedia.hidden = kind === 'hq';
  load();
}

function renderCards(items) {
  if (!items.length) {
    grid.innerHTML = '<p class="status">Nenhum item encontrado nessa aba.</p>';
    return;
  }

  grid.innerHTML = items
    .map((item) => {
      const detail =
        item.kind === 'hq'
          ? [item.hq_details?.publisher, item.hq_details?.issue_number].filter(Boolean).join(' • ')
          : [item.media_details?.artist, item.media_details?.album].filter(Boolean).join(' • ');

      return `
        <article class="card">
          <h3>${escapeHtml(item.title)}</h3>
          ${detail ? `<p>${escapeHtml(detail)}</p>` : ''}
          ${item.year ? `<p>Ano: ${item.year}</p>` : ''}
          ${item.notes ? `<p>${escapeHtml(item.notes)}</p>` : ''}
        </article>
      `;
    })
    .join('');
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

async function load() {
  statusEl.textContent = 'Carregando...';
  try {
    const items = await listItems(currentKind, searchInput.value);
    statusEl.textContent = `${items.length} item(ns)`;
    renderCards(items);
  } catch (err) {
    statusEl.textContent = `Erro ao carregar: ${err.message}`;
  }
}

tabs.forEach((tab) => tab.addEventListener('click', () => setKind(tab.dataset.kind)));
searchInput.addEventListener('input', () => load());

document.getElementById('btn-new').addEventListener('click', () => {
  form.reset();
  fieldsHq.hidden = currentKind !== 'hq';
  fieldsMedia.hidden = currentKind === 'hq';
  modal.showModal();
});

document.getElementById('btn-cancel').addEventListener('click', () => modal.close());

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form).entries());
  try {
    await createItem(currentKind, data);
    modal.close();
    await load();
  } catch (err) {
    alert(`Erro ao salvar: ${err.message}`);
  }
});

load();