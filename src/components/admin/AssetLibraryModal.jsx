// Asset library — browse every image uploaded for menu items, see which items
// use each one, reuse an existing image (no re-upload), upload a new one, and
// delete assets that nothing references. Images are stored content-addressed
// (see api/menuImages.js) so picking an existing asset for a new item costs
// zero extra storage.
//
// Two entry points, same component:
//   • Picker  — opened from an item row; clicking an asset assigns it (onSelect).
//   • Manager — opened from the toolbar; focus is on usage + cleanup.
// `onSelect` being present is what enables the per-asset "Usar" action.

import { Icon } from '@iconify/react';
import s from './AssetLibraryModal.module.css';

function formatSize(bytes) {
  if (!bytes && bytes !== 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function AssetLibraryModal({
  assets,
  usageByPath,        // Map<path, string[]> — item names using each asset
  loading,
  busy,
  onSelect,           // optional — (url) => void; presence enables "Usar"
  onUploadNew,        // () => void — triggers the parent's file picker + crop
  onDelete,           // (path) => void
  onClose,
}) {
  return (
    <div className={s.overlay} onClick={onClose}>
      <div className={s.modal} onClick={e => e.stopPropagation()}>
        <header className={s.header}>
          <div>
            <h3 className={`ui-fs-lg ui-fw-heavy ${s.title}`}>Biblioteca de imágenes</h3>
            <p className={`ui-text-muted ui-fs-sm ${s.text}`}>
              {onSelect ? 'Elige una imagen existente o sube una nueva.' : 'Imágenes en uso y disponibles para reutilizar.'}
            </p>
          </div>
          <button onClick={onClose} className={s.closeBtn} aria-label="Cerrar"><Icon icon="lucide:x" /></button>
        </header>

        <div className={s.toolbar}>
          <span className="ui-text-muted ui-fs-sm ui-fw-bold">
            {assets.length} {assets.length === 1 ? 'imagen' : 'imágenes'}
          </span>
          <button onClick={onUploadNew} disabled={busy} className={s.uploadBtn}>
            <Icon icon="lucide:upload" /> Subir nueva
          </button>
        </div>

        <div className={s.body}>
          {loading ? (
            <div className={s.empty}><Icon icon="lucide:loader-2" className="spin" /> Cargando…</div>
          ) : assets.length === 0 ? (
            <div className={s.empty}>
              <Icon icon="lucide:image" className={s.Icon} />
              <p className={s.text2}>Aún no hay imágenes. Sube la primera.</p>
            </div>
          ) : (
            <div className={s.grid}>
              {assets.map(asset => {
                const users = usageByPath?.get(asset.path) || [];
                const inUse = users.length > 0;
                return (
                  <div key={asset.path} className={s.card}>
                    <div className={s.thumbWrap}>
                      <img src={asset.url} alt="" className={s.thumbImg} loading="lazy" />
                      {inUse && (
                        <span className={s.usageBadge} title={users.join(', ')}>
                          <Icon icon="lucide:link" className={s.Icon2} />
                          {users.length}
                        </span>
                      )}
                    </div>
                    <div className={s.cardMeta}>
                      <span className="ui-text-muted ui-fs-xs">{formatSize(asset.size)}</span>
                      <div className="ui-flex ui-gap-2">
                        {onSelect && (
                          <button
                            onClick={() => onSelect(asset.url)}
                            disabled={busy}
 className={s.useBtn}
                            title="Usar esta imagen"
                          >
                            <Icon icon="lucide:check" /> Usar
                          </button>
                        )}
                        <button
                          onClick={() => onDelete(asset.path)}
                          disabled={busy || inUse}
                          className={s.delBtn} style={{ opacity: inUse ? 0.35 : 1, cursor: inUse ? 'not-allowed' : 'pointer' }}
                          title={inUse ? `En uso por: ${users.join(', ')}` : 'Eliminar'}
                        >
                          <Icon icon="lucide:trash-2" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


export default AssetLibraryModal;
