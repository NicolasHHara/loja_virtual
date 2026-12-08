// Sacola lateral. Usa <dialog> para prender o foco e fechar com Esc.
import { useEffect, useRef } from "react";
import DesenhoProduto from "./DesenhoProduto.jsx";
import Icone from "./Icone.jsx";
import CampoOrcamento from "./CampoOrcamento.jsx";
import { useLoja } from "../servicos/loja.js";
import { formatarMoeda } from "../servicos/carrinho.js";
import { ir, linkCatalogo } from "../servicos/rotas.js";

export default function GavetaSacola() {
  const { sacolaAberta, fecharSacola, itens, alterar, total, quantidade, restante } = useLoja();
  const janela = useRef(null);

  useEffect(() => {
    const d = janela.current;
    if (!d) return;
    if (sacolaAberta && !d.open) d.showModal();
    if (!sacolaAberta && d.open) d.close();
  }, [sacolaAberta]);

  function finalizar() {
    fecharSacola();
    ir("#/finalizar");
  }

  return (
    <dialog
      ref={janela}
      className="gaveta"
      aria-labelledby="titulo-sacola"
      onClose={fecharSacola}
      onClick={(e) => e.target === janela.current && fecharSacola()}
    >
      <div className="gaveta-painel">
        <header className="gaveta-cabeca">
          <h2 id="titulo-sacola">Sacola {quantidade > 0 && <span>({quantidade})</span>}</h2>
          <button className="botao-icone" onClick={fecharSacola} aria-label="Fechar sacola">
            <Icone nome="fechar" />
          </button>
        </header>

        {itens.length === 0 ? (
          <div className="gaveta-vazia">
            <Icone nome="sacola" tamanho={40} />
            <p className="gaveta-vazia-titulo">Sua sacola está vazia.</p>
            <p>Comece pelo Kit calouro ou procure peça por peça.</p>
            <a href={linkCatalogo()} className="botao botao-primario" onClick={fecharSacola}>Ver o catálogo</a>
          </div>
        ) : (
          <>
            <ul className="gaveta-lista">
              {itens.map(({ produto, quantidade: q }) => (
                <li key={produto.id} className="gaveta-item">
                  <a href={`#/produto/${produto.id}`} className="gaveta-poco" onClick={fecharSacola} tabIndex={-1} aria-hidden="true">
                    <DesenhoProduto tipo={produto.desenho} cor={produto.cor} titulo={produto.nome} />
                  </a>
                  <div className="gaveta-info">
                    <div className="gaveta-linha">
                      <a href={`#/produto/${produto.id}`} onClick={fecharSacola} className="gaveta-nome">{produto.nome}</a>
                      <span className="gaveta-preco">{formatarMoeda(produto.preco_centavos * q)}</span>
                    </div>
                    <span className="meta">{produto.categoria}</span>
                    <div className="gaveta-linha">
                      <div className="passo" role="group" aria-label={`Quantidade de ${produto.nome}`}>
                        <button onClick={() => alterar(produto.id, q - 1)} aria-label="Diminuir">
                          <Icone nome="menos" tamanho={14} />
                        </button>
                        <output>{q}</output>
                        <button onClick={() => alterar(produto.id, q + 1)} disabled={q >= produto.estoque} aria-label="Aumentar">
                          <Icone nome="mais" tamanho={14} />
                        </button>
                      </div>
                      <button className="link-acao" onClick={() => alterar(produto.id, 0)}>Remover</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <footer className="gaveta-rodape">
              <CampoOrcamento compacto />
              <dl className="totais">
                <div><dt>Subtotal</dt><dd>{formatarMoeda(total)}</dd></div>
                <div><dt>Frete</dt><dd>Grátis</dd></div>
                {restante !== null && (
                  <div className={restante < 0 ? "passa" : "cabe"}>
                    <dt>{restante < 0 ? "Passou do orçamento" : "Sobra do orçamento"}</dt>
                    <dd>{formatarMoeda(Math.abs(restante))}</dd>
                  </div>
                )}
              </dl>
              <button className="botao botao-primario botao-largo" onClick={finalizar}>Finalizar compra</button>
              <button className="botao botao-quieto botao-largo" onClick={fecharSacola}>Continuar comprando</button>
            </footer>
          </>
        )}
      </div>
    </dialog>
  );
}
