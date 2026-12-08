// Página de catálogo. Os filtros vivem na URL (#/catalogo?categoria=2&max=100),
// então voltar, recarregar e compartilhar o link mantêm a busca.
import { useMemo, useState } from "react";
import CampoOrcamento from "../componentes/CampoOrcamento.jsx";
import Icone from "../componentes/Icone.jsx";
import ItemProduto from "../componentes/ItemProduto.jsx";
import { EstadoCatalogo } from "../componentes/Modulo.jsx";
import { useLoja } from "../servicos/loja.js";
import { faixasPreco, filtrar, ordens } from "../servicos/catalogo.js";
import { ir, linkCatalogo } from "../servicos/rotas.js";
import { formatarMoeda } from "../servicos/carrinho.js";

function lerFiltros(params) {
  return {
    categoria: Number(params.get("categoria")) || 0,
    q: params.get("q") || "",
    min: Number(params.get("min")) || 0,
    max: Number(params.get("max")) || 0,
    disponiveis: params.get("disponiveis") === "1",
    ordem: ordens[params.get("ordem")] ? params.get("ordem") : "relevancia",
  };
}

export default function Catalogo({ params }) {
  const { produtos, categorias, carregando, erro, comparar, orcamento, restante } = useLoja();
  const [painelAberto, setPainelAberto] = useState(false);
  const f = lerFiltros(params);

  const mudar = (novo) =>
    ir(linkCatalogo({ ...f, ...novo, disponiveis: (novo.disponiveis ?? f.disponiveis) ? 1 : undefined, ordem: (novo.ordem ?? f.ordem) === "relevancia" ? undefined : novo.ordem ?? f.ordem }));

  const visiveis = useMemo(() => filtrar(produtos, f).sort(ordens[f.ordem].fn), [produtos, params]);

  // Cada contagem considera os outros filtros ativos, menos o próprio.
  const contaCategoria = (id) => filtrar(produtos, { ...f, categoria: id }).length;
  const contaFaixa = (faixa) => filtrar(produtos, { ...f, min: faixa.min, max: faixa.max }).length;
  const cabem = restante !== null ? visiveis.filter((p) => p.estoque > 0 && p.preco_centavos <= restante).length : null;

  const chips = [
    f.categoria && { rotulo: categorias.find((c) => c.id === f.categoria)?.nome, limpar: { categoria: 0 } },
    f.q && { rotulo: `“${f.q}”`, limpar: { q: "" } },
    (f.min || f.max) && {
      rotulo: f.min && f.max ? `R$ ${f.min} a R$ ${f.max}` : f.max ? `Até R$ ${f.max}` : `Acima de R$ ${f.min}`,
      limpar: { min: 0, max: 0 },
    },
    f.disponiveis && { rotulo: "Só com estoque", limpar: { disponiveis: false } },
  ].filter(Boolean);

  const titulo = f.categoria ? categorias.find((c) => c.id === f.categoria)?.nome || "Catálogo" : f.q ? "Resultado da busca" : "Todos os produtos";

  return (
    <div className="largura pagina-catalogo">
      <nav className="trilha" aria-label="Você está em">
        <a href="#/">Início</a> <Icone nome="seta" tamanho={12} /> <span aria-current="page">{titulo}</span>
      </nav>

      <div className="catalogo-grade">
        <aside className={`filtros ${painelAberto ? "aberto" : ""}`} aria-label="Filtros">
          <div className="filtros-cabeca">
            <h2>Filtrar</h2>
            <button className="botao-icone" onClick={() => setPainelAberto(false)} aria-label="Fechar filtros"><Icone nome="fechar" /></button>
          </div>

          <div className="grupo-filtro">
            <CampoOrcamento />
          </div>

          <fieldset className="grupo-filtro">
            <legend>Categoria</legend>
            {[{ id: 0, nome: "Todas" }, ...categorias].map((c) => (
              <label key={c.id} className="opcao">
                <input type="radio" name="categoria" checked={f.categoria === c.id} onChange={() => mudar({ categoria: c.id })} />
                <span>{c.nome}</span>
                <span className="conta">{contaCategoria(c.id)}</span>
              </label>
            ))}
          </fieldset>

          <fieldset className="grupo-filtro">
            <legend>Preço</legend>
            <label className="opcao">
              <input type="radio" name="faixa" checked={!f.min && !f.max} onChange={() => mudar({ min: 0, max: 0 })} />
              <span>Qualquer preço</span>
            </label>
            {faixasPreco.map((faixa) => (
              <label key={faixa.rotulo} className="opcao">
                <input
                  type="radio"
                  name="faixa"
                  checked={f.min === (faixa.min || 0) && f.max === (faixa.max || 0)}
                  onChange={() => mudar({ min: faixa.min || 0, max: faixa.max || 0 })}
                />
                <span>{faixa.rotulo}</span>
                <span className="conta">{contaFaixa(faixa)}</span>
              </label>
            ))}
            {orcamento > 0 && restante > 0 && (
              <button className="link-seta" onClick={() => mudar({ min: 0, max: Math.floor(restante / 100) })}>
                Até o que sobra ({formatarMoeda(restante)})
              </button>
            )}
          </fieldset>

          <fieldset className="grupo-filtro">
            <legend>Disponibilidade</legend>
            <label className="opcao">
              <input type="checkbox" checked={f.disponiveis} onChange={(e) => mudar({ disponiveis: e.target.checked })} />
              <span>Só com estoque</span>
              <span className="conta">{filtrar(produtos, { ...f, disponiveis: true }).length}</span>
            </label>
          </fieldset>

          <button className="botao botao-primario botao-largo filtros-ver" onClick={() => setPainelAberto(false)}>
            Ver {visiveis.length} produtos
          </button>
        </aside>

        <section className="resultado" aria-labelledby="titulo-resultado">
          <header className="resultado-cabeca">
            <div>
              <h1 id="titulo-resultado">{titulo}</h1>
              <p className="resultado-conta" aria-live="polite">
                {carregando ? "Carregando…" : `${visiveis.length} de ${produtos.length} produtos`}
                {cabem !== null && !carregando && `, ${cabem} ${cabem === 1 ? "cabe" : "cabem"} no orçamento`}
              </p>
            </div>
            <button className="botao botao-secundario abrir-filtros" onClick={() => setPainelAberto(true)}>
              <Icone nome="filtro" tamanho={18} /> Filtros{chips.length ? ` (${chips.length})` : ""}
            </button>
          </header>

          <div className="barra-ordem">
            {chips.length > 0 ? (
              <ul className="chips-ativos" aria-label="Filtros ativos">
                {chips.map((c) => (
                  <li key={c.rotulo}>
                    <button onClick={() => mudar(c.limpar)} aria-label={`Remover filtro ${c.rotulo}`}>
                      {c.rotulo} <Icone nome="fechar" tamanho={14} />
                    </button>
                  </li>
                ))}
                <li><a href={linkCatalogo()} className="link-seta">Limpar tudo</a></li>
              </ul>
            ) : <span />}
            <label className="ordenar">
              Ordenar por
              <select value={f.ordem} onChange={(e) => mudar({ ordem: e.target.value })}>
                {Object.entries(ordens).map(([chave, o]) => (
                  <option key={chave} value={chave}>{o.rotulo}</option>
                ))}
              </select>
            </label>
          </div>

          {(carregando || erro) && <EstadoCatalogo linhas={8} />}

          {!carregando && !erro && visiveis.length === 0 && (
            <div className="estado">
              <strong>Nenhum produto com esses filtros.</strong>
              <p>Tire um dos filtros acima ou busque por outro termo.</p>
              <a href={linkCatalogo()} className="botao botao-secundario">Ver todos os produtos</a>
            </div>
          )}

          {!carregando && !erro && visiveis.length > 0 && (
            <div className="grade-produtos">
              {visiveis.map((p) => <ItemProduto key={p.id} produto={p} />)}
            </div>
          )}
        </section>
      </div>

      {comparar.length > 0 && (
        <div className="barra-comparar" role="region" aria-label="Comparação">
          <span>{comparar.length} {comparar.length === 1 ? "produto marcado" : "produtos marcados"} para comparar</span>
          <a href="#/comparar" className="botao botao-primario botao-pequeno">Comparar agora</a>
        </div>
      )}
    </div>
  );
}
