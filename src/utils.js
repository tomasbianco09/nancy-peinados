import { CFG } from "./config";

export const DN = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
export const MN = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
export const p2 = (n) => String(n).padStart(2, "0");
export const ds = (d) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
export const toDate = (s) => new Date(s + "T12:00");
export const nice = (date, time) => {
  const d = toDate(date);slotsFor
  return `${DN[d.getDay()]} ${d.getDate()}/${d.getMonth() + 1} a las ${time}`;
};
// Deja el número listo para WhatsApp (549 + área + número). Devuelve null si no es válido.
export const normalizePhone = (raw) => {
  let d = String(raw).replace(/\D/g, "").replace(/^00/, "");
  if (d.startsWith("54")) d = d.slice(2);                    // saca el código de país
  if (d.startsWith("9") && d.length === 11) d = d.slice(1);  // saca el 9 de celular
  d = d.replace(/^0/, "");                                   // saca el 0 del código de área
  if (d.length === 12) {                                     // saca el 15 (área + 15 + número)
    for (const a of [2, 3, 4]) {
      if (d.slice(a, a + 2) === "15") { d = d.slice(0, a) + d.slice(a + 2); break; }
    }
  }
  return d.length === 10 ? "549" + d : null;
};

export const waLink = (phone, text) =>
  `https://wa.me/${normalizePhone(phone) ?? String(phone).replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
// Un turno ocupa el horario si está confirmado, o pendiente y dentro del tiempo de reserva.
export const holds = (t) => t.status === "confirmado";
export const isBusy = (turnos, date, time, ignoreId) =>
  turnos.some((t) => t.id !== ignoreId && t.date === date && t.time === time && holds(t));

// Horas del día: domingo siempre cerrado; las excepciones pisan el horario base.
export const hoursFor = (date, exc) => {
  const dow = toDate(date).getDay();
  const e = exc[date];
  if (e) return e.closed ? [] : e.hours;
  return CFG.schedule[dow];
};

export const slotsFor = (date, turnos, exc) =>
  hoursFor(date, exc).map((h) => {
    const time = typeof h === "number" ? `${p2(h)}:00` : h;
    return { time, free: !isBusy(turnos, date, time) && new Date(`${date}T${time}`) > new Date() };
  });
