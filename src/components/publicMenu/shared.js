// Shared by every public menu view: the visit tracker, modifier lookup, and styles.

// One public menu per page load, so the tracker can live at module scope and
// deep buttons (WhatsApp) reach it without prop drilling. Null on TV/print.
let menuTracker = null;
export const trackMenu = (event, extra) => menuTracker?.track(event, extra);
export const hasMenuTracker = () => !!menuTracker;
export const setMenuTracker = (t) => { menuTracker?.stop(); menuTracker = t; };

export function mapGroups(groups) {
  const m = new Map();
  (groups || []).forEach(g => m.set(g.id, g));
  return m;
}










