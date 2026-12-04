import { useState, useEffect } from 'react';
import { Icon } from '@iconify/react';
import { toCents, formatForDisplay } from '../utils/moneyUtils';
import css from './RecipeCostCalculator.module.css';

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
    <div className={`ui-stack ${css.stack}`}>
      {/* NAV */}
      <nav className={`ui-row ui-spread ${css.row}`}>
        <div className="ui-row ui-gap-4">
          <img src="/icon.svg" alt="tinypos" className={`ui-r-md ${css.image}`} />
          <span className={`ui-text-main ui-fs-lg ui-fw-heavy ${css.text}`}>tinypos</span>
          <span className={`ui-text-muted ui-fs-xl ${css.text2}`}>/</span>
          <span className="ui-text-muted ui-fs-md ui-fw-bold">Calculadora de Recetas</span>
        </div>
        <a
          href="/"
          className={`ui-r-md ui-border ui-row ui-gap-2 ui-text-muted ui-fs-md ui-fw-bold ${css.row2}`}
        >
          <Icon icon="lucide:arrow-left" />
          Volver
        </a>
      </nav>

      {/* BODY */}
      <main className={`ui-flex-1 ${css.row3}`}>

        {/* HEADER */}
        <div className={`ui-flex ui-spread ui-wrap ui-gap-6 ${css.row4}`}>
          <div>
            <h1 className={`ui-text-main ui-fw-heavy ${css.h1}`}>
              Constructor de Recetas
            </h1>
            <p className={`ui-text-muted ui-fs-lg ${css.text3}`}>
              Calcula costos y márgenes de ganancia en tiempo real.
            </p>
          </div>
          <button
            onClick={loadExample}
            className={`ui-r-md ui-row ui-gap-3 ui-fw-bold ui-clickable ${css.row5}`}
          >
            <Icon icon="lucide:coffee" />
            Cargar ejemplo
          </button>
        </div>

        <div className="ui-stack ui-gap-8">

          {/* RECIPE INFO */}
          <div className={`ui-r-xl ui-border ui-stack ui-gap-3 ${css.stack2}`}>
            <label className="ui-row ui-gap-3 ui-text-main ui-fw-bold">
              <Icon icon="lucide:tag" className={css.Icon} />
              Nombre de la receta
            </label>
            <input
              value={recipeName}
              onChange={e => setRecipeName(e.target.value)}
              placeholder="Ej. Latte de Vainilla"
              className={`ui-border ui-r-md ui-text-main ui-fs-lg ui-fw-bold ${css.input}`}
            />
          </div>

          {/* INGREDIENTS LIST */}
          <div className={`ui-r-xl ui-border ${css.stack2}`}>
            <div className={`ui-sep-b ui-row ui-spread ui-wrap ui-gap-4 ${css.row6}`}>
              <h3 className={`ui-row ui-gap-4 ui-text-main ${css.text3}`}>
                <Icon icon="lucide:list-ordered" className={css.Icon} />
                Ingredientes y Costos
              </h3>
              <button onClick={addIngredient} className={`ui-r-md ui-row ui-gap-3 ui-text-brand ui-fw-bold ui-clickable ${css.row7}`}>
                <Icon icon="lucide:plus-circle" />
                Agregar fila
              </button>
            </div>

            <div className="ui-stack ui-gap-4">
              {ingredients.map((ing, idx) => {
                const rowCost = (parseFloat(ing.qty) || 0) * (parseFloat(ing.costPerUnit) || 0);
                return (
                  <div key={ing.id} className={`recipe-ingredient-row ui-r-lg ui-border ui-gap-4 ${css.box}`}>

                    <input
                      value={ing.name}
                      onChange={e => updateIngredient(ing.id, 'name', e.target.value)}
                      placeholder={`Ingrediente ${idx + 1}`}
                      className={`ui-r-md ui-border ui-text-main ${css.input2}`}
                    />

                    <div className={`ui-border ui-r-md ui-row ${css.row8}`}>
                      <input
                        type="number"
                        placeholder="Cant"
                        value={ing.qty}
                        onChange={e => updateIngredient(ing.id, 'qty', e.target.value)}
                        className={`ui-text-main ${css.input3}`}
                      />
                      <select
                        value={ing.unit}
                        onChange={e => updateIngredient(ing.id, 'unit', e.target.value)}
                        className={`ui-text-muted ui-fs-sm ui-fw-bold ${css.select}`}
                      >
                        {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                      </select>
                    </div>

                    <div className={`ui-border ui-r-md ui-row ${css.row9}`}>
                      <span className="ui-text-muted ui-fs-sm ui-fw-bold">$</span>
                      <input
                        type="number"
                        step="0.01"
                        placeholder="Costo u."
                        value={ing.costPerUnit}
                        onChange={e => updateIngredient(ing.id, 'costPerUnit', e.target.value)}
                        className={`ui-text-main ${css.input4}`}
                      />
                    </div>

                    <div className={`ui-r-md ui-border ui-text-main ui-fw-heavy ${css.box2}`}>
                      {formatForDisplay(toCents(rowCost))}
                    </div>

                    <button
                      onClick={() => removeIngredient(ing.id)}
                      disabled={ingredients.length === 1}
                      className={`ui-r-md ui-flex ${css.row10} ${(ingredients.length === 1) ? css.rowOn : css.rowOff}`}
                    >
                      <Icon icon="lucide:trash-2" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* PROFIT ENGINE */}
          <div className={`ui-gap-8 ${css.box3}`}>

            {/* TARGET FOOD COST */}
            <div className={`ui-r-xl ui-border ${css.box4}`}>
              <h3 className={`ui-row ui-gap-4 ui-text-main ui-fs-lg ui-fw-heavy ${css.row11}`}>
                <Icon icon="lucide:target" className={css.Icon} />
                Food Cost Objetivo
              </h3>

              <div className={`ui-stack ui-gap-6 ${css.stack3}`}>
                <div className="ui-row ui-spread">
                  <span className="ui-text-main ui-fs-3xl ui-fw-heavy">{targetMargin}%</span>
                </div>
                <input
                  type="range" min="10" max="60"
                  value={targetMargin}
                  onChange={(e) => setTargetMargin(parseFloat(e.target.value))}
                  className={`ui-r-xxs ${css.input5}`}
                />
              </div>

              <div className="ui-stack ui-gap-5">
                <div className={`ui-r-lg ${css.box5}`}>
                  <p className={`ui-text-muted ui-fs-xs ui-fw-bold ${css.text4}`}>Costo total de insumos</p>
                  <div className="ui-text-main ui-fs-xl ui-fw-heavy">{fmt(totalCost)}</div>
                </div>

                <div className={`ui-r-lg ${css.box6}`}>
                  <p className={`ui-fs-sm ui-fw-heavy ${css.text5}`}>Precio Sugerido</p>
                  <div className={`ui-fw-heavy ${css.box7}`}>{fmt(recommendedPrice)}</div>
                  <div className={`ui-center ui-gap-1 ui-fs-sm ui-fw-bold ${css.center}`}>
                    <Icon icon="lucide:trending-up" />
                    Ganancia bruta: {fmt(expectedProfit)}
                  </div>
                </div>
              </div>
            </div>

            {/* WHAT-IF ANALYSIS */}
            <div className={`ui-r-xl ui-border ${css.stack2}`}>
              <h3 className={`ui-row ui-gap-4 ui-text-main ui-fs-lg ui-fw-heavy ${css.row12}`}>
                <Icon icon="lucide:calculator" className={css.Icon} />
                Análisis "¿Y si...?"
              </h3>
              <p className={`ui-text-muted ui-fs-md ${css.text6}`}>Ingresa un precio de venta para ver tu margen real.</p>

              <div className={`ui-r-lg ui-row ${css.row13}`}>
                <span className="ui-text-muted ui-fs-xl ui-fw-bold">$</span>
                <input
                  type="number" step="0.01" placeholder="Precio de venta personalizado"
                  value={customPrice}
                  onChange={(e) => setCustomPrice(e.target.value)}
                  className={`ui-flex-1 ui-text-main ui-fs-md ui-fw-heavy ${css.row14}`}
                />
              </div>

              {customPrice && parseFloat(customPrice) > 0 ? (() => {
                const price = parseFloat(customPrice);
                const netProfit = price - totalCost;
                const foodCostPercentage = price > 0 ? ((totalCost / price) * 100).toFixed(1) : 0;
                const grossMarginPercentage = price > 0 ? ((netProfit / price) * 100).toFixed(1) : 0;

                const isProfitable = netProfit >= 0;

                return (
                  <div className={`ui-r-lg ${css.box8} ${(isProfitable) ? css.boxOn : css.boxOff}`}>
                    <div className={`ui-row ui-spread ${css.row15} ${(isProfitable) ? css.rowOn2 : css.rowOff2}`}>
                      <span className="ui-text-main ui-fw-bold">Ganancia neta</span>
                      <span className={`ui-fs-2xl ui-fw-heavy ${(isProfitable) ? css.textOn : css.textOff}`}>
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
                <div className={`ui-r-lg ui-border ui-sep--dashed ui-text-muted ui-fs-sm ${css.box9}`}>
                  Ingresa un precio para ver el análisis de margen
                </div>
              )}
            </div>
          </div>

          {/* ACTIONS */}
          <div className={`ui-flex ui-gap-5 ${css.row16}`}>
            <button
              onClick={reset}
              className={`ui-r-lg ui-text-main ui-fs-md ui-fw-bold ui-clickable ${css.btn}`}
            >
              Limpiar todo
            </button>
          </div>
        </div>

        {/* PROMO FOOTER */}
        <div className={`ui-r-xl ${css.box10}`}>
          <h3 className={`ui-fs-xl ui-fw-heavy ${css.title}`}>¿Gestionas un negocio de café?</h3>
          <p className={`ui-fs-lg ${css.text7}`}>
            tinypos automatiza este cálculo vinculando tus compras de inventario con tus ventas reales.
          </p>
          <a
            href="/"
            className={`ui-r-lg ui-gap-4 ui-fs-lg ui-fw-heavy ${css.a}`}
          >
            <Icon icon="lucide:sparkles" />
            Usa tinypos gratis
          </a>
        </div>
      </main>

      <footer className={`ui-sep-t ui-text-muted ui-fs-sm ${css.footer}`}>
        &copy; {new Date().getFullYear()} tinypos. Diseñado por Aldair Gonzalez Sanchez.
      </footer>
    </div>
  );
}
