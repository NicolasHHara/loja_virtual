// Funções puras que derivam informação de compra a partir do catálogo da API.

export const ordens = {
  relevancia: { rotulo: "Mais relevantes", fn: (a, b) => a.id - b.id },
  menor: { rotulo: "Menor preço", fn: (a, b) => a.preco_centavos - b.preco_centavos },
  maior: { rotulo: "Maior preço", fn: (a, b) => b.preco_centavos - a.preco_centavos },
  nome: { rotulo: "Nome A–Z", fn: (a, b) => a.nome.localeCompare(b.nome, "pt-BR") },
};

// Produto mais barato com estoque de cada categoria: base do "mais barato" e do kit.
export function maisBaratosPorCategoria(produtos) {
  const mapa = new Map();
  produtos
    .filter((p) => p.estoque > 0)
    .forEach((p) => {
      const atual = mapa.get(p.categoria_id);
      if (!atual || p.preco_centavos < atual.preco_centavos) mapa.set(p.categoria_id, p);
    });
  return mapa;
}

export function selosDe(produto, baratos) {
  const selos = [];
  if (produto.estoque === 0) selos.push({ texto: "Esgotado", tipo: "esgotado" });
  else {
    if (baratos?.get(produto.categoria_id)?.id === produto.id) selos.push({ texto: "Mais barato", tipo: "destaque" });
    if (produto.estoque <= 5) selos.push({ texto: `Restam ${produto.estoque}`, tipo: "alerta" });
  }
  return selos;
}

// Duas especificações curtas para os chips do item (ex.: "Bluetooth 5.3", "40 h").
export const resumoFicha = (produto, n = 2) => Object.values(produto.especificacoes || {}).slice(0, n);

export function filtrar(produtos, { categoria, q, min, max, disponiveis }) {
  const termo = (q || "").trim().toLocaleLowerCase("pt-BR");
  return produtos.filter(
    (p) =>
      (!categoria || p.categoria_id === categoria) &&
      (!disponiveis || p.estoque > 0) &&
      (!min || p.preco_centavos >= min * 100) &&
      (!max || p.preco_centavos <= max * 100) &&
      (!termo ||
        `${p.nome} ${p.descricao} ${p.categoria} ${Object.values(p.especificacoes || {}).join(" ")}`
          .toLocaleLowerCase("pt-BR")
          .includes(termo)),
  );
}

export const faixasPreco = [
  { rotulo: "Até R$ 100", max: 100 },
  { rotulo: "R$ 100 a R$ 250", min: 100, max: 250 },
  { rotulo: "R$ 250 a R$ 500", min: 250, max: 500 },
  { rotulo: "Acima de R$ 500", min: 500 },
];
