import { useState } from "react";
import { CFG } from "../config";
import { api } from "../api";
import { supabase } from "../supabase";
import { DN, isBusy, nice, toDate, waLink, normalizePhone } from "../utils";

const byDate = (a, b) => (a.date + a.time).localeCompare(b.date + b.time);

export default function Admin({ turnos, exc, reload, session }) {
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [err, setErr] = useState("");
  const [date, setDate] = useState("");
  const [hours, setHours] = useState("");
  const [m, setM] = useState({ date: "", time: "", name: "", phone: "", service: CFG.services[0] });
  const [panel, setPanel] = useState(null); // null | "turno" | "dia"

  const setMF = (k) => (e) => setM({ ...m, [k]: e.target.value });
  const toggle = (p) => setPanel(panel === p ? null : p);

  const entrar = async () => {
    const { error } = await supabase.auth.signInWithPassword({ email, password: pass });
    setErr(error ? "Email o contraseña incorrectos." : "");
  };

  if (!session)
    return (
      <>
        <h1>Administración</h1>
        <div className="card">
          <label>Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <label>Contraseña</label>
          <input type="password" value={pass} onChange={(e) => setPass(e.target.value)} />
          <p><button className="p" onClick={entrar}>Entrar</button></p>
          <div className="msg">{err}</div>
        </div>
      </>
    );

  const today = new Date().toLocaleDateString("en-CA");
  const pend = turnos.filter((t) => t.status === "pendiente").sort(byDate);
  const conf = turnos.filter((t) => t.status === "confirmado" && t.date >= today).sort(byDate);
  const diaLabel = (d) => {
    const x = toDate(d);
    return `${DN[x.getDay()]} ${x.getDate()}/${x.getMonth() + 1}`;
  };
  const porDia = conf.reduce((a, t) => { (a[t.date] ??= []).push(t); return a; }, {});

  // Ejecuta una acción, recarga y muestra un cartel si algo falla. Devuelve true si salió bien.
  const act = async (fn) => {
    try {
      await fn();
      await reload();
      return true;
    } catch (e) {
      alert("No se pudo guardar: " + (e.message || e));
      return false;
    }
  };
  const upd = (t, status) => act(() => api.updateTurno(t.id, { status }));

  const confirmar = (t) => {
    window.open(
      waLink(t.phone, `Hola ${t.name}, tu turno del ${nice(t.date, t.time)} (${t.service}) quedó confirmado. ¡Te esperamos!`),
      "_blank"
    );
    upd(t, "confirmado");
  };

  const otro = (t) => {
    const o = prompt("¿Qué horario le ofrecés? (ej: miércoles 10/12 a las 11:00)");
    if (!o) return;
    window.open(waLink(t.phone, `Hola ${t.name}, ese horario no está disponible. ¿Te queda bien ${o}?`), "_blank");
    upd(t, "rechazado");
  };

  const guardar = () => {
    const hs = hours
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean)
      .map((x) => {
        const [h, min = "0"] = x.split(":");
        return +h >= 0 && +h < 24 && +min >= 0 && +min < 60
          ? `${String(+h).padStart(2, "0")}:${String(+min).padStart(2, "0")}`
          : null;
      })
      .filter(Boolean)
      .sort();
    if (!date || !hs.length) return alert("Elegí una fecha y horas, ej: 9,10,11,20");
    act(() => api.setException(date, { hours: hs }));
  };

  const agregar = async () => {
    if (!m.date || !/^\d{1,2}:\d{2}$/.test(m.time) || !m.name.trim())
      return alert("Completá fecha, hora (ej: 12:00) y nombre.");
    const time = m.time.padStart(5, "0");
    if (isBusy(turnos, m.date, time)) return alert("Ya hay un turno confirmado en ese horario.");
    const ok = await act(() =>
      api.createManual({ ...m, time, name: m.name.trim(), phone: normalizePhone(m.phone) ?? m.phone.trim() })
    );
    if (ok) setM({ ...m, time: "", name: "", phone: "" });
  };

  return (
    <>
      <h1>Administración</h1>
      <div className="topbar">
        <a className="ghost" href="#">← Ver página de clientes</a>
        <button onClick={() => supabase.auth.signOut()}>Salir</button>
      </div>

      <div className="actions">
        <button className={panel === "turno" ? "p" : ""} onClick={() => toggle("turno")}>＋ Agendar turno</button>
        <button className={panel === "dia" ? "p" : ""} onClick={() => toggle("dia")}>＋ Día especial</button>
      </div>

      {panel === "turno" && (
        <div className="card">
          <p className="s">Para turnos por teléfono o casos especiales, aunque el día esté cerrado.</p>
          <label>Fecha</label>
          <input type="date" value={m.date} onChange={setMF("date")} />
          <label>Hora (ej: 12:00)</label>
          <input value={m.time} onChange={setMF("time")} />
          <label>Nombre</label>
          <input value={m.name} onChange={setMF("name")} />
          <label>Teléfono (opcional)</label>
          <input type="tel" value={m.phone} onChange={setMF("phone")} />
          <label>Trabajo</label>
          <select value={m.service} onChange={setMF("service")}>
            {CFG.services.map((s) => <option key={s}>{s}</option>)}
          </select>
          <p><button className="p" onClick={agregar}>Agregar turno</button></p>
        </div>
      )}

      {panel === "dia" && (
        <div className="card">
          <p className="s">Abrir un lunes, sumar un turno extra o cambiar el horario de un día.</p>
          <label>Fecha</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          <label>Horas de ese día (ej: 9,10,11,20)</label>
          <input value={hours} onChange={(e) => setHours(e.target.value)} />
          <p>
            <button className="p" onClick={guardar}>Guardar horario</button>{" "}
            <button
              onClick={() =>
                date ? act(() => api.setException(date, { closed: true })) : alert("Elegí una fecha")
              }
            >
              Bloquear día
            </button>
          </p>
          {Object.entries(exc).sort().map(([d, e]) => (
            <div className="row" key={d}>
              {d}: {e.closed ? "cerrado" : e.hours.map((h) => (typeof h === "number" ? h + ":00" : h)).join(", ")}{" "}
              <button onClick={() => act(() => api.removeException(d))}>Quitar</button>
            </div>
          ))}
        </div>
      )}

            <h2 className="sec">Pendientes <span className="count">{pend.length}</span></h2>
      {pend.map((t) => (
        <div className="tcard" key={t.id}>
          <div className="when">
            <span className="day">{diaLabel(t.date)}</span>
            <span className="hour">{t.time}</span>
          </div>
          <div className="who">{t.name}</div>
          <div className="meta">{t.service}</div>
          <div className="meta">{t.phone}</div>
          <div className="acts">
            <button
              className="p big"
              onClick={() => confirmar(t)}
              disabled={turnos.some(
                (o) => o.id !== t.id && o.date === t.date && o.time === t.time && o.status === "confirmado"
              )}
            >
              Confirmar
            </button>
            <button onClick={() => otro(t)}>Otro horario</button>
            <button className="danger" onClick={() => window.confirm("¿Rechazar?") && upd(t, "rechazado")}>
              Rechazar
            </button>
          </div>
        </div>
      ))}
      {!pend.length && <p className="empty">No hay pedidos pendientes.</p>}

      <h2 className="sec">Confirmados <span className="count">{conf.length}</span></h2>
      {Object.entries(porDia).map(([d, lista]) => (
        <div className="tcard" key={d}>
          <div className="dayhead">{diaLabel(d)}</div>
          {lista.map((t) => (
            <div className="crow" key={t.id}>
              <span className="hour">{t.time}</span>
              <span>
                <b>{t.name}</b>
                <br />
                <span className="meta">{t.service} · {t.phone}</span>
              </span>
              <button className="link" onClick={() => window.confirm("¿Cancelar turno?") && upd(t, "cancelado")}>
                Cancelar
              </button>
            </div>
          ))}
        </div>
      ))}
      {!conf.length && <p className="empty">Sin turnos confirmados.</p>}
    </>
  );
}