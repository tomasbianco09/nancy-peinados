import { CFG } from "../config";
import { waLink } from "../utils";

export default function Prices() {
  return (
    <section>
      <h2>Precios</h2>
      {CFG.prices.map((p) => (
        <div className="card price" key={p.name}>
          <b>{p.name}</b>
          {p.consult ? (
            <a className="btn" href={waLink(CFG.phone, `Hola, quería consultar el precio de ${p.name.toLowerCase()}.`)}>
              Consultar precio
            </a>
          ) : (
            <span>{p.from && "Desde "}${p.price.toLocaleString("es-AR")}</span>
          )}
        </div>
      ))}
      <p className="s">Los precios pueden variar según el largo y el producto.</p>
    </section>
  );
}