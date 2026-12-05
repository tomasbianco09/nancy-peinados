import { useState } from "react";
import { api } from "../api";
import { CFG } from "../config";
import { DN, holds, isBusy, nice, toDate, waLink } from "../utils";

const byDate = (a, b) => (a.date + a.time).localeCompare(b.date + b.time);

export default function Admin({ turnos, exc, reload }) {
  const [ok, setOk] = useState(false);
  const [pin, setPin] = useState("");
  const [date, setDate] = useState("");
  const [hours, setHours] = useState("");

  if (!ok)
    return (
      <>
        <h1>Administración</h1>
        <div className="card">
          <label>PIN</label><input type="password" value={pin} onChange={(e) => setPin(e.target.value)} />
          <p><button className="p" onClick={() => (pin === CFG.adminPin ? setOk(true) : alert("PIN incorrecto"))}>Entrar</button></p>
        </div>
      </>
    );

  const today = new Date().toISOString().slice(0, 10);
  const pend = turnos.filter((t) => t.status === "pendiente").sort(byDate);
  const conf = turnos.filter((t) => t.status === "confirmado" && t.date >= today).sort(byDate);
  const diaLabel = (d) => { const x = toDate(d); return `${DN[x.getDay()]} ${x.getDate()}/${x.getMonth() + 1}`; };
  const porDia = conf.reduce((a, t) => { (a[t.date] ??= []).push(t); return a; }, {});
  const act = async (fn) => { await fn(); await reload(); };
  const upd = (t, status) => act(() => api.updateTurno(t.id, { status }));

  const confirmar = (t) => {
    window.open(waLink(t.phone, `Hola ${t.name}, tu turno del ${nice(t.date, t.time)} (${t.service}) quedó confirmado. ¡Te esperamos!`), "_blank");
    upd(t, "confirmado");
  };
  const otro = (t) => {
    const o = prompt("¿Qué horario le ofrecés? (ej: miércoles 10/12 a las 11:00)");
    if (!o) return;
    window.open(waLink(t.phone, `Hola ${t.name}, ese horario no está disponible. ¿Te queda bien ${o}?`), "_blank");
    upd(t, "rechazado");
  };
  const guardar = () => {
    const hs = hours.split(",").map((x) => x.trim()).filter(Boolean).map((x) => {
      const [h, m = "0"] = x.split(":");
      return +h >= 0 && +h < 24 && +m >= 0 && +m < 60
        ? `${String(+h).padStart(2, "0")}:${String(+m).padStart(2, "0")}` : null;
    }).filter(Boolean).sort();
    if (!date || !hs.length) return alert("Elegí una fecha y horas, ej: 9,10,11,20");
    act(() => api.setException(date, { hours: hs }));
  };

  return (
    <>
      <h1>Administración</h1>
      <a href="#">← Ver página de clientes</a>

      <h2>Pendientes ({pend.length})</h2>
      {pend.map((t) => (
        <div className="card" key={t.id}>
          <b>{nice(t.date, t.time)}</b><br />{t.name} · {t.phone} · {t.service}
          {!holds(t) && <span className="tag"> (reserva vencida)</span>}
          <div className="b">
            <button className="p" disabled={isBusy(turnos, t.date, t.time, t.id) && t.status !== "pendiente"} onClick={() => confirmar(t)}>Confirmar</button>
            <button onClick={() => otro(t)}>Ofrecer otro horario</button>
            <button onClick={() => window.confirm("¿Rechazar?") && upd(t, "rechazado")}>Rechazar</button>
          </div>
        </div>
      ))}
      {!pend.length && <p className="s">No hay pedidos pendientes.</p>}

      <h2>Confirmados ({conf.length})</h2>
      {Object.entries(porDia).map(([d, lista]) => (
        <div className="card" key={d}>
          <b>{diaLabel(d)}</b>
          {lista.map((t) => (
            <div className="row" key={t.id}>
              <b>{t.time}</b> · {t.name} · {t.phone} · {t.service}
              <div className="b">
                <button onClick={() => window.confirm("¿Cancelar turno?") && upd(t, "cancelado")}>Cancelar</button>
              </div>
            </div>
          ))}
        </div>
      ))}
      {!conf.length && <p className="s">Sin turnos confirmados.</p>}

      <h2>Días especiales</h2>
      <div className="card">
        <p className="s">Abrir un lunes, sumar un turno extra o cambiar el horario de un día. Los domingos no se pueden abrir.</p>
        <label>Fecha</label><input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <label>Horas de ese día (ej: 9,10,11,20)</label><input value={hours} onChange={(e) => setHours(e.target.value)} />
        <p className="b2">
          <button className="p" onClick={guardar}>Guardar horario</button>{" "}
          <button onClick={() => date ? act(() => api.setException(date, { closed: true })) : alert("Elegí una fecha")}>Bloquear día</button>
        </p>
        {Object.entries(exc).sort().map(([d, e]) => (
          <div className="row" key={d}>{d}: {e.closed ? "cerrado" : e.hours.map((h) => (typeof h === "number" ? h + ":00" : h)).join(", ")}{" "}
            <button onClick={() => act(() => api.removeException(d))}>Quitar</button></div>
        ))}
      </div>
    </>
  );
}
