import DesenhoProduto from "../componentes/DesenhoProduto.jsx";
import Icone from "../componentes/Icone.jsx";
import { Preco } from "../componentes/ItemProduto.jsx";
import { useLoja } from "../servicos/loja.js";
import { linkCatalogo } from "../servicos/rotas.js";

export default function Comparar() {
  const { produtos, comparar, alternarComparar, limparComparar, adicionar, itens } = useLoja();
  const lista = comparar.map((id) => produtos.find((p) => p.id === id)).filter(Boolean);

  if (!lista.length) {
    return (
      <div className="largura">
        <h1 className="titulo-pagina">Comparar</h1>
        <div className="estado">
          <strong>Nenhum produto marcado.</strong>
          <p>No catálogo, marque “Comparar” em até 4 produtos para ver as fichas lado a lado.</p>
          <a href={linkCatalogo()} className="botao botao-primario">Ir ao catálogo</a>
        </div>
      </div>
    );
  }

  const chaves = [...new Set(lista.flatMap((p) => Object.keys(p.especificacoes || {})))];
  const maisBarato = Math.min(...lista.map((p) => p.preco_centavos));

  return (
    <div className="largura pagina-comparar">
      <header className="resultado-cabeca">
        <div>
          <h1 className="titulo-pagina">Comparar {lista.length} produtos</h1>
          <p className="resultado-conta">Campos vazios indicam que o produto não tem aquela especificação.</p>
        </div>
        <button className="botao botao-secundario" onClick={limparComparar}>Limpar comparação</button>
      </header>

      <div className="tabela-rolagem" tabIndex={0} role="region" aria-label="Tabela de comparação">
        <table className="tabela-comparar">
          <thead>
            <tr>
              <td />
              {lista.map((p) => (
                <th key={p.id} scope="col">
                  <div className="comparar-topo">
                    <span className="comparar-poco"><DesenhoProduto tipo={p.desenho} cor={p.cor} titulo={p.nome} /></span>
                    <a href={`#/produto/${p.id}`}>{p.nome}</a>
                    <button className="botao-icone" onClick={() => alternarComparar(p.id)} aria-label={`Tirar ${p.nome} da comparação`}>
                      <Icone nome="fechar" tamanho={16} />
                    </button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Preço</th>
              {lista.map((p) => (
                <td key={p.id} className={p.preco_centavos === maisBarato && lista.length > 1 ? "melhor" : ""}>
                  <Preco produto={p} />
                  {p.preco_centavos === maisBarato && lista.length > 1 && <span className="selo selo-destaque">Menor preço</span>}
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row">Categoria</th>
              {lista.map((p) => <td key={p.id}>{p.categoria}</td>)}
            </tr>
            <tr>
              <th scope="row">Estoque</th>
              {lista.map((p) => <td key={p.id}>{p.estoque ? `${p.estoque} un.` : "Esgotado"}</td>)}
            </tr>
            {chaves.map((k) => (
              <tr key={k}>
                <th scope="row">{k}</th>
                {lista.map((p) => <td key={p.id}>{p.especificacoes?.[k] ?? "—"}</td>)}
              </tr>
            ))}
            <tr>
              <th scope="row"><span className="sr">Ação</span></th>
              {lista.map((p) => {
                const naSacola = itens.find((i) => i.produto.id === p.id)?.quantidade || 0;
                const bloqueado = p.estoque === 0 || naSacola >= p.estoque;
                return (
                  <td key={p.id}>
                    <button className={`botao botao-pequeno ${bloqueado ? "" : "botao-primario"}`} disabled={bloqueado} onClick={() => adicionar(p)}>
                      {p.estoque === 0 ? "Esgotado" : naSacola >= p.estoque ? "Tudo na sacola" : "Pôr na sacola"}
                    </button>
                  </td>
                );
              })}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
