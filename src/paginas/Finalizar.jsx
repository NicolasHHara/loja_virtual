import { useState } from "react";
import Etapas from "../componentes/Etapas.jsx";
import Icone from "../componentes/Icone.jsx";
import Resumo from "../componentes/Resumo.jsx";
import { useLoja } from "../servicos/loja.js";
import { criarPedido, simularPagamento } from "../servicos/api.js";
import { formatarMoeda } from "../servicos/carrinho.js";
import { linkCatalogo } from "../servicos/rotas.js";

function Recibo({ pedido }) {
  return (
    <table className="tabela-recibo">
      <caption>
        Pedido <span className="codigo">{pedido.codigo.slice(0, 8)}…{pedido.codigo.slice(-4)}</span>
      </caption>
      <tbody>
        {(pedido.itens || []).map((i) => (
          <tr key={i.produto_id}>
            <th scope="row">{i.quantidade}× {i.nome}</th>
            <td>{formatarMoeda(i.preco_centavos * i.quantidade)}</td>
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr>
          <th scope="row">Total calculado pelo servidor</th>
          <td>{formatarMoeda(pedido.total_centavos)}</td>
        </tr>
      </tfoot>
    </table>
  );
}

export default function Finalizar() {
  const { itens, esvaziar, recarregar, abrirSacola } = useLoja();
  const [pedido, setPedido] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");

  async function criar(evento) {
    evento.preventDefault();
    const form = new FormData(evento.currentTarget);
    setEnviando(true);
    setErro("");
    try {
      setPedido(
        await criarPedido({
          nome: form.get("nome").trim(),
          email: form.get("email").trim(),
          itens: itens.map((i) => ({ produto_id: i.produto.id, quantidade: i.quantidade })),
        }),
      );
    } catch (e) {
      setErro(`Não foi possível criar o pedido: ${e.message}`);
    } finally {
      setEnviando(false);
    }
  }

  async function pagar(resultado) {
    setEnviando(true);
    setErro("");
    try {
      const atualizado = await simularPagamento(pedido.codigo, resultado);
      setPedido(atualizado);
      if (atualizado.status === "pago") {
        esvaziar();
        recarregar();
      }
    } catch (e) {
      setErro(`O pagamento não foi processado: ${e.message}`);
    } finally {
      setEnviando(false);
    }
  }

  // Pedido pago: recibo final.
  if (pedido?.status === "pago") {
    return (
      <div className="largura pagina-finalizar">
        <Etapas atual={3} />
        <section className="modulo concluido" aria-labelledby="titulo-concluido">
          <span className="selo selo-destaque">Pago</span>
          <h1 id="titulo-concluido">Pedido confirmado, {pedido.nome.split(" ")[0]}.</h1>
          <p>O pagamento simulado foi aprovado e o estoque destas peças já foi baixado no banco.</p>
          <Recibo pedido={pedido} />
          <div className="estado-acoes">
            <a href="#/" className="botao botao-secundario">Voltar ao início</a>
            <a href={linkCatalogo()} className="botao botao-primario">Continuar comprando</a>
          </div>
        </section>
      </div>
    );
  }

  if (!pedido && itens.length === 0) {
    return (
      <div className="largura">
        <Etapas atual={1} />
        <div className="estado">
          <strong>Não há nada para finalizar.</strong>
          <p>Ponha pelo menos uma peça na sacola para criar o pedido.</p>
          <a href={linkCatalogo()} className="botao botao-primario">Ir ao catálogo</a>
        </div>
      </div>
    );
  }

  // Pedido criado (pendente ou recusado): escolher a resposta da simulação.
  if (pedido) {
    const recusado = pedido.status === "recusado";
    return (
      <div className="largura pagina-finalizar">
        <Etapas atual={2} />
        <div className="checkout-grade">
          <section className="modulo pagamento" aria-labelledby="titulo-pagamento">
            <span className={`selo ${recusado ? "selo-esgotado" : "selo-alerta"}`}>{recusado ? "Recusado" : "Aguardando pagamento"}</span>
            <h1 id="titulo-pagamento">{recusado ? "O pagamento foi recusado." : "Pedido criado. Falta o pagamento."}</h1>
            <p>
              {recusado
                ? "Nada saiu do estoque. Tente de novo com o mesmo pedido."
                : "Este é um pagamento simulado: escolha qual resposta a API deve dar."}
            </p>
            <Recibo pedido={pedido} />
            {erro && <p className="erro" role="alert">{erro}</p>}
            <div className="estado-acoes">
              <button className="botao botao-secundario" disabled={enviando} onClick={() => pagar("recusado")}>
                Simular recusa
              </button>
              <button className="botao botao-primario" disabled={enviando} onClick={() => pagar("aprovado")}>
                {enviando ? "Processando…" : "Aprovar pagamento"}
              </button>
            </div>
          </section>
          <aside className="modulo resumo">
            <h2>O que acontece</h2>
            <ul className="lista-explica">
              <li><strong>Aprovar</strong> marca o pedido como pago e baixa o estoque uma única vez.</li>
              <li><strong>Recusar</strong> deixa o estoque como está e permite tentar de novo.</li>
            </ul>
          </aside>
        </div>
      </div>
    );
  }

  return (
    <div className="largura pagina-finalizar">
      <Etapas atual={1} />
      <h1 className="titulo-pagina">Seus dados</h1>
      <div className="checkout-grade">
        <form className="modulo formulario" onSubmit={criar}>
          <p className="aviso-simulacao">
            <Icone nome="carteira" tamanho={18} />
            Use dados fictícios. A loja não pede cartão nem Pix: o pagamento é uma simulação da API.
          </p>
          <label>
            Nome completo
            <input name="nome" required maxLength={100} autoComplete="name" placeholder="Ex.: Aluno Exemplo" />
          </label>
          <label>
            E-mail
            <input name="email" type="email" required maxLength={150} autoComplete="email" placeholder="Ex.: aluno@example.com" />
          </label>
          {erro && <p className="erro" role="alert">{erro}</p>}
          <div className="estado-acoes">
            <button type="button" className="botao botao-secundario" onClick={abrirSacola}>Editar a sacola</button>
            <button className="botao botao-primario" disabled={enviando}>{enviando ? "Criando pedido…" : "Criar pedido"}</button>
          </div>
        </form>

        <Resumo>
          <ul className="resumo-itens">
            {itens.map((i) => (
              <li key={i.produto.id}>
                <span>{i.quantidade}× {i.produto.nome}</span>
                <span>{formatarMoeda(i.produto.preco_centavos * i.quantidade)}</span>
              </li>
            ))}
          </ul>
        </Resumo>
      </div>
    </div>
  );
}
