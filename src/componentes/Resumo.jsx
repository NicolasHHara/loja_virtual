import { useLoja } from "../servicos/loja.js";
import { formatarMoeda } from "../servicos/carrinho.js";

export default function Resumo({ children }) {
  const { total, quantidade, orcamento, restante } = useLoja();
  return (
    <aside className="modulo resumo" aria-label="Resumo do pedido">
      <h2>Resumo</h2>
      <dl>
        <div><dt>Itens</dt><dd>{quantidade}</dd></div>
        <div><dt>Frete</dt><dd>Grátis</dd></div>
        {orcamento > 0 && (
          <div><dt>Seu orçamento</dt><dd>{formatarMoeda(orcamento * 100)}</dd></div>
        )}
        <div className="resumo-total"><dt>Total estimado</dt><dd>{formatarMoeda(total)}</dd></div>
      </dl>
      {restante !== null && (
        <p className={`resumo-orcamento ${restante < 0 ? "passa" : "cabe"}`}>
          {restante >= 0 ? `Cabe no orçamento, sobram ${formatarMoeda(restante)}.` : `Passa ${formatarMoeda(-restante)} do orçamento.`}
        </p>
      )}
      <p className="modulo-nota">O valor final é recalculado pelo servidor quando o pedido é criado.</p>
      {children}
    </aside>
  );
}
