// TablesTab — manage floor plans for the tables register layout. Each floor is
// one room/zone holding a drag-and-drop layout of tables (see docs/tables.md).
// Mirrors MenusTab's shape: list / create / rename / delete, with the visual
// editor opening full-screen over the tab.

import { useEffect, useEffectEvent, useState } from 'react';
import { Icon } from '@iconify/react';
import { loadFloors, addFloor, updateFloor, deleteFloor } from '../../api/floors';
import { tablesOf } from '../../utils/floorDocument';
import FloorEditor from '../floor/FloorEditor';
import InfoTip from '../shared/InfoTip';
import { useTranslation } from '../../hooks/useTranslation';
import css from './TablesTab.module.css';

function TablesTab({ showAlert, showConfirm }) {
  const { t } = useTranslation();
  const [floors, setFloors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState(null);

  async function reload() {
    try { setFloors(await loadFloors()); }
    catch (err) { showAlert?.('Error', err.message); }
    finally { setLoading(false); }
  }
  // Load once on mount; reload is also called imperatively after mutations.
  const loadOnMount = useEffectEvent(() => { reload(); });
  useEffect(() => { loadOnMount(); }, []);

  async function handleCreate() {
    const name = newName.trim();
    if (!name) return;
    try {
      const id = await addFloor({ name });
      setNewName('');
      await reload();
      setEditingId(id);
    } catch (err) { showAlert?.('Error', err.message); }
  }

  async function handleRename(floor) {
    const name = window.prompt(t('floors.renamePrompt'), floor.name)?.trim();
    if (!name || name === floor.name) return;
    try { await updateFloor(floor.id, { name }); await reload(); }
    catch (err) { showAlert?.('Error', err.message); }
  }

  function handleDelete(floor) {
    showConfirm?.(
      t('floors.deleteTitle'),
      t('floors.deleteDesc').replace('{name}', floor.name),
      async () => {
        try { await deleteFloor(floor.id); await reload(); }
        catch (err) { showAlert?.('Error', err.message); }
      }
    );
  }

  const editing = floors.find(f => f.id === editingId) || null;
  if (editing) {
    return (
      <FloorEditor
        floor={editing}
        showAlert={showAlert}
        onClose={async (saved) => { setEditingId(null); if (saved) await reload(); }}
      />
    );
  }

  return (
    <div className={css.boxTitle}>
      <div className={css.boxTitle2}>
        <h2 className={`ui-row ui-gap-3 ${css.title}`}>
          <Icon icon="lucide:armchair" className={css.Icon} />
          {t('floors.title')}
          <InfoTip text={t('pageInfo.tables')} section="tables" />
        </h2>
        <p className={`ui-text-muted ui-fs-sm ${css.subtitle}`}>
          {t('floors.subtitle')}
        </p>
      </div>

      <div className={`ui-flex ui-gap-3 ${css.boxTitle2}`}>
        <input
          value={newName}
          onChange={e => setNewName(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') handleCreate(); }}
          placeholder={t('floors.namePlaceholder')}
          className={`ui-r-sm ui-border ui-flex-1 ui-text-main ${css.rowNamePlaceholder}`}
        />
        <button onClick={handleCreate} disabled={!newName.trim()}
          className={`ui-r-sm ui-fw-bold ui-clickable ${css.btnCreate} ${(newName.trim()) ? css.btnCreateOn : css.btnCreateOff}`}>
          {t('floors.btnCreate')}
        </button>
      </div>

      {loading ? (
        <p className="ui-text-muted">{t('floors.loading')}</p>
      ) : floors.length === 0 ? (
        <div className={`ui-border ui-sep--dashed ui-r-md ui-text-muted ${css.boxEmpty}`}>
          <Icon icon="lucide:armchair" className={css.Icon2} />
          <p className={css.empty}>{t('floors.empty')}</p>
        </div>
      ) : (
        <div className="ui-stack ui-gap-4">
          {floors.map(floor => {
            const count = tablesOf(floor.document).length;
            return (
              <div key={floor.id} className={`ui-r-md ui-border ui-row ui-gap-4 ${css.rowTitleEdit}`}>
                <Icon icon="lucide:map" className={css.Icon3} />
                <div className="ui-grow">
                  <div className="ui-fw-bold">{floor.name}</div>
                  <div className="ui-text-muted ui-fs-sm">
                    {count} {count === 1 ? t('floors.table') : t('floors.tables')}{floor.zone ? ` · ${floor.zone}` : ''}
                  </div>
                </div>
                <button onClick={() => setEditingId(floor.id)} title={t('floors.titleEdit')}
                  style={iconBtn('primary')}><Icon icon="lucide:pencil" /></button>
                <button onClick={() => handleRename(floor)} title={t('floors.titleRename')}
                  style={iconBtn()}><Icon icon="lucide:text-cursor-input" /></button>
                <button onClick={() => handleDelete(floor)} title={t('floors.titleDelete')}
                  style={iconBtn('danger')}><Icon icon="lucide:trash-2" /></button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function iconBtn(kind) {
  const base = { width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 'var(--r-sm)', cursor: 'pointer', border: '1px solid var(--border)', background: 'var(--bg-main)', color: 'var(--text-main)' };
  if (kind === 'primary') return { ...base, background: 'var(--brand-color, #3498db)', color: '#fff', border: 'none' };
  if (kind === 'danger') return { ...base, color: 'var(--danger, #e74c3c)' };
  return base;
}

export default TablesTab;
