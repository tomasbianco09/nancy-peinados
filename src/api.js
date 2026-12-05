import { supabase } from "./supabase";

const fail = (error) => { if (error) throw error; };
const toTurno = (r) => ({
  id: r.id, date: r.date, time: r.time, name: r.name, phone: r.phone,
  service: r.service, status: r.status, createdAt: new Date(r.created_at).getTime(),
});

export const api = {
  // Público: solo fecha y hora de lo ocupado
  listBusy: async () => {
    const { data, error } = await supabase.rpc("ocupados"); fail(error);
    return data.map((b) => ({ ...b, status: "confirmado" }));
  },
  // Solo con sesión iniciada
  listTurnos: async () => {
    const { data, error } = await supabase.from("turnos").select("*").order("date").order("time");
    fail(error);
    return data.map(toTurno);
  },
  createTurno: async (t) => {
    const { error } = await supabase.rpc("crear_turno", {
      p_date: t.date, p_time: t.time, p_name: t.name, p_phone: t.phone, p_service: t.service,
    });
    fail(error);
  },

  createManual: async (t) => {
  const { error } = await supabase.from("turnos").insert({ ...t, status: "confirmado" }); fail(error);
},
  updateTurno: async (id, patch) => {
    const { error } = await supabase.from("turnos").update(patch).eq("id", id); fail(error);
  },
  listExceptions: async () => {
    const { data, error } = await supabase.from("exceptions").select("*"); fail(error);
    return Object.fromEntries(data.map((e) => [e.date, e.closed ? { closed: true } : { hours: e.hours }]));
  },
  setException: async (date, e) => {
    const { error } = await supabase.from("exceptions")
      .upsert({ date, closed: !!e.closed, hours: e.hours ?? null }); fail(error);
  },
  removeException: async (date) => {
    const { error } = await supabase.from("exceptions").delete().eq("date", date); fail(error);
  },
};