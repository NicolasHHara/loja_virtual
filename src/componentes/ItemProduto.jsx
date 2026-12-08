// Item do mosaico. Duas formas: "bloco" (grade do catálogo) e "linha" (listas
// compactas dos módulos da página inicial).
import DesenhoProduto from "./DesenhoProduto.jsx";
import Icone from "./Icone.jsx";
import { useLoja } from "../servicos/loja.js";
import { formatarMoeda } from "../servicos/carrinho.js";
import { resumoFicha, selosDe } from "../servicos/catalogo.js";

export function Selos({ produto }) {
  const { baratos } = useLoja();
  const selos = selosDe(produto, baratos);
  if (!selos.length) return null;
  return (
    <span className="selos">
      {selos.map((s) => (
        <span key={s.texto} className={`selo selo-${s.tipo}`}>{s.texto}</span>
      ))}
    </span>
  );
}

export function Preco({ produto, grande = false }) {
  const { passaDoOrcamento } = useLoja();
  const passa = produto.estoque > 0 && passaDoOrcamento(produto);
  return (
    <span className={`preco ${grande ? "preco-grande" : ""}`}>
      <span className="preco-valor">{formatarMoeda(produto.preco_centavos)}</span>
      {passa && <span className="preco-passa">passa do orçamento</span>}
    </span>
  );
}

function BotaoPor({ produto, compacto }) {
  const { adicionar, itens } = useLoja();
  const naSacola = itens.find((i) => i.produto.id === produto.id)?.quantidade || 0;
  const esgotado = produto.estoque === 0;
  const limite = naSacola >= produto.estoque;
  const rotulo = esgotado ? "Esgotado" : limite ? "Tudo na sacola" : naSacola ? `Na sacola (${naSacola})` : "Pôr na sacola";

  return (
    <button
      className={`botao ${compacto ? "botao-pequeno" : ""} ${esgotado || limite ? "" : naSacola ? "botao-secundario" : "botao-primario"}`}
      disabled={esgotado || limite}
      onClick={() => adicionar(produto)}
      aria-label={compacto ? `${rotulo}: ${produto.nome}` : undefined}
    >
      {compacto ? <Icone nome={esgotado ? "fechar" : limite ? "certo" : "mais"} tamanho={16} /> : rotulo}
    </button>
  );
}

export default function ItemProduto({ produto, forma = "bloco", posicao }) {
  const { comparar, alternarComparar, passaDoOrcamento } = useLoja();
  const esgotado = produto.estoque === 0;
  const fora = esgotado || passaDoOrcamento(produto);

  if (forma === "linha") {
    return (
      <li className={`linha-produto ${fora ? "fora" : ""}`}>
        {posicao && <span className={`posicao ${posicao <= 3 ? "posicao-topo" : ""}`}>{posicao}</span>}
        <a href={`#/produto/${produto.id}`} className="linha-poco" tabIndex={-1} aria-hidden="true">
          <DesenhoProduto tipo={produto.desenho} cor={produto.cor} titulo={produto.nome} />
        </a>
        <div className="linha-info">
          <Selos produto={produto} />
          <a href={`#/produto/${produto.id}`} className="linha-nome">{produto.nome}</a>
          <span className="linha-meta">{produto.categoria} / {esgotado ? "sem estoque" : `${produto.estoque} em estoque`}</span>
          <div className="linha-compra">
            <Preco produto={produto} />
            <BotaoPor produto={produto} compacto />
          </div>
        </div>
      </li>
    );
  }

  const marcado = comparar.includes(produto.id);
  return (
    <article className={`bloco-produto ${fora ? "fora" : ""}`}>
      <a href={`#/produto/${produto.id}`} className="bloco-poco" aria-label={`Ver ${produto.nome}`}>
        <Selos produto={produto} />
        <DesenhoProduto tipo={produto.desenho} cor={produto.cor} titulo={produto.nome} />
      </a>
      <div className="bloco-info">
        <h3><a href={`#/produto/${produto.id}`}>{produto.nome}</a></h3>
        <p className="bloco-resumo">{resumoFicha(produto).join(", ") || produto.categoria}</p>
        <Preco produto={produto} />
      </div>
      <div className="bloco-acoes">
        <BotaoPor produto={produto} />
        <label className="marcar-comparar">
          <input type="checkbox" checked={marcado} onChange={() => alternarComparar(produto.id)} />
          Comparar
        </label>
      </div>
    </article>
  );
}
