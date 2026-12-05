import { CFG } from "./config";

export const DN = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
export const MN = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
export const p2 = (n) => String(n).padStart(2, "0");
export const ds = (d) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
export const toDate = (s) => new Date(s + "T12:00");
export const nice = (date, time) => {
  const d = toDate(date);
  return `${DN[d.getDay()]} ${d.getDate()}/${d.getMonth() + 1} a las ${time}`;
};
export const waLink = (phone, text) =>
  `https://wa.me/${String(phone).replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;

// Un turno ocupa el horario si está confirmado, o pendiente y dentro del tiempo de reserva.
export const holds = (t) =>
  t.status === "confirmado" ||
  (t.status === "pendiente" && Date.now() - t.createdAt < CFG.holdHours * 36e5);

export const isBusy = (turnos, date, time, ignoreId) =>
  turnos.some((t) => t.id !== ignoreId && t.date === date && t.time === time && holds(t));

// Horas del día: domingo siempre cerrado; las excepciones pisan el horario base.
export const hoursFor = (date, exc) => {
  const dow = toDate(date).getDay();
  if (dow === 0) return [];
  const e = exc[date];
  if (e) return e.closed ? [] : e.hours;
  return CFG.schedule[dow];
};

export const slotsFor = (date, turnos, exc) =>
  hoursFor(date, exc).map((h) => {
    const time = typeof h === "number" ? `${p2(h)}:00` : h;
    return { time, free: !isBusy(turnos, date, time) && new Date(`${date}T${time}`) > new Date() };
  });
