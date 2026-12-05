import { useCallback, useEffect, useState } from "react";
import { api } from "./api";
import { supabase } from "./supabase";
import ClientView from "./components/ClientView";
import Admin from "./components/Admin";

export default function App() {
  const [turnos, setTurnos] = useState([]);
  const [exc, setExc] = useState({});
  const [hash, setHash] = useState(location.hash);
  const [session, setSession] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  const reload = useCallback(async () => {
    setTurnos(session ? await api.listTurnos() : await api.listBusy());
    setExc(await api.listExceptions());
  }, [session]);

  useEffect(() => {
    reload();
    const f = () => setHash(location.hash);
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, [reload]);

  return (
    <main>
      {hash === "#admin" ? (
        <Admin turnos={turnos} exc={exc} reload={reload} session={session} />
      ) : (
        <ClientView turnos={turnos} exc={exc} reload={reload} />
      )}
    </main>
  );
}