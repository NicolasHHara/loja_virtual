import { useEffect, useState } from "react";
import DesenhoProduto from "../componentes/DesenhoProduto.jsx";
import Icone from "../componentes/Icone.jsx";
import ItemProduto, { Preco, Selos } from "../componentes/ItemProduto.jsx";
import Modulo from "../componentes/Modulo.jsx";
import { useLoja } from "../servicos/loja.js";
import { buscarProduto } from "../servicos/api.js";
import { linkCatalogo } from "../servicos/rotas.js";

export default function PaginaProduto({ id }) {
  const { produtos, itens, adicionar, comparar, alternarComparar } = useLoja();
  const daLista = produtos.find((p) => p.id === id);
  const [ficha, setFicha] = useState(null);
  const [erro, setErro] = useState("");
  const [quantidade, setQuantidade] = useState(1);

  // A ficha vem de GET produtos.php?id=ID; a listagem cobre a espera.
  useEffect(() => {
    let ativo = true;
    setFicha(null);
    setErro("");
    setQuantidade(1);
    buscarProduto(id)
      .then((p) => ativo && setFicha(p))
      .catch((e) => ativo && setErro(e.message));
    return () => {
      ativo = false;
    };
  }, [id]);

  const produto = ficha || daLista;

  if (!produto) {
    return (
      <div className="largura">
        <div className="estado" role={erro ? "alert" : undefined}>
          <strong>{erro ? "Produto não encontrado." : "Carregando produto…"}</strong>
          {erro && <p>{erro}</p>}
          <a href={linkCatalogo()} className="botao botao-secundario">Voltar ao catálogo</a>
        </div>
      </div>
    );
  }

  const naSacola = itens.find((i) => i.produto.id === produto.id)?.quantidade || 0;
  const disponivel = Math.max(0, produto.estoque - naSacola);
  const esgotado = produto.estoque === 0;
  const especificacoes = Object.entries(produto.especificacoes || {});
  const mesmaCategoria = produtos.filter((p) => p.categoria_id === produto.categoria_id && p.id !== produto.id).slice(0, 4);
  const faixa = produtos
    .filter((p) => p.categoria_id !== produto.categoria_id && Math.abs(p.preco_centavos - produto.preco_centavos) <= produto.preco_centavos * 0.25)
    .slice(0, 4);

  return (
    <div className="largura pagina-produto">
      <nav className="trilha" aria-label="Você está em">
        <a href="#/">Início</a> <Icone nome="seta" tamanho={12} />
        <a href={linkCatalogo({ categoria: produto.categoria_id })}>{produto.categoria}</a> <Icone nome="seta" tamanho={12} />
        <span aria-current="page">{produto.nome}</span>
      </nav>

      <div className="produto-grade">
        <div className="modulo produto-poco">
          <Selos produto={produto} />
          <DesenhoProduto tipo={produto.desenho} cor={produto.cor} titulo={produto.nome} />
        </div>

        <section className="modulo produto-compra" aria-labelledby="titulo-produto">
          <p className="bloco-categoria">{produto.categoria}</p>
          <h1 id="titulo-produto">{produto.nome}</h1>
          <p className="produto-desc">{produto.descricao}</p>

          <div className="produto-preco">
            <Preco produto={produto} grande />
            <span className={`estoque ${esgotado ? "estoque-zero" : produto.estoque <= 5 ? "estoque-baixo" : ""}`}>
              {esgotado ? "Sem estoque no momento" : `${produto.estoque} em estoque`}
            </span>
          </div>

          {!esgotado && (
            <div className="produto-acoes">
              <div className="passo" role="group" aria-label="Quantidade">
                <button onClick={() => setQuantidade((q) => Math.max(1, q - 1))} disabled={quantidade <= 1} aria-label="Diminuir quantidade">
                  <Icone nome="menos" tamanho={16} />
                </button>
                <output aria-live="polite">{quantidade}</output>
                <button onClick={() => setQuantidade((q) => Math.min(disponivel, q + 1))} disabled={quantidade >= disponivel} aria-label="Aumentar quantidade">
                  <Icone nome="mais" tamanho={16} />
                </button>
              </div>
              <button
                className="botao botao-primario botao-largo"
                disabled={disponivel === 0}
                onClick={() => {
                  adicionar(produto, quantidade);
                  setQuantidade(1);
                }}
              >
                <Icone nome="sacola" tamanho={18} />
                {disponivel === 0 ? "Todo o estoque já está na sacola" : "Pôr na sacola"}
              </button>
            </div>
          )}
          {naSacola > 0 && (
            <p className="produto-na-sacola">
              {naSacola} na sacola. <a href="#/sacola">Ver sacola</a>
            </p>
          )}

          <label className="caixa">
            <input type="checkbox" checked={comparar.includes(produto.id)} onChange={() => alternarComparar(produto.id)} />
            Marcar para comparar
          </label>
        </section>

        <Modulo titulo="Ficha técnica" className="produto-ficha">
          {especificacoes.length ? (
            <table className="tabela-ficha">
              <tbody>
                {especificacoes.map(([chave, valor]) => (
                  <tr key={chave}>
                    <th scope="row">{chave}</th>
                    <td>{valor}</td>
                  </tr>
                ))}
                <tr>
                  <th scope="row">Código</th>
                  <td>{String(produto.id).padStart(3, "0")}</td>
                </tr>
              </tbody>
            </table>
          ) : (
            <p className="modulo-nota">{ficha ? "Este produto não tem ficha técnica cadastrada." : "Carregando ficha…"}</p>
          )}
        </Modulo>
      </div>

      <div className="produto-relacionados">
        {mesmaCategoria.length > 0 && (
          <Modulo titulo={`Mais em ${produto.categoria}`} link={linkCatalogo({ categoria: produto.categoria_id })}>
            <div className="grade-produtos">
              {mesmaCategoria.map((p) => <ItemProduto key={p.id} produto={p} />)}
            </div>
          </Modulo>
        )}
        {faixa.length > 0 && (
          <Modulo titulo="Na mesma faixa de preço">
            <div className="grade-produtos">
              {faixa.map((p) => <ItemProduto key={p.id} produto={p} />)}
            </div>
          </Modulo>
        )}
      </div>
    </div>
  );
}
