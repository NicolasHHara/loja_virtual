import { useMemo, useRef } from "react";
import CampoOrcamento from "../componentes/CampoOrcamento.jsx";
import DesenhoProduto from "../componentes/DesenhoProduto.jsx";
import Icone from "../componentes/Icone.jsx";
import ItemProduto from "../componentes/ItemProduto.jsx";
import { EstadoCatalogo } from "../componentes/Modulo.jsx";
import { useLoja } from "../servicos/loja.js";
import { formatarMoeda } from "../servicos/carrinho.js";
import { linkCatalogo } from "../servicos/rotas.js";

const ID_DESTAQUE = 1;

function Abertura({ aoVerKit }) {
  const { produtos, adicionar, itens } = useLoja();
  const destaque = produtos.find((p) => p.id === ID_DESTAQUE && p.estoque > 0) || produtos.find((p) => p.estoque > 0);

  return (
    <section className="abertura largura" aria-labelledby="titulo-abertura">
      <div className="abertura-texto">
        <h1 id="titulo-abertura">A mesa de estudos que cabe no seu bolso.</h1>
        <p>
          Fones, teclados, luminárias, cabos e SSDs escolhidos para quem estuda. Preço fechado, estoque de verdade e
          frete grátis em tudo.
        </p>
        <div className="abertura-acoes">
          <a href={linkCatalogo()} className="botao botao-primario botao-grande">Ver o catálogo</a>
          <button className="botao botao-secundario botao-grande" onClick={aoVerKit}>Montar o Kit calouro</button>
        </div>
      </div>

      {destaque ? (
        <figure className="abertura-produto">
          <a href={`#/produto/${destaque.id}`} className="abertura-poco" aria-label={`Ver ${destaque.nome}`}>
            <DesenhoProduto tipo={destaque.desenho} cor={destaque.cor} titulo={destaque.nome} />
          </a>
          <figcaption>
            <div>
              <a href={`#/produto/${destaque.id}`} className="abertura-nome">{destaque.nome}</a>
              <span className="meta">{Object.values(destaque.especificacoes || {}).slice(0, 2).join(", ")}</span>
            </div>
            <div className="abertura-compra">
              <span className="abertura-preco">{formatarMoeda(destaque.preco_centavos)}</span>
              <button
                className="botao botao-primario botao-pequeno"
                onClick={() => adicionar(destaque)}
                disabled={(itens.find((i) => i.produto.id === destaque.id)?.quantidade || 0) >= destaque.estoque}
              >
                Pôr na sacola
              </button>
            </div>
          </figcaption>
        </figure>
      ) : (
        <div className="abertura-poco abertura-carregando" aria-hidden="true" />
      )}
    </section>
  );
}

