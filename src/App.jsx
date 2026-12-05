import { useCallback, useEffect, useState } from "react";
import { api } from "./api";
import ClientView from "./components/ClientView";
import Admin from "./components/Admin";

export default function App() {
  const [turnos, setTurnos] = useState([]);
  const [exc, setExc] = useState({});
  const [hash, setHash] = useState(location.hash);

  const reload = useCallback(async () => {
    setTurnos(await api.listTurnos());
    setExc(await api.listExceptions());
  }, []);

  useEffect(() => {
    reload();
    const f = () => setHash(location.hash);
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, [reload]);

  return (
    <main>
      {hash === "#admin" ? (
        <Admin turnos={turnos} exc={exc} reload={reload} />
      ) : (
        <ClientView turnos={turnos} exc={exc} reload={reload} />
      )}
    </main>
  );
}
