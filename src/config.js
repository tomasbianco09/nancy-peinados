const slots = (from, to, step = 30) => {
  const out = [];
  for (let m = from * 60; m <= to * 60; m += step)
    out.push(`${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`);
  return out;
};
const H = slots(9, 18, 30); // de 9:00 a 18:00, cada 30 minutos

export const CFG = {
  salon: "Peluquería",
  phone: "+54 9 2612 55-3826",
  monthsAhead: 3,
  services: ["Corte", "Color", "Mechas", "Brushing", "Peinado", "Tratamiento"],
  schedule: { 0: [], 1: [], 2: H, 3: H, 4: H, 5: H, 6: H },
};

