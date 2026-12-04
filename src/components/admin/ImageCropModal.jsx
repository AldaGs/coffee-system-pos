// Interactive crop + zoom for menu item photos. Wraps react-easy-crop with
// an aspect-ratio preset row + zoom slider. The owner picks any ratio
// (Original / 1:1 / 4:3 / 16:9) — items can be food shots, decorative
// graphics, anything — so we don't force square.
//
// On confirm: parent gets back ({ blob, pixels }) for upload.

import { useCallback, useEffect, useState } from 'react';
import Cropper from 'react-easy-crop';
import { Icon } from '@iconify/react';
import { cropToWebpBlob } from '../../api/menuImages';
import css from './ImageCropModal.module.css';

const ASPECT_PRESETS = [
  { id: 'original', label: 'Original', value: null },
  { id: 'square',   label: '1:1',      value: 1 },
  { id: '4-3',      label: '4:3',      value: 4 / 3 },
  { id: '16-9',     label: '16:9',     value: 16 / 9 },
];

function ImageCropModal({ imageSrc, onConfirm, onCancel }) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [aspectId, setAspectId] = useState('original');
  const [originalAspect, setOriginalAspect] = useState(1);
  const [croppedPixels, setCroppedPixels] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const img = new Image();
    img.onload = () => setOriginalAspect(img.naturalWidth / img.naturalHeight);
    img.src = imageSrc;
  }, [imageSrc]);

  const aspect = (() => {
    const preset = ASPECT_PRESETS.find(p => p.id === aspectId);
    if (preset?.value) return preset.value;
    return originalAspect;
  })();

  const onCropComplete = useCallback((_, areaPixels) => {
    setCroppedPixels(areaPixels);
  }, []);

  const handleConfirm = async () => {
    if (!croppedPixels) return;
    setBusy(true);
    try {
      const blob = await cropToWebpBlob(imageSrc, croppedPixels);
      onConfirm(blob);
    } catch (err) {
      console.error('crop failed:', err);
      setBusy(false);
    }
  };

  return (
    <div className={css.overlay} onClick={onCancel}>
      <div className={css.modal} onClick={e => e.stopPropagation()}>
        <header className={css.header}>
          <h3 className={`ui-fs-lg ui-fw-heavy ${css.title}`}>Recortar imagen</h3>
          <button onClick={onCancel} className={css.closeBtn} aria-label="Cerrar">
            <Icon icon="lucide:x" />
          </button>
        </header>

        <div className={css.cropperContainer}>
          <Cropper
            image={imageSrc}
            crop={crop}
            zoom={zoom}
            aspect={aspect}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={onCropComplete}
            restrictPosition={false}
          />
        </div>

        <div className={css.controls}>
          <div className={css.presetRow}>
            {ASPECT_PRESETS.map(p => (
              <button
                key={p.id}
                onClick={() => setAspectId(p.id)}
                className={css.presetBtn} style={{ background: aspectId === p.id ? 'var(--brand-color)' : 'var(--bg-main)', color: aspectId === p.id ? 'white' : 'var(--text-main)', border: aspectId === p.id ? 'none' : '1px solid var(--border)' }}
              >
                {p.label}
              </button>
            ))}
          </div>

          <label className={css.zoomLabel}>
            <Icon icon="lucide:zoom-in" />
            <input
              type="range"
              min={1}
              max={4}
              step={0.05}
              value={zoom}
              onChange={e => setZoom(Number(e.target.value))}
 className="ui-flex-1"
            />
          </label>

          <div className={css.actionRow}>
            <button onClick={onCancel} className={css.cancelBtn}>Cancelar</button>
            <button
              onClick={handleConfirm}
              disabled={busy || !croppedPixels}
              className={css.confirmBtn} style={{ opacity: busy || !croppedPixels ? 0.6 : 1, cursor: busy || !croppedPixels ? 'wait' : 'pointer' }}
            >
              <Icon icon="lucide:check" />
              {busy ? 'Procesando…' : 'Usar imagen'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}













export default ImageCropModal;
