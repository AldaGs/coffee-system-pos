import { Icon } from '@iconify/react';
import { updateMenu } from '../../../api/menus';
import { FONT_PRESETS } from '../../../utils/menuTheme';
import { useTranslation } from '../../../hooks/useTranslation';
import Field from './Field';
import ms from './menuShared.module.css';
import css from './ThemeEditor.module.css';

// Phase 4b theme tokens. Writes onto menu.data.theme. Defaults (left empty)
// let the template fall back to its built-in look, so adopting themes is
// opt-in and reversible per token.
export function ThemeEditor({ menu, data, onChange, showAlert }) {
  const { t } = useTranslation();
  const theme = data.theme || {};

  async function patchTheme(patch) {
    try {
      const next = { ...theme, ...patch };
      // Strip empty strings so applyTheme() falls back cleanly.
      for (const k of Object.keys(patch)) {
        if (next[k] === '' || next[k] == null) delete next[k];
      }
      await updateMenu(menu.id, { data: { ...data, theme: next } });
      onChange();
    } catch (err) { showAlert?.('Error', err.message); }
  }

  return (
    <div className={`ui-sep-t ui-sep--dashed ui-stack ui-gap-5 ${css.stackStyle}`}>
      <p className={`ui-text-muted ui-fs-sm ui-fw-heavy ${css.style}`}>{t('menusTab.style')}</p>

      <div className={`ui-gap-4 ${css.boxFont}`}>
        <Field label={t('menusTab.font')}>
          <select value={theme.font_preset || 'system'} onChange={e => patchTheme({ font_preset: e.target.value })} className={ms.inputStyle}>
            {Object.entries(FONT_PRESETS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </Field>
        <Field label={t('menusTab.density')}>
          <div className="ui-flex ui-gap-1">
            {[
              { id: 'compact', label: t('menusTab.densityCompact') },
              { id: 'cozy',    label: t('menusTab.densityCozy') },
              { id: 'roomy',   label: t('menusTab.densityRoomy') }
            ].map(d => {
              const on = (theme.density || 'cozy') === d.id;
              return (
                <button key={d.id} onClick={() => patchTheme({ density: d.id })} className={`ui-r-sm ui-border ui-flex-1 ui-fs-xs ui-fw-bold ui-clickable ${css.row} ${(on) ? css.rowOn : css.rowOff}`}>{d.label}</button>
              );
            })}
          </div>
        </Field>
      </div>

      <div className={`ui-gap-4 ${css.boxColorBackground}`}>
        <ColorField label={t('menusTab.colorBackground')} value={theme.background} onClear={() => patchTheme({ background: '' })} onChange={v => patchTheme({ background: v })} />
        <ColorField label={t('menusTab.colorText')} value={theme.text}       onClear={() => patchTheme({ text: '' })}       onChange={v => patchTheme({ text: v })} />
        <ColorField label={t('menusTab.colorAccent')} value={theme.accent}     onClear={() => patchTheme({ accent: '' })}     onChange={v => patchTheme({ accent: v })} />
      </div>

      <Field label={t('menusTab.googleFont')}>
        <input
          type="url"
          placeholder="https://fonts.googleapis.com/css2?family=Playfair+Display&display=swap"
          defaultValue={theme.google_font_url || ''}
          onBlur={e => patchTheme({ google_font_url: e.target.value.trim() })}
 className={ms.inputStyle}
        />
      </Field>

      <label className={`ui-row ui-gap-3 ui-clickable ${css.hideTitle}`}>
        <input type="checkbox" className="switch" checked={!!theme.hide_title} onChange={e => patchTheme({ hide_title: e.target.checked })} />
        {t('menusTab.hideTitle')}
      </label>

      <Field label={t('menusTab.orderLogo')}>
        <input
          type="url"
          placeholder={t('menusTab.orderLogoPlaceholder')}
          defaultValue={theme.logo_url || ''}
          onBlur={e => patchTheme({ logo_url: e.target.value.trim() })}
 className={ms.inputStyle}
        />
      </Field>

      <Field label={t('menusTab.homeUrl')}>
        <input
          type="url"
          placeholder={t('menusTab.homeUrlPlaceholder')}
          defaultValue={theme.home_url || ''}
          onBlur={e => patchTheme({ home_url: e.target.value.trim() })}
 className={ms.inputStyle}
        />
      </Field>

      <Field label={t('menusTab.customCss')}>
        <textarea
          rows={6}
          placeholder=".tp-order button { border-radius: 999px; }"
          defaultValue={theme.custom_css || ''}
          onBlur={e => patchTheme({ custom_css: e.target.value })}
          className={`${ms.inputStyle} ${css.textarea}`}
        />
      </Field>
    </div>
  );
}

function ColorField({ label, value, onChange, onClear }) {
  const { t } = useTranslation();
  return (
    <Field label={label}>
      <div className="ui-row ui-gap-2">
        <input
          type="color"
          value={value || '#000000'}
          onChange={e => onChange(e.target.value)}
          className={`ui-border ui-r-xs ui-clickable ${css.input}`}
        />
        <code className="ui-flex-1 ui-text-muted ui-fs-xs">{value || 'auto'}</code>
        {value && (
          <button onClick={onClear} title={t('menusTab.clear')} className={`ui-text-muted ui-clickable ${css.btnClear}`}>
            <Icon icon="lucide:x" />
          </button>
        )}
      </div>
    </Field>
  );
}
