export const LEVELS = [
  { name: 'Începător', min: 0 },
  { name: 'Eco-Explorator', min: 100 },
  { name: 'Eco-Erou', min: 300 },
  { name: 'Eco-Maestru', min: 600 },
  { name: 'Legendă verde', min: 1000 },
];

export function getLevelInfo(totalPoints) {
  let idx = 0;
  LEVELS.forEach((l, i) => {
    if (totalPoints >= l.min) idx = i;
  });
  const current = LEVELS[idx];
  const next = LEVELS[idx + 1] || null;
  const progress = next ? (totalPoints - current.min) / (next.min - current.min) : 1;
  return { index: idx, current, next, progress };
}

export const BADGES = [
  { id: 'first', emoji: '🌱', name: 'Prima scanare', desc: 'Scanează primul deșeu', check: (s) => s.history.length >= 1 },
  { id: 'five', emoji: '♻️', name: 'Reciclator', desc: '5 scanări', check: (s) => s.history.length >= 5 },
  { id: 'twenty', emoji: '🌍', name: 'Protector', desc: '20 de scanări', check: (s) => s.history.length >= 20 },
  { id: 'p100', emoji: '⭐', name: '100 de puncte', desc: 'Adună 100 de puncte', check: (s) => s.totalPoints >= 100 },
  {
    id: 'variety',
    emoji: '🎯',
    name: 'Diversitate',
    desc: '4 categorii diferite',
    check: (s) => new Set(s.history.map((h) => h.categoryId)).size >= 4,
  },
];

export const REWARDS = [
  { id: 'r1', emoji: '🌳', name: 'Plantează un copac (virtual)', cost: 50 },
  { id: 'r2', emoji: '🛍️', name: 'Cupon: pungă reutilizabilă', cost: 120 },
  { id: 'r3', emoji: '🥤', name: 'Cupon: pai & cană eco', cost: 200 },
];
