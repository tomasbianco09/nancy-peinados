import { MN, ds } from "../utils";

// status(fecha) -> "free" | "full" | "closed" | "past"
export default function Calendar({ month, selected, onSelect, status, onPrev, onNext, canPrev, canNext }) {
  const y = month.getFullYear(), m = month.getMonth();
  const lead = (new Date(y, m, 1).getDay() + 6) % 7; // la semana empieza en lunes
  const total = new Date(y, m + 1, 0).getDate();
  const cells = [...Array(lead).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];

  return (
    <div className="cal card">
      <div className="cal-head">
        <button className="cal-nav" onClick={onPrev} disabled={!canPrev} aria-label="Mes anterior">←</button>
        <b className="cal-title">{MN[m]} {y}</b>
        <button className="cal-nav" onClick={onNext} disabled={!canNext} aria-label="Mes siguiente">→</button>
      </div>
      <div className="cal-grid">
        {["L", "M", "X", "J", "V", "S", "D"].map((d) => <span key={d} className="cal-h">{d}</span>)}
        {cells.map((n, i) => {
          if (!n) return <span key={i} />;
          const date = ds(new Date(y, m, n)), st = status(date);
          return (
            <button key={i} disabled={st !== "free"} onClick={() => onSelect(date)}
              className={`cal-d ${st}${selected === date ? " on" : ""}`}>{n}</button>
          );
        })}
      </div>
      <p className="s">Los días con borde negro tienen turnos disponibles.</p>
    </div>
  );
}