// Capa de datos. Hoy usa localStorage; para Supabase reescribí SOLO estas funciones.
const rd = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const wr = (k, v) => localStorage.setItem(k, JSON.stringify(v));

export const api = {
  listTurnos: async () => rd("turnos", []),
  createTurno: async (t) => {
    const a = rd("turnos", []);
    a.push({ ...t, id: crypto.randomUUID(), status: "pendiente", createdAt: Date.now() });
    wr("turnos", a);
  },
  updateTurno: async (id, patch) =>
    wr("turnos", rd("turnos", []).map((t) => (t.id === id ? { ...t, ...patch } : t))),
  listExceptions: async () => rd("exc", {}),
  setException: async (date, e) => wr("exc", { ...rd("exc", {}), [date]: e }),
  removeException: async (date) => {
    const x = rd("exc", {}); delete x[date]; wr("exc", x);
  },
};
