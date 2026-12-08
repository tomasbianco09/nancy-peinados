import { CFG } from "../config";
import { waLink } from "../utils";

export default function Prices() {
  return (
    <section className="card consulta">
      <b>¿Querés saber el precio de un trabajo?</b>
      <p className="s">Los valores dependen del largo del pelo y del tipo de trabajo. Escribinos y te pasamos el presupuesto.</p>
      <a className="btn" href={waLink(CFG.phone, "Hola, quería consultar precios.")} target="_blank" rel="noreferrer">
        Consultar por WhatsApp
      </a>
    </section>
  );
}