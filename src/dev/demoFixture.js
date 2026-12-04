// Dev-only demo store fixture: test values for a local ('guest') store, used by
// demoStore.js when the dev server is opened with ?demo. Never shipped: the
// only import is behind import.meta.env.DEV in main.jsx.

export const DEMO_LOGIN = {
  email: 'demo@tinypos.test',
  password: 'demo-store-123',
};

// Cashier ids match the PIN store: 0 is the master PIN, 1 is the Admin cashier.
export const DEMO_CASHIERS = [
  { id: 1, name: 'Admin', role: 'admin', isAdmin: true, pin: '1234' },
  { id: 2, name: 'Caja', role: 'employee', pin: '1111' },
];
export const DEMO_MASTER_PIN = '1234';

export const DEMO_SETTINGS = {
  name: 'Café Demo',
  language: 'es',
  brandColor: '#f28b05',
  isDarkMode: false,
  autoLockMinutes: 0,
  enableCorte: true,
  ticketVisibility: 'open',
  businessType: 'quickservice', // a cafe: counter register, no floor plan
};

// Prices in cents. `mods` lists modifier group ids.
export const DEMO_MENU = [
  { category: 'Café', items: [
    { name: 'Espresso', emoji: '☕', basePrice: 3500, mods: ['Leche'] },
    { name: 'Americano', emoji: '☕', basePrice: 4000, mods: ['Tamaño'] },
    { name: 'Capuchino', emoji: '🥛', basePrice: 5500, mods: ['Tamaño', 'Leche'] },
    { name: 'Latte', emoji: '🥛', basePrice: 5800, mods: ['Tamaño', 'Leche'] },
    { name: 'Flat white', emoji: '☕', basePrice: 6000, mods: ['Leche'] },
    { name: 'Mocha', emoji: '🍫', basePrice: 6500, mods: ['Tamaño', 'Leche'] },
  ] },
  { category: 'Fríos', items: [
    { name: 'Cold brew', emoji: '🧊', basePrice: 6000, mods: ['Tamaño'] },
    { name: 'Frappé', emoji: '🥤', basePrice: 7000, mods: ['Leche'] },
    { name: 'Limonada', emoji: '🍋', basePrice: 4500 },
  ] },
  { category: 'Panadería', items: [
    { name: 'Croissant', emoji: '🥐', basePrice: 4200 },
    { name: 'Concha', emoji: '🍞', basePrice: 2500 },
    { name: 'Galleta', emoji: '🍪', basePrice: 3000 },
    { name: 'Pan de plátano', emoji: '🍌', basePrice: 4800 },
  ] },
  { category: 'Café en grano', items: [
    { name: 'Chiapas 250 g', emoji: '🫘', basePrice: 22000, ivaTreatment: 'tasa0' },
    { name: 'Veracruz 250 g', emoji: '🫘', basePrice: 24000, ivaTreatment: 'tasa0' },
  ] },
];

export const DEMO_MODIFIERS = {
  Tamaño: { allowMultiple: false, options: [
    { name: 'Chico', price: 0 },
    { name: 'Grande', price: 1000 },
  ] },
  Leche: { allowMultiple: false, options: [
    { name: 'Entera', price: 0 },
    { name: 'Deslactosada', price: 500 },
    { name: 'Avena', price: 1000 },
  ] },
};

export const DEMO_DISCOUNT = {
  id: 'demo-happy-hour',
  name: 'Hora feliz 10%',
  trigger: 'manual', code: '', kind: 'standard',
  type: 'percentage', value: 10, targetType: 'cart', targetValue: '',
  days: [], customer: 'any', priority: 0, allowStack: false, requireApproval: false,
  usage: 'recurring',
  isActive: true,
};
