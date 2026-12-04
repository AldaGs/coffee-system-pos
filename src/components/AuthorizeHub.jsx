import { useState, useEffect } from 'react';
import { Icon } from '@iconify/react';
import { supabase } from '../supabaseClient';

// --- Suite SSO hub (tinypos is the login owner for the whole suite) ----------
//
// A consumer app (tinykds / tinybooks / tinylogistics) with no local session
// sends the user here:  https://tinypos.app/authorize?return=<its-url>
//
// If tinypos already has a Supabase session on THIS device we hand it straight
// back; otherwise we show a login form and hand off on success. We hand back
// BOTH the session tokens AND the Supabase connection (project url + anon key)
// so the consumer inherits everything from tinypos and never needs its own
// setup/login — tinypos is the single source of truth. Everything travels in
// the URL *fragment* (never the query string) so it is never sent to a server
// or written to server logs, and the consumer strips it immediately
// (see hubAuth.js). The anon key is a publishable client key, safe to pass.
//
// SECURITY: the `return` origin MUST be on the allowlist below. Without this
// check the endpoint would be an open redirect that leaks a live session to
// any attacker-controlled URL. Add real suite origins via VITE_SUITE_ORIGINS
// (comma-separated) at build time; localhost is allowed for dev.
const ALLOWED_RETURN_ORIGINS = (
  import.meta.env.VITE_SUITE_ORIGINS ||
  'https://tinylogistics.online,https://tinybook.online'
)
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

// Normalize an origin to protocol + apex host (strip a leading `www.`) so that
// both apex and www. variants of an allowed domain match a single allowlist
// entry — the sites are served from www., but entries are written apex-only.
function originKey(raw) {
  try {
    const u = new URL(raw);
    return `${u.protocol}//${u.hostname.replace(/^www\./, '')}`;
  } catch {
    return null;
  }
}

const ALLOWED_KEYS = ALLOWED_RETURN_ORIGINS.map(originKey).filter(Boolean);

// The hub's own Supabase connection — the same values the tinypos client reads
// (SetupScreen writes them to localStorage; env is the fallback). Handed to
// consumers so they talk to the exact project tinypos is on.
function hubConnection() {
  const url = localStorage.getItem('tinypos_supabase_url') || import.meta.env.VITE_SUPABASE_URL;
  const anonKey = localStorage.getItem('tinypos_supabase_anon_key') || import.meta.env.VITE_SUPABASE_ANON_KEY;
  return url && anonKey ? { url, anonKey } : null;
}

function safeReturnUrl(raw) {
  if (!raw) return null;
  try {
    const u = new URL(raw);
    const isLocalhost = u.hostname === 'localhost' || u.hostname === '127.0.0.1';
    if (u.protocol !== 'https:' && !isLocalhost) return null;
    if (!isLocalhost && !ALLOWED_KEYS.includes(originKey(u.origin))) return null;
    return u;
  } catch {
    return null;
  }
}

function handOff(returnUrl, session) {
  // Carry the full standard implicit-flow field set so the consumer's built-in
  // supabase `detectSessionInUrl` can adopt this natively too (belt-and-braces
  // with hubAuth.js:consumeHubCallback). No `type` field → not treated as an
  // invite/recovery link by apps that special-case those (e.g. tinylogistics).
  const conn = hubConnection();
  const frag = new URLSearchParams({
    access_token: session.access_token,
    refresh_token: session.refresh_token,
    expires_in: String(session.expires_in ?? 3600),
    expires_at: String(session.expires_at ?? ''),
    token_type: session.token_type || 'bearer',
    // Connection pair so the consumer inherits tinypos's project (hub wins,
    // overwriting any stale local connection — keeps session + project matched).
    ...(conn ? { supabase_url: conn.url, supabase_anon_key: conn.anonKey } : {}),
  });
  // replace() so the hub page isn't left in the consumer's back-history.
  window.location.replace(`${returnUrl.origin}${returnUrl.pathname}#${frag.toString()}`);
}

