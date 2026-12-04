// Dev-only demo store: seeds a local ('guest') store with a menu, cashiers,
// settings, open tickets and two weeks of sales, then unlocks it, so register
// and admin screens can be viewed and screenshotted without signing up.
//
//   http://localhost:5173/?demo        seed once (keeps an existing demo store)
//   http://localhost:5173/?demo=reset  wipe this browser's store and reseed
//
// Only main.jsx imports this, behind import.meta.env.DEV, so it never ships.
import { db } from '../db';
import { setMode, MODE_LOCAL } from '../utils/appMode';
import { hasLocalCredential, createLocalCredential, setLocalPin } from '../utils/localAuth';
import * as menuLocal from '../api/menuLocal';
import { useMenuStore } from '../store/useMenuStore';
import {
  DEMO_LOGIN, DEMO_CASHIERS, DEMO_MASTER_PIN, DEMO_SETTINGS,
  DEMO_MENU, DEMO_MODIFIERS, DEMO_DISCOUNT,
} from './demoFixture';

export const DEMO_UNLOCK_KEY = 'tinypos_demo_unlocked';
const SALES_DAYS = 14;

// Deterministic so screenshots are comparable run to run.
function rng(seed) {
  let s = seed;
  return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
}

async function wipe() {
  db.close();
  await db.delete();
  await db.open();
  for (const k of Object.keys(localStorage)) if (k.startsWith('tinypos_')) localStorage.removeItem(k);
}

async function seedMenu() {
  for (const [group, { allowMultiple, options }] of Object.entries(DEMO_MODIFIERS)) {
    await menuLocal.addModifierGroup(group, group);
    if (allowMultiple) await menuLocal.setModifierGroupAllowMultiple(group, true);
    for (const opt of options) await menuLocal.addModifierOption(group, { id: `${group}-${opt.name}`, ...opt });
  }
  for (const { category, items } of DEMO_MENU) {
    await menuLocal.addCategory(category);
    for (const { mods = [], ...item } of items) {
      const id = crypto.randomUUID();
      await menuLocal.addItem(category, { id, priceType: 'fixed', ivaTreatment: 'iva16', ...item });
      if (mods.length) await menuLocal.setItemModifiers(id, mods);
    }
  }
  await menuLocal.addDiscountRule(DEMO_DISCOUNT);
}

function line(item, qty = 1) {
  return { ...item, qty, uniqueId: crypto.randomUUID(), selectedModifiers: [] };
}

async function seedTicketsAndSales(menu) {
  const items = Object.values(menu.categories).flat();
  const rand = rng(42);
  const pick = () => items[Math.floor(rand() * items.length)];
  const now = Date.now();

  await db.active_tickets.bulkPut([
    { id: now - 2, name: 'DEM - Mesa 3 (#1)', items: [line(items[2], 2), line(items[9])], cashier_id: 2, created_at: new Date(now - 20 * 60e3).toISOString() },
    { id: now - 1, name: 'DEM - Para llevar (#2)', items: [line(items[6]), line(items[11], 3)], cashier_id: 2, created_at: new Date(now - 5 * 60e3).toISOString() },
  ]);

  const methods = ['Cash', 'Cash', 'Card', 'Card', 'Transfer'];
  const sales = [];
  for (let d = SALES_DAYS; d >= 0; d--) {
    const count = 8 + Math.floor(rand() * 10);
    for (let i = 0; i < count; i++) {
      const lines = Array.from({ length: 1 + Math.floor(rand() * 3) }, () => line(pick(), 1 + Math.floor(rand() * 2)));
      const total = lines.reduce((s, l) => s + l.basePrice * l.qty, 0);
      const at = new Date(now - d * 864e5);
      at.setHours(8 + Math.floor(rand() * 11), Math.floor(rand() * 60), 0, 0);
      if (at.getTime() > now) continue;
      sales.push({
        total_amount: total,
        tax_amount: Math.round(total - total / 1.16),
        taxable_amount: total,
        payment_method: methods[Math.floor(rand() * methods.length)],
        splits: null,
        tip_amount: rand() < 0.3 ? Math.round(total * 0.1) : 0,
        tip_refunded: 0,
        items_sold: lines.map((l) => l.name),
        items: lines.map((l) => ({ ...l, price: l.basePrice })),
        discount: null,
        cashier_name: rand() < 0.7 ? 'Caja' : 'Admin',
        order_name: null,
        ticket_id: String(at.getTime()),
        local_id: crypto.randomUUID(),
        loyalty_phone: null,
        loyalty_stars_awarded: 0,
        loyalty_stars_redeemed: 0,
        loyalty_program_type: null,
        created_at: at.toISOString(),
        status: 'completed',
      });
    }
  }
  await db.sales.bulkAdd(sales);
}

export async function seedDemoStore({ reset = false } = {}) {
  if (reset) await wipe();
  setMode(MODE_LOCAL);
  if (!(await hasLocalCredential())) {
    await createLocalCredential(DEMO_LOGIN.email, DEMO_LOGIN.password);
    await setLocalPin(0, DEMO_MASTER_PIN);
    for (const c of DEMO_CASHIERS) await setLocalPin(c.id, c.pin);
    await seedMenu();
    const menu = await menuLocal.loadMenu();
    useMenuStore.getState().setMenuData({
      ...menu,
      cashiers: DEMO_CASHIERS.map(({ pin: _pin, ...c }) => c),
      posSettings: DEMO_SETTINGS,
    });
    await seedTicketsAndSales(menu);
  }
  sessionStorage.setItem(DEMO_UNLOCK_KEY, '1');
}