function Categorias() {
  const { categorias, produtos } = useLoja();
  return (
    <section className="secao largura" aria-labelledby="titulo-categorias">
      <div className="secao-cabeca">
        <h2 id="titulo-categorias">Compre por categoria</h2>
      </div>
      <ul className="categorias">
        {categorias.map((c) => {
          const daCategoria = produtos.filter((p) => p.categoria_id === c.id);
          const vitrine = daCategoria.find((p) => p.estoque > 0) || daCategoria[0];
          const menor = Math.min(...daCategoria.map((p) => p.preco_centavos));
          return (
            <li key={c.id}>
              <a href={linkCatalogo({ categoria: c.id })} className="categoria">
                <span className="categoria-poco">
                  {vitrine && <DesenhoProduto tipo={vitrine.desenho} cor={vitrine.cor} titulo={c.nome} />}
                </span>
                <span className="categoria-nome">{c.nome}</span>
                <span className="meta">
                  {daCategoria.length} produtos, a partir de {formatarMoeda(menor)}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function KitCalouro({ refKit }) {
  const { categorias, baratos, adicionarVarios, orcamento } = useLoja();
  const pecas = categorias.map((c) => baratos.get(c.id)).filter(Boolean);
  const total = pecas.reduce((s, p) => s + p.preco_centavos, 0);
  const diferenca = orcamento ? orcamento * 100 - total : null;

  return (
    <section className="kit" ref={refKit} aria-labelledby="titulo-kit" tabIndex={-1}>
      <div className="largura kit-grade">
        <div className="kit-texto">
          <h2 id="titulo-kit">Kit calouro</h2>
          <p>A peça mais barata de cada categoria, com estoque, para montar a mesa do zero de uma vez.</p>
          <p className="kit-total">{formatarMoeda(total)}</p>
          <p className="meta">{pecas.length} peças, frete grátis</p>
          {diferenca !== null && (
            <p className={diferenca >= 0 ? "cabe" : "passa"}>
              {diferenca >= 0 ? `Cabe no seu orçamento, sobram ${formatarMoeda(diferenca)}.` : `Passa ${formatarMoeda(-diferenca)} do seu orçamento.`}
            </p>
          )}
          <button className="botao botao-primario botao-grande" disabled={!pecas.length} onClick={() => adicionarVarios(pecas)}>
            Pôr o kit na sacola
          </button>
        </div>
        <ul className="kit-pecas">
          {pecas.map((p) => (
            <li key={p.id}>
              <a href={`#/produto/${p.id}`}>
                <span className="kit-poco"><DesenhoProduto tipo={p.desenho} cor={p.cor} titulo={p.nome} /></span>
                <span className="kit-nome">{p.nome}</span>
                <span className="meta">{formatarMoeda(p.preco_centavos)}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Orcamento() {
  const { restante, produtos } = useLoja();
  const cabem = restante !== null ? produtos.filter((p) => p.estoque > 0 && p.preco_centavos <= restante).length : null;
  return (
    <section className="secao largura orcamento-secao" aria-labelledby="titulo-orcamento">
      <div>
        <h2 id="titulo-orcamento">Compre com um valor em mente.</h2>
        <p>
          Diga quanto pode gastar e a loja marca, em todas as páginas, as peças que passam do que ainda sobra depois da
          sacola.
        </p>
      </div>
      <div className="orcamento-cartao">
        <CampoOrcamento />
        {cabem !== null && (
          <a href={linkCatalogo({ max: Math.max(1, Math.floor(restante / 100)), disponiveis: 1 })} className="link-seta">
            Ver as {cabem} peças que cabem <Icone nome="seta" tamanho={16} />
          </a>
        )}
      </div>
    </section>
  );
}

const passos = [
  ["Escolha", "Ponha as peças na sacola. O limite é o estoque do banco."],
  ["Seus dados", "Nome e e-mail fictícios. A loja não pede cartão nem Pix."],
  ["Pedido", "O servidor recalcula o total e gera o código do pedido."],
  ["Pagamento simulado", "Aprovar baixa o estoque; recusar deixa tentar de novo."],
];

export default function Inicio() {
  const { produtos, carregando, erro } = useLoja();
  const refKit = useRef(null);

  const escolhidos = useMemo(() => produtos.filter((p) => p.estoque > 0).slice(0, 8), [produtos]);
  const pronto = !carregando && !erro;

  function verKit() {
    refKit.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    refKit.current?.focus({ preventScroll: true });
  }

  return (
    <>
      <Abertura aoVerKit={verKit} />
      {!pronto && <div className="largura"><EstadoCatalogo linhas={3} /></div>}
      {pronto && (
        <>
          <Categorias />
          <KitCalouro refKit={refKit} />
          <section className="secao largura" aria-labelledby="titulo-escolhidos">
            <div className="secao-cabeca">
              <h2 id="titulo-escolhidos">Para começar</h2>
              <a href={linkCatalogo()} className="link-seta">
                Ver os {produtos.length} produtos <Icone nome="seta" tamanho={16} />
              </a>
            </div>
            <div className="grade-produtos">
              {escolhidos.map((p) => <ItemProduto key={p.id} produto={p} />)}
            </div>
          </section>
          <Orcamento />
        </>
      )}
      <section className="secao largura" aria-labelledby="titulo-passos">
        <div className="secao-cabeca">
          <h2 id="titulo-passos">Como a compra funciona</h2>
        </div>
        <ol className="passos">
          {passos.map(([titulo, texto], i) => (
            <li key={titulo}>
              <span className="passo-num">{i + 1}</span>
              <strong>{titulo}</strong>
              <p>{texto}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
