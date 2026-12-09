// Genera horarios "HH:MM" desde `from` hasta `to` (inclusive), cada `step` minutos.
// Las horas pueden tener decimales: 19.5 = 19:30.
const slots = (from, to, step = 30) => {
  const out = [];
  for (let m = from * 60; m <= to * 60; m += step)
    out.push(`${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`);
  return out;
};

const WEEKDAY = [...slots(10, 12), ...slots(16, 19.5)]; // martes a viernes
const SATURDAY = slots(9, 16);                          // sábados

export const CFG = {
  salon: "Nancy Peinados",
  slogan: "Un Estilo Diferente",
  phone: "5492612553826",
  monthsAhead: 3,
  services: [
    "Corte mujer",
    "Corte hombre",
    "Corte niño/a",
    "Lavado",
    "Brushing",
    "Marcado",
    "Plancha",
    "Peinado (recogido, semi, trenzas)",
    "Tintura",
    "Mechas / reflejos / iluminaciones",
    "Balayage",
    "Decoloración",
    "Alisado / flequillo",
    "Cauterizado",
    "Permanente",
    "Baño de crema / nutrición",
    "Plastificado",
    "Tratamiento capilar (anticaída, keratina)",
    "Maquillaje",
    "Manicura / uñas",
    "Depilación",
    "Podología",
    "Otro / consultar",
  ],
  // 0=domingo ... 6=sábado. Domingo y lunes cerrados.
  schedule: { 0: [], 1: [], 2: WEEKDAY, 3: WEEKDAY, 4: WEEKDAY, 5: WEEKDAY, 6: SATURDAY },
};