export default function AuthorizeHub() {
  // checking → looking for an existing session; login → show form;
  // redirecting → handing off; denied → bad/missing return target.
  const [status, setStatus] = useState('checking');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Read once: a new URL object each render would re-run the effect below.
  const [returnUrl] = useState(() => safeReturnUrl(
    new URLSearchParams(window.location.search).get('return')
  ));

  useEffect(() => {
    if (!returnUrl) {
      setStatus('denied');
      return;
    }
    if (!supabase) {
      // tinypos isn't set up in THIS browser. It's the source of truth for
      // modifying the DB, but a device without tinypos should still be able to
      // connect the app directly. Bounce back with a flag so the consumer falls
      // back to its own setup/login. (returnUrl is already allowlist-checked, so
      // this is not an open redirect.)
      setStatus('redirecting');
      window.location.replace(`${returnUrl.origin}${returnUrl.pathname}#hub_unavailable=1`);
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        setStatus('redirecting');
        handOff(returnUrl, data.session);
      } else {
        setStatus('login');
      }
    });
  }, [returnUrl]);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    const { data, error: err } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (err) {
      setError(err.message || 'No se pudo iniciar sesión');
      return;
    }
    setStatus('redirecting');
    handOff(returnUrl, data.session);
  };

  const shell = (children) => (
    <div className="ui-center" style={{ height: '100dvh', backgroundColor: 'var(--bg-app)', fontFamily: 'var(--font-main, system-ui)', padding: 20 }}>
      <div className="fade-in ui-r-xl ui-border" style={{ background: 'var(--bg-surface)', padding: 40, width: '100%', maxWidth: 400, boxShadow: '0 20px 50px rgba(0,0,0,0.1)' }}>
        {children}
      </div>
    </div>
  );

  if (status === 'denied') {
    return shell(
      <div style={{ textAlign: 'center' }}>
        <div className="ui-fs-3xl" style={{ marginBottom: 12 }}>🚫</div>
        <h2 className="ui-text-main ui-fs-xl ui-fw-heavy" style={{ margin: '0 0 8px' }}>Solicitud no válida</h2>
        <p className="ui-text-muted ui-fs-md" style={{ margin: 0 }}>
          El destino de acceso no está autorizado.
        </p>
      </div>
    );
  }

  if (status === 'checking' || status === 'redirecting') {
    return shell(
      <div style={{ textAlign: 'center' }}>
        <div className="spinner" />
        <p className="ui-text-muted ui-fs-md" style={{ marginTop: 16 }}>
          {status === 'redirecting' ? 'Redirigiendo…' : 'Comprobando sesión…'}
        </p>
      </div>
    );
  }

  // status === 'login'
  return shell(
    <>
      <div style={{ textAlign: 'center', marginBottom: 30 }}>
        <div className="ui-r-xl ui-center ui-text-brand ui-fs-3xl" style={{ width: 80, height: 80, background: 'rgba(52,152,219,0.1)', margin: '0 auto 15px' }}>
          <Icon icon="lucide:log-in" />
        </div>
        <h2 className="ui-text-main ui-fs-2xl ui-fw-heavy" style={{ margin: '0 0 8px' }}>Iniciar sesión</h2>
        <p className="ui-text-muted ui-fs-md" style={{ margin: 0 }}>
          Accede una vez para toda la suite.
        </p>
      </div>

      <form onSubmit={submit} className="ui-stack ui-gap-6">
        <div className="ui-stack ui-gap-3">
          <label className="ui-text-main ui-fs-sm ui-fw-bold">Correo</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus style={inputStyle} />
        </div>
        <div className="ui-stack ui-gap-3">
          <label className="ui-text-main ui-fs-sm ui-fw-bold">Contraseña</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required style={inputStyle} />
        </div>
        <button type="submit" disabled={busy} className="ui-r-md ui-center ui-gap-4 ui-fs-lg ui-fw-bold" style={{ padding: 18, background: '#f28b05', color: 'white', border: 'none', cursor: busy ? 'wait' : 'pointer', marginTop: 10, opacity: busy ? 0.7 : 1 }}>
          <Icon icon="lucide:shield-check" />
          <span>{busy ? 'Autenticando…' : 'Entrar'}</span>
        </button>
        {error && (
          <div className="ui-r-md ui-flex ui-gap-4 ui-fs-sm" style={{ background: 'rgba(231,76,60,0.08)', border: '1px solid rgba(231,76,60,0.25)', color: '#c0392b', padding: '10px 14px', alignItems: 'flex-start' }}>
            <Icon icon="lucide:alert-circle" style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{error}</span>
          </div>
        )}
      </form>
    </>
  );
}

const inputStyle = { width: '100%', padding: 12, borderRadius: 'var(--r-md)', border: '1px solid var(--border)', background: 'var(--bg-main)', color: 'var(--text-main)', fontSize: '1rem', boxSizing: 'border-box' };
