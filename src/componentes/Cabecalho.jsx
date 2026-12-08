import { useEffect, useRef, useState } from "react";
import Icone from "./Icone.jsx";
import { useLoja } from "../servicos/loja.js";
import { ir, linkCatalogo } from "../servicos/rotas.js";

export default function Cabecalho({ rota }) {
  const { categorias, quantidade, comparar, abrirSacola } = useLoja();
  const [buscaAberta, setBuscaAberta] = useState(false);
  const [busca, setBusca] = useState(rota.params.get("q") || "");
  const campo = useRef(null);

  useEffect(() => {
    setBusca(rota.params.get("q") || "");
    setBuscaAberta(false);
  }, [rota]);

  useEffect(() => {
    if (buscaAberta) campo.current?.focus();
  }, [buscaAberta]);

  const categoriaAtual = rota.pagina === "catalogo" ? Number(rota.params.get("categoria")) || 0 : null;

  function buscar(e) {
    e.preventDefault();
    ir(linkCatalogo({ q: busca.trim() }));
  }

  return (
    <header className="cabecalho">
      <div className="cabecalho-linha largura">
        <a href="#/" className="marca" aria-label="Bancada, página inicial">bancada</a>

        <nav className="nav" aria-label="Categorias">
          <a href={linkCatalogo()} aria-current={categoriaAtual === 0 ? "page" : undefined}>Tudo</a>
          {categorias.map((c) => (
            <a key={c.id} href={linkCatalogo({ categoria: c.id })} aria-current={categoriaAtual === c.id ? "page" : undefined}>
              {c.nome}
            </a>
          ))}
        </nav>

        <div className="acoes-topo">
          <button
            className="botao-icone"
            onClick={() => setBuscaAberta((a) => !a)}
            aria-expanded={buscaAberta}
            aria-controls="painel-busca"
            aria-label="Buscar"
          >
            <Icone nome={buscaAberta ? "fechar" : "busca"} />
          </button>
          {comparar.length > 0 && (
            <a href="#/comparar" className="botao-icone" aria-label={`Comparar ${comparar.length} produtos`}>
              <Icone nome="comparar" />
              <span className="contador">{comparar.length}</span>
            </a>
          )}
          <button className="botao-icone" onClick={abrirSacola} aria-label={`Abrir sacola, ${quantidade} itens`}>
            <Icone nome="sacola" />
            {quantidade > 0 && <span className="contador">{quantidade}</span>}
          </button>
        </div>
      </div>

      {buscaAberta && (
        <div id="painel-busca" className="painel-busca">
          <form className="largura busca" role="search" onSubmit={buscar}>
            <Icone nome="busca" tamanho={22} />
            <label htmlFor="campo-busca" className="sr">Buscar produtos</label>
            <input
              id="campo-busca"
              ref={campo}
              type="search"
              placeholder="Buscar na Bancada"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && setBuscaAberta(false)}
            />
          </form>
          <div className="largura sugestoes">
            <span>Sugestões</span>
            {["Fone sem fio", "USB-C", "Luminária", "SSD", "Teclado"].map((t) => (
              <a key={t} href={linkCatalogo({ q: t === "Fone sem fio" ? "sem fio" : t })}>{t}</a>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
