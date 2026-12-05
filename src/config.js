const slots = (from, to, step = 30) => {
  const out = [];
  for (let m = from * 60; m <= to * 60; m += step)
    out.push(`${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`);
  return out;
};
const H = slots(9, 18, 30); // de 9:00 a 18:00, cada 30 minutos

export const CFG = {
  salon: "Peluquería",
  phone: "5491100000000",
  adminPin: "1234",
  holdHours: 12,
  monthsAhead: 3,
  services: ["Corte", "Color", "Mechas", "Brushing", "Peinado", "Tratamiento"],
  prices: [
    { name: "Corte", price: 12000 },
    { name: "Brushing", price: 9000 },
    { name: "Peinado", price: 15000, from: true },
    { name: "Tratamiento", price: 18000, from: true },
    { name: "Color / tintura", consult: true },
    { name: "Mechas", consult: true },
  ],
  schedule: { 0: [], 1: [], 2: H, 3: H, 4: H, 5: H, 6: H },
};

