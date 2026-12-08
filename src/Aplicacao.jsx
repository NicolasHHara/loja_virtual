import { useEffect, useMemo, useState } from "react";
import Cabecalho from "./componentes/Cabecalho.jsx";
import Rodape from "./componentes/Rodape.jsx";
import Inicio from "./paginas/Inicio.jsx";
import Catalogo from "./paginas/Catalogo.jsx";
import PaginaProduto from "./paginas/PaginaProduto.jsx";
import Comparar from "./paginas/Comparar.jsx";
import Finalizar from "./paginas/Finalizar.jsx";
import GavetaSacola from "./componentes/GavetaSacola.jsx";
import { LojaContexto } from "./servicos/loja.js";
import { listarCategorias, listarProdutos } from "./servicos/api.js";
import { adicionarItem, alterarQuantidade, calcularTotal, contarItens } from "./servicos/carrinho.js";
import { maisBaratosPorCategoria } from "./servicos/catalogo.js";
import { ir, useRota } from "./servicos/rotas.js";

const CHAVE_SACOLA = "bancada:sacola";
const CHAVE_ORCAMENTO = "bancada:orcamento";
const MAX_COMPARAR = 4;

function lerGuardado(chave, padrao) {
  try {
    return JSON.parse(localStorage.getItem(chave)) ?? padrao;
  } catch {
    return padrao;
  }
}

function guardar(chave, valor) {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
  } catch {
    /* armazenamento indisponível: o estado vive só na memória */
  }
}

export default function Aplicacao() {
  const rota = useRota();
  const [produtos, setProdutos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [recarga, setRecarga] = useState(0);
  const [itens, setItens] = useState(() => lerGuardado(CHAVE_SACOLA, []));
  const [orcamento, setOrcamento] = useState(() => lerGuardado(CHAVE_ORCAMENTO, 0));
  const [comparar, setComparar] = useState([]);
  const [aviso, setAviso] = useState("");
  const [sacolaAberta, setSacolaAberta] = useState(false);

  // #/sacola é um atalho: abre a sacola lateral sobre a página inicial.
  useEffect(() => {
    if (rota.pagina === "sacola") {
      setSacolaAberta(true);
      ir("#/");
    }
  }, [rota]);

  // Catálogo e categorias vêm da API. AbortController evita setState após desmontar.
  useEffect(() => {
    const controle = new AbortController();
    setCarregando(true);
    setErro("");
    Promise.all([listarProdutos(controle.signal), listarCategorias(controle.signal)])
      .then(([p, c]) => {
        setProdutos(p);
        setCategorias(c);
        // Atualiza estoque e preço dos itens guardados na sacola.
        setItens((atuais) =>
          atuais
            .map((i) => ({ ...i, produto: p.find((x) => x.id === i.produto.id) }))
            .filter((i) => i.produto && i.produto.estoque > 0)
            .map((i) => ({ ...i, quantidade: Math.min(i.quantidade, i.produto.estoque) })),
        );
      })
      .catch((e) => e.name !== "AbortError" && setErro(e.message))
      .finally(() => !controle.signal.aborted && setCarregando(false));
    return () => controle.abort();
  }, [recarga]);

  useEffect(() => guardar(CHAVE_SACOLA, itens), [itens]);
  useEffect(() => guardar(CHAVE_ORCAMENTO, orcamento), [orcamento]);

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(""), 2800);
    return () => clearTimeout(t);
  }, [aviso]);

  const loja = useMemo(() => {
    const total = calcularTotal(itens);
    const restante = orcamento > 0 ? orcamento * 100 - total : null;

    function adicionar(produto, quantidade = 1) {
      let novos = itens;
      for (let i = 0; i < quantidade; i++) novos = adicionarItem(novos, produto);
      const antes = itens.find((i) => i.produto.id === produto.id)?.quantidade || 0;
      const depois = novos.find((i) => i.produto.id === produto.id)?.quantidade || 0;
      setItens(novos);
      if (depois > antes) setSacolaAberta(true);
      else setAviso(`Não há mais ${produto.nome} em estoque.`);
    }

    function adicionarVarios(lista) {
      let novos = itens;
      lista.forEach((p) => (novos = adicionarItem(novos, p)));
      setItens(novos);
      setSacolaAberta(true);
    }

    function alternarComparar(id) {
      if (comparar.includes(id)) return setComparar(comparar.filter((c) => c !== id));
      if (comparar.length >= MAX_COMPARAR) return setAviso(`Compare até ${MAX_COMPARAR} produtos por vez.`);
      setComparar([...comparar, id]);
    }

    return {
      produtos,
      categorias,
      carregando,
      erro,
      recarregar: () => setRecarga((n) => n + 1),
      baratos: maisBaratosPorCategoria(produtos),
      itens,
      total,
      quantidade: contarItens(itens),
      adicionar,
      adicionarVarios,
      alterar: (id, q) => setItens(alterarQuantidade(itens, id, q)),
      esvaziar: () => setItens([]),
      orcamento,
      setOrcamento,
      restante,
      passaDoOrcamento: (p) => restante !== null && p.preco_centavos > restante,
      comparar,
      alternarComparar,
      limparComparar: () => setComparar([]),
      avisar: setAviso,
      sacolaAberta,
      abrirSacola: () => setSacolaAberta(true),
      fecharSacola: () => setSacolaAberta(false),
    };
  }, [produtos, categorias, carregando, erro, itens, orcamento, comparar, sacolaAberta]);

  let pagina;
  if (rota.pagina === "catalogo") pagina = <Catalogo params={rota.params} />;
  else if (rota.pagina === "produto") pagina = <PaginaProduto id={rota.id} />;
  else if (rota.pagina === "comparar") pagina = <Comparar />;
  else if (rota.pagina === "finalizar") pagina = <Finalizar />;
  else pagina = <Inicio />;

  return (
    <LojaContexto.Provider value={loja}>
      <a className="pular" href="#conteudo" onClick={(e) => { e.preventDefault(); document.getElementById("conteudo")?.focus(); }}>
        Pular para o conteúdo
      </a>
      <Cabecalho rota={rota} />
      <main id="conteudo" tabIndex={-1}>
        {pagina}
      </main>
      <Rodape />
      <GavetaSacola />

      <div className={`aviso ${aviso ? "visivel" : ""}`} role="status" aria-live="polite">
        {aviso}
      </div>
    </LojaContexto.Provider>
  );
}
