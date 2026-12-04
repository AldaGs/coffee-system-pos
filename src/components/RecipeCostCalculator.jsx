import { useState, useEffect } from 'react';
import { Icon } from '@iconify/react';
import { toCents, formatForDisplay } from '../utils/moneyUtils';

const UNITS = ['g', 'ml', 'pza'];

function emptyIngredient() {
  return { id: Date.now() + Math.random(), name: '', qty: '', unit: 'g', costPerUnit: '' };
}

export default function RecipeCostCalculator() {
  useEffect(() => {
    document.body.style.overflow = 'auto';
    return () => { document.body.style.overflow = ''; };
  }, []);

  const [recipeName, setRecipeName] = useState('');
  const [ingredients, setIngredients] = useState([emptyIngredient()]);
  const [targetMargin, setTargetMargin] = useState(30);
  const [customPrice, setCustomPrice] = useState('');

  function addIngredient() {
    setIngredients(prev => [...prev, emptyIngredient()]);
  }

  function removeIngredient(id) {
    if (ingredients.length > 1) {
      setIngredients(prev => prev.filter(i => i.id !== id));
    }
  }

  function updateIngredient(id, field, value) {
    setIngredients(prev => prev.map(i => i.id === id ? { ...i, [field]: value } : i));
  }

  function loadExample() {
    setRecipeName('Latte');
    setIngredients([
      { id: Date.now() + 1, name: 'Espresso', qty: '18', unit: 'g', costPerUnit: '0.25' },
      { id: Date.now() + 2, name: 'Leche', qty: '180', unit: 'ml', costPerUnit: '0.03' },
      { id: Date.now() + 3, name: 'Vaso', qty: '1', unit: 'pza', costPerUnit: '2.50' },
    ]);
    setTargetMargin(25);
  }

  function reset() {
    setRecipeName('');
    setIngredients([emptyIngredient()]);
    setTargetMargin(30);
    setCustomPrice('');
  }

  const totalCost = ingredients.reduce((sum, ing) => {
    const qty = parseFloat(ing.qty) || 0;
    const cpu = parseFloat(ing.costPerUnit) || 0;
    return sum + qty * cpu;
  }, 0);

  const recommendedPrice = totalCost > 0 ? totalCost / (targetMargin / 100) : 0;
  const expectedProfit = recommendedPrice - totalCost;

  const fmt = (n) => n.toLocaleString('es-MX', { style: 'currency', currency: 'MXN', minimumFractionDigits: 2 });

  return (
    <div className="ui-stack" style={{
      minHeight: '100dvh',
      backgroundColor: 'var(--bg-main, #f4f6f8)',
      fontFamily: 'var(--font-main, system-ui)',
      color: 'var(--text-main, #111827)',
      overflow: 'auto'
    }}>
      {/* NAV */}
      <nav className="ui-row ui-spread" style={{ padding: '20px 5%', backgroundColor: 'var(--bg-surface, white)', borderBottom: '1px solid var(--border, #e5e7eb)', position: 'sticky', top: 0, zIndex: 10 }}>
        <div className="ui-row ui-gap-4">
          <img src="/icon.svg" alt="tinypos" className="ui-r-md" style={{ width: '40px', height: '40px' }} />
          <span className="ui-text-main ui-fs-lg ui-fw-heavy" style={{ letterSpacing: '-0.5px' }}>tinypos</span>
          <span className="ui-text-muted ui-fs-xl" style={{ fontWeight: '300' }}>/</span>
          <span className="ui-text-muted ui-fs-md ui-fw-bold">Calculadora de Recetas</span>
        </div>
        <a
          href="/"
          className="ui-r-md ui-border ui-row ui-gap-2 ui-text-muted ui-fs-md ui-fw-bold" style={{ textDecoration: 'none', padding: '8px 16px', transition: 'all 0.2s' }}
        >
          <Icon icon="lucide:arrow-left" />
          Volver
        </a>
      </nav>

      {/* BODY */}
      <main className="ui-flex-1" style={{ padding: 'clamp(32px, 6vw, 64px) 5%', maxWidth: '1000px', margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>

        {/* HEADER */}
        <div className="ui-flex ui-spread ui-wrap ui-gap-6" style={{ marginBottom: '32px', alignItems: 'flex-start' }}>
          <div>
            <h1 className="ui-text-main ui-fw-heavy" style={{ fontSize: 'clamp(1.8rem, 5vw, 2.5rem)', margin: '0 0 10px', letterSpacing: '-1px' }}>
              Constructor de Recetas
            </h1>
            <p className="ui-text-muted ui-fs-lg" style={{ margin: 0 }}>
              Calcula costos y márgenes de ganancia en tiempo real.
            </p>
          </div>
          <button
            onClick={loadExample}
            className="ui-r-md ui-row ui-gap-3 ui-fw-bold ui-clickable" style={{ padding: '12px 24px', background: 'var(--brand-color, #f28b05)', color: 'white', border: 'none', boxShadow: '0 4px 12px rgba(242, 139, 5, 0.2)' }}
          >
            <Icon icon="lucide:coffee" />
            Cargar ejemplo
          </button>
        </div>

        <div className="ui-stack ui-gap-8">

          {/* RECIPE INFO */}
          <div className="ui-r-xl ui-border ui-stack ui-gap-3" style={{ background: 'var(--bg-surface, white)', padding: '24px', boxShadow: 'var(--shadow-card)' }}>
            <label className="ui-row ui-gap-3 ui-text-main ui-fw-bold">
              <Icon icon="lucide:tag" style={{ color: 'var(--brand-color)' }} />
              Nombre de la receta
            </label>
            <input
              value={recipeName}
              onChange={e => setRecipeName(e.target.value)}
              placeholder="Ej. Latte de Vainilla"
              className="ui-border ui-r-md ui-text-main ui-fs-lg ui-fw-bold" style={{ padding: '14px', background: 'var(--bg-main)', outline: 'none' }}
            />
          </div>

          {/* INGREDIENTS LIST */}
          <div className="ui-r-xl ui-border" style={{ background: 'var(--bg-surface, white)', padding: '24px', boxShadow: 'var(--shadow-card)' }}>
            <div className="ui-sep-b ui-row ui-spread ui-wrap ui-gap-4" style={{ marginBottom: '24px', paddingBottom: '16px' }}>
              <h3 className="ui-row ui-gap-4 ui-text-main" style={{ margin: 0 }}>
                <Icon icon="lucide:list-ordered" style={{ color: 'var(--brand-color)' }} />
                Ingredientes y Costos
              </h3>
              <button onClick={addIngredient} className="ui-r-md ui-row ui-gap-3 ui-text-brand ui-fw-bold ui-clickable" style={{ padding: '10px 20px', background: 'rgba(242, 139, 5, 0.1)', border: '1px solid var(--brand-color)' }}>
                <Icon icon="lucide:plus-circle" />
                Agregar fila
              </button>
            </div>

            <div className="ui-stack ui-gap-4">
              {ingredients.map((ing, idx) => {
                const rowCost = (parseFloat(ing.qty) || 0) * (parseFloat(ing.costPerUnit) || 0);
                return (
                  <div key={ing.id} className="recipe-ingredient-row ui-r-lg ui-border ui-gap-4" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1.2fr) 44px', alignItems: 'center', background: 'var(--bg-main)', padding: '12px' }}>

                    <input
                      value={ing.name}
                      onChange={e => updateIngredient(ing.id, 'name', e.target.value)}
                      placeholder={`Ingrediente ${idx + 1}`}
                      className="ui-r-md ui-border ui-text-main" style={{ padding: '12px', background: 'var(--bg-surface)', outline: 'none' }}
                    />

                    <div className="ui-border ui-r-md ui-row" style={{ background: 'var(--bg-surface)', overflow: 'hidden' }}>
                      <input
                        type="number"
                        placeholder="Cant"
                        value={ing.qty}
                        onChange={e => updateIngredient(ing.id, 'qty', e.target.value)}
                        className="ui-text-main" style={{ width: '100%', padding: '12px', border: 'none', background: 'transparent', outline: 'none', textAlign: 'right' }}
                      />
                      <select
                        value={ing.unit}
                        onChange={e => updateIngredient(ing.id, 'unit', e.target.value)}
                        className="ui-text-muted ui-fs-sm ui-fw-bold" style={{ padding: '0 8px', background: 'rgba(0,0,0,0.03)', border: 'none', height: '42px', outline: 'none' }}
                      >
                        {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                      </select>
                    </div>

                    <div className="ui-border ui-r-md ui-row" style={{ background: 'var(--bg-surface)', paddingLeft: '10px' }}>
                      <span className="ui-text-muted ui-fs-sm ui-fw-bold">$</span>
                      <input
                        type="number"
                        step="0.01"
                        placeholder="Costo u."
                        value={ing.costPerUnit}
                        onChange={e => updateIngredient(ing.id, 'costPerUnit', e.target.value)}
                        className="ui-text-main" style={{ width: '100%', padding: '12px', border: 'none', background: 'transparent', outline: 'none' }}
                      />
                    </div>

                    <div className="ui-r-md ui-border ui-text-main ui-fw-heavy" style={{ padding: '12px', background: 'var(--bg-surface)', textAlign: 'right' }}>
                      {formatForDisplay(toCents(rowCost))}
                    </div>

                    <button
                      onClick={() => removeIngredient(ing.id)}
                      disabled={ingredients.length === 1}
                      className="ui-r-md ui-flex" style={{ padding: '10px', background: 'rgba(231, 76, 60, 0.05)', color: '#e74c3c', border: 'none', cursor: ingredients.length === 1 ? 'default' : 'pointer', opacity: ingredients.length === 1 ? 0.3 : 1 }}
                    >
                      <Icon icon="lucide:trash-2" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* PROFIT ENGINE */}
          <div className="ui-gap-8" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>

            {/* TARGET FOOD COST */}
            <div className="ui-r-xl ui-border" style={{ background: 'var(--bg-surface, white)', padding: '24px', boxShadow: 'var(--shadow-card)', borderTop: '2px solid var(--brand-color)' }}>
              <h3 className="ui-row ui-gap-4 ui-text-main ui-fs-lg ui-fw-heavy" style={{ marginTop: 0, marginBottom: '24px' }}>
                <Icon icon="lucide:target" style={{ color: 'var(--brand-color)' }} />
                Food Cost Objetivo
              </h3>

              <div className="ui-stack ui-gap-6" style={{ marginBottom: '32px' }}>
                <div className="ui-row ui-spread">
                  <span className="ui-text-main ui-fs-3xl ui-fw-heavy">{targetMargin}%</span>
                </div>
                <input
                  type="range" min="10" max="60"
                  value={targetMargin}
                  onChange={(e) => setTargetMargin(parseFloat(e.target.value))}
                  className="ui-r-xxs" style={{ width: '100%', height: '8px', accentColor: 'var(--brand-color)' }}
                />
              </div>

              <div className="ui-stack ui-gap-5">
                <div className="ui-r-lg" style={{ padding: '20px', background: 'var(--bg-main)', textAlign: 'center' }}>
                  <p className="ui-text-muted ui-fs-xs ui-fw-bold" style={{ margin: '0 0 4px 0', textTransform: 'uppercase', letterSpacing: '1px' }}>Costo total de insumos</p>
                  <div className="ui-text-main ui-fs-xl ui-fw-heavy">{fmt(totalCost)}</div>
                </div>

                <div className="ui-r-lg" style={{ padding: '24px', background: 'rgba(39, 174, 96, 0.05)', border: '1px solid rgba(39, 174, 96, 0.2)', textAlign: 'center' }}>
                  <p className="ui-fs-sm ui-fw-heavy" style={{ color: '#27ae60', margin: '0 0 4px 0' }}>Precio Sugerido</p>
                  <div className="ui-fw-heavy" style={{ fontSize: '3rem', color: '#27ae60', letterSpacing: '-1px' }}>{fmt(recommendedPrice)}</div>
                  <div className="ui-center ui-gap-1 ui-fs-sm ui-fw-bold" style={{ color: '#27ae60', marginTop: '4px' }}>
                    <Icon icon="lucide:trending-up" />
                    Ganancia bruta: {fmt(expectedProfit)}
                  </div>
                </div>
              </div>
            </div>

            {/* WHAT-IF ANALYSIS */}
            <div className="ui-r-xl ui-border" style={{ background: 'var(--bg-surface, white)', padding: '24px', boxShadow: 'var(--shadow-card)' }}>
              <h3 className="ui-row ui-gap-4 ui-text-main ui-fs-lg ui-fw-heavy" style={{ marginTop: 0, marginBottom: '8px' }}>
                <Icon icon="lucide:calculator" style={{ color: 'var(--brand-color)' }} />
                Análisis "¿Y si...?"
              </h3>
              <p className="ui-text-muted ui-fs-md" style={{ marginBottom: '24px' }}>Ingresa un precio de venta para ver tu margen real.</p>

              <div className="ui-r-lg ui-row" style={{ background: 'var(--bg-main)', border: '1px solid var(--border)', padding: '0 16px', marginBottom: '24px' }}>
                <span className="ui-text-muted ui-fs-xl ui-fw-bold">$</span>
                <input
                  type="number" step="0.01" placeholder="Precio de venta personalizado"
                  value={customPrice}
                  onChange={(e) => setCustomPrice(e.target.value)}
                  className="ui-flex-1 ui-text-main ui-fs-md ui-fw-heavy" style={{ padding: '16px', border: 'none', background: 'transparent', outline: 'none' }}
                />
              </div>

              {customPrice && parseFloat(customPrice) > 0 ? (() => {
                const price = parseFloat(customPrice);
                const netProfit = price - totalCost;
                const foodCostPercentage = price > 0 ? ((totalCost / price) * 100).toFixed(1) : 0;
                const grossMarginPercentage = price > 0 ? ((netProfit / price) * 100).toFixed(1) : 0;

                const isProfitable = netProfit >= 0;

                return (
                  <div className="ui-r-lg" style={{ background: isProfitable ? 'rgba(26, 188, 156, 0.05)' : 'rgba(231, 76, 60, 0.05)', padding: '24px', border: `1px solid ${isProfitable ? 'rgba(26, 188, 156, 0.2)' : 'rgba(231, 76, 60, 0.2)'}` }}>
                    <div className="ui-row ui-spread" style={{ marginBottom: '16px', borderBottom: `1px dashed ${isProfitable ? '#1abc9c' : '#e74c3c'}`, paddingBottom: '12px' }}>
                      <span className="ui-text-main ui-fw-bold">Ganancia neta</span>
                      <span className="ui-fs-2xl ui-fw-heavy" style={{ color: isProfitable ? '#1abc9c' : '#e74c3c' }}>
                        {fmt(netProfit)}
                      </span>
                    </div>
                    <div className="ui-stack ui-gap-3">
                      <div className="ui-flex ui-spread">
                        <span className="ui-text-main ui-fs-md">Margen de utilidad</span>
                        <span className="ui-text-brand ui-fs-md ui-fw-heavy">{grossMarginPercentage}%</span>
                      </div>
                      <div className="ui-flex ui-spread">
                        <span className="ui-text-muted ui-fs-sm">Costo de insumos (Food Cost)</span>
                        <span className="ui-text-muted ui-fs-sm ui-fw-bold">{foodCostPercentage}%</span>
                      </div>
                    </div>
                  </div>
                );
              })() : (
                <div className="ui-r-lg ui-border ui-sep--dashed ui-text-muted ui-fs-sm" style={{ padding: '40px 20px', textAlign: 'center', background: 'var(--bg-main)' }}>
                  Ingresa un precio para ver el análisis de margen
                </div>
              )}
            </div>
          </div>

          {/* ACTIONS */}
          <div className="ui-flex ui-gap-5" style={{ justifyContent: 'flex-end', marginTop: '16px' }}>
            <button
              onClick={reset}
              className="ui-r-lg ui-text-main ui-fs-md ui-fw-bold ui-clickable" style={{ padding: '16px 32px', background: 'var(--bg-surface)', border: '1px solid var(--border)', transition: 'all 0.2s' }}
            >
              Limpiar todo
            </button>
          </div>
        </div>

        {/* PROMO FOOTER */}
        <div className="ui-r-xl" style={{ marginTop: '64px', padding: '40px', background: 'linear-gradient(135deg, #0d3a66 0%, #1e4b8a 100%)', color: 'white', textAlign: 'center', boxShadow: '0 20px 40px rgba(13, 58, 102, 0.2)' }}>
          <h3 className="ui-fs-xl ui-fw-heavy" style={{ margin: '0 0 10px' }}>¿Gestionas un negocio de café?</h3>
          <p className="ui-fs-lg" style={{ margin: '0 0 32px', color: 'rgba(255,255,255,0.8)', maxWidth: '600px', marginInline: 'auto' }}>
            tinypos automatiza este cálculo vinculando tus compras de inventario con tus ventas reales.
          </p>
          <a
            href="/"
            className="ui-r-lg ui-gap-4 ui-fs-lg ui-fw-heavy" style={{ display: 'inline-flex', alignItems: 'center', padding: '16px 40px', background: 'var(--brand-color)', color: 'white', textDecoration: 'none', boxShadow: '0 8px 20px rgba(242, 139, 5, 0.3)' }}
          >
            <Icon icon="lucide:sparkles" />
            Usa tinypos gratis
          </a>
        </div>
      </main>

      <footer className="ui-sep-t ui-text-muted ui-fs-sm" style={{ padding: '32px', textAlign: 'center' }}>
        &copy; {new Date().getFullYear()} tinypos. Diseñado por Aldair Gonzalez Sanchez.
      </footer>
    </div>
  );
}
