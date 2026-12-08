import { useEffect, useRef, useState } from "react";
import { api } from "../api";
import { CFG } from "../config";
import Calendar from "./Calendar";
import Prices from "./Prices";
import { MN, hoursFor, isBusy, nice, slotsFor, waLink, normalizePhone } from "../utils";

export default function ClientView({ turnos, exc, reload }) {
  const [off, setOff] = useState(0);
  const [day, setDay] = useState(null);
  const [time, setTime] = useState(null);
  const [f, setF] = useState({ name: "", phone: "", service: CFG.services[0] });
  const [msg, setMsg] = useState("");
  const slotsRef = useRef(null);
  const formRef = useRef(null);

  useEffect(() => {
    if (day) slotsRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [day]);

  useEffect(() => {
    if (time) formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [time]);

  const now = new Date();
  const month = new Date(now.getFullYear(), now.getMonth() + off, 1);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const status = (date) => {
    if (new Date(date + "T23:59") < now) return "past";
    if (!hoursFor(date, exc).length) return "closed";
    return slotsFor(date, turnos, exc).some((s) => s.free) ? "free" : "full";
  };

  const send = async () => {
    const phone = normalizePhone(f.phone);
    if (!f.name.trim() || !phone)
      return setMsg("Completá tu nombre y un teléfono válido, con código de área. Ej: 261 1234567");
    try {
      const fresh = await api.listBusy();
      if (isBusy(fresh, day, time)) {
        await reload();
        setTime(null);
        return setMsg("Ese horario se acaba de ocupar. Elegí otro.");
      }
      await api.createTurno({ date: day, time, name: f.name.trim(), phone, service: f.service });
    } catch (e) {
      const texto = String(e.message);
      if (texto.includes("limite"))
        return setMsg("Ya tenés pedidos pendientes. Esperá la confirmación o escribinos por WhatsApp.");
      if (texto.includes("ocupado")) {
        try { await reload(); } catch { /* sin conexión: se ignora */ }
        setTime(null);
        return setMsg("Ese horario se acaba de ocupar. Elegí otro.");
      }
      return setMsg("No se pudo enviar el pedido. Probá de nuevo.");
    }
    const url = waLink(
      CFG.phone,
      `Hola, quiero pedir turno el ${nice(day, time)} para ${f.service}. Soy ${f.name.trim()}.`
    );
    setTime(null);
    setF({ name: "", phone: "", service: CFG.services[0] });
    location.href = url;
  };

  return (
    <>
      <img src="/logo.jpg" alt={CFG.salon} className="logo" />
      <p className="s">
        Elegí un día y un horario. Tu pedido se envía por WhatsApp y el turno queda reservado cuando lo confirmemos.
      </p>

      <div className="nav">
        <button disabled={off < 1} onClick={() => { setOff(off - 1); setDay(null); setTime(null); }}>←</button>
        <b>{MN[month.getMonth()]}</b>
        <button disabled={off >= CFG.monthsAhead} onClick={() => { setOff(off + 1); setDay(null); setTime(null); }}>→</button>
      </div>

      <Calendar
        month={month}
        selected={day}
        status={status}
        onSelect={(d) => { setDay(d); setTime(null); setMsg(""); }}
      />

      {day && (
        <div className="slots" ref={slotsRef} key={day}>
          {slotsFor(day, turnos, exc).map((s) => (
            <button
              key={s.time}
              disabled={!s.free}
              onClick={() => setTime(s.time)}
              className={!s.free ? "x" : time === s.time ? "t sel" : "t"}
            >
              {s.time}
            </button>
          ))}
        </div>
      )}

      {time && (
        <div className="card" ref={formRef}>
          <b>{nice(day, time)}</b>
          <label>Nombre y apellido</label>
          <input value={f.name} onChange={set("name")} autoComplete="name" />
          <label>Tu teléfono (con código de área, sin 0 ni 15)</label>
          <input type="tel" value={f.phone} onChange={set("phone")} placeholder="Ej: 261 1234567" />
          <label>Trabajo a realizar</label>
          <select value={f.service} onChange={set("service")}>
            {CFG.services.map((s) => <option key={s}>{s}</option>)}
          </select>
          <p><button className="p" onClick={send}>Pedir turno por WhatsApp</button></p>
          <div className="msg">{msg}</div>
        </div>
      )}

      <Prices />
    </>
  );
}