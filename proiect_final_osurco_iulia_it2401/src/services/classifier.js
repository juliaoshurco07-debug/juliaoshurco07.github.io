import { LABEL_MAP } from '../data/wasteCategories';

// ------------------------------------------------------------------
// Dacă ai un backend FastAPI + YOLOv8 (din teză), pune aici adresa lui.
// Exemplu: 'https://abcd-1234.ngrok-free.app'
// Lăsat gol => aplicația cere utilizatorului să aleagă categoria manual.
// ------------------------------------------------------------------
export const API_URL = '';

// Detectează categoria dintr-un text cu materialele ambalajului
function detectCategory(text) {
  if (/glass|sticl|verre|vidrio/.test(text)) return 'glass';
  if (/alumin|steel|metal|\bcan\b|\btin\b/.test(text)) return 'metal';
  if (/paper|cardboard|carton|tetra|brick|hartie|hârtie/.test(text)) return 'paper';
  if (/plastic|\bpet\b|hdpe|ldpe|\bpp\b|\bps\b|film|bottle|sachet/.test(text)) return 'plastic';
  return null;
}

// Cod de bare -> Open Food Facts (API public, gratuit, fără cheie)
export async function lookupBarcode(code) {
  const base = { source: 'barcode', code, title: `Cod ${code}`, categoryId: null, imageUri: null };
  try {
    const url =
      `https://world.openfoodfacts.org/api/v2/product/${code}.json` +
      `?fields=product_name,brands,packaging,packaging_tags,image_front_small_url`;
    const res = await fetch(url, { headers: { 'User-Agent': 'Eco4You/1.0 (student project)' } });
    const data = await res.json();

    if (data.status !== 1 || !data.product) {
      return { ...base, note: 'Produsul nu există în baza Open Food Facts. Alege categoria manual.' };
    }

    const p = data.product;
    const title = [p.product_name, p.brands].filter(Boolean).join(' – ') || base.title;
    const text = `${(p.packaging_tags || []).join(' ')} ${p.packaging || ''}`.toLowerCase();
    const categoryId = detectCategory(text);

    return {
      ...base,
      title,
      imageUri: p.image_front_small_url || null,
      categoryId,
      packagingInfo: p.packaging || (p.packaging_tags || []).join(', ') || null,
      note: categoryId ? null : 'Nu avem date despre ambalaj pentru acest produs. Alege categoria manual.',
    };
  } catch (e) {
    return { ...base, note: 'Nu s-a putut verifica produsul (fără internet?). Alege categoria manual.' };
  }
}

// Fotografie -> model AI (opțional, prin backend)
export async function classifyImage(uri) {
  const base = { source: 'photo', imageUri: uri, title: 'Obiect fotografiat', categoryId: null, confidence: null };

  if (!API_URL) {
    return { ...base, note: 'Modelul AI nu este conectat încă. Alege categoria manual.' };
  }

  try {
    const form = new FormData();
    form.append('file', { uri, name: 'scan.jpg', type: 'image/jpeg' });
    const res = await fetch(`${API_URL}/predict`, { method: 'POST', body: form });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json(); // { label: 'plastic bottle', confidence: 0.91 }
    const label = String(data.label || '').toLowerCase();
    return {
      ...base,
      title: data.label || base.title,
      categoryId: LABEL_MAP[label] || null,
      confidence: typeof data.confidence === 'number' ? data.confidence : null,
      note: LABEL_MAP[label] ? null : 'Eticheta nu a fost recunoscută. Alege categoria manual.',
    };
  } catch (e) {
    return { ...base, note: 'Serverul AI nu răspunde. Alege categoria manual.' };
  }
}
