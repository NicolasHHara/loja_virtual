# Design: Bancada (loja padrão, acabamento premium)

Direção: a loja de e-commerce que todo mundo sabe usar, executada no nível de acabamento das lojas da Apple e da
Logitech. Branco e cinza-claro em blocos, produto grande em poços cinza, muito espaço em branco, uma única família
tipográfica e quase nenhuma cor. A identidade está no cuidado, não na decoração.
Os tokens estão em `src/estilos.css` (`:root`); as páginas usam só os nomes.

## Cor

| Token | Valor | Papel |
| --- | --- | --- |
| `--papel` | `#ffffff` | Fundo da página, gaveta da sacola, campos |
| `--cinza` | `#f5f5f7` | Poço das ilustrações, faixa do Kit calouro, cartões de resumo, rodapé |
| `--cinza-2` / `--cinza-3` | `#e8e8ed` / `#d2d2d7` | Filetes e botão secundário / bordas de campos e hover do secundário |
| `--tinta` | `#1d1d1f` | Texto, botão primário, contadores, traço das ilustrações |
| `--tinta-2` | `#424245` | Texto de apoio em parágrafos |
| `--suave` | `#6e6e73` | Metadados, contagens, rótulos de tabela (4,9:1 sobre branco) |
| `--azul` | `#0066cc` | Único acento: links, "Remover", "Ver todos" e anel de foco |
| `--azul-claro` | `#eaf2fc` | Anel de foco de campos, selo "Mais barato", aviso de simulação |
| `--verde` / `--vermelho` / `--laranja` | `#1d7a3a` / `#c1121f` / `#b34700` | Cabe no orçamento / passa do orçamento e erro / estoque baixo e categoria |

Regra: preto é ação, azul é navegação. Nenhuma outra cor aparece sem carregar um estado.

## Tipografia

- **Geist** 400/500/600/700 é a única família. Títulos em 600 com espaçamento negativo (-0,02 a -0,035em).
- Corpo 16px, entrelinha 1,5, números tabulares em toda a página (preços alinham).
- Escala: 12, 13, 14, 15, 16, 18, 22, 32, 40px; h1 da abertura fluido de 40 a 72px.
- Sem caixa-alta, sem sobrelinha acima de títulos, sem fonte mono (só no código do pedido).

## Espaço e forma

- Escala de 4px: 4, 8, 12, 16, 24, 32, 48, 80 (`--e-1` a `--e-8`). Seções separadas por 80px (56px no celular).
- Largura de conteúdo 1200px, margem lateral 24px (16px no celular).
- Raios: 28px para o poço grande (abertura e produto), 18px para poços e cartões, 12px para campos, pílula para
  botões, selos e chips.
- Sombra só no que flutua: aviso e barra de comparação. Cartões não têm sombra nem borda; o poço cinza basta.

## Componentes

- **Botões em pílula:** primário preto, secundário cinza `--cinza-2`, quieto como link azul. Tamanhos 34, 40, 48 e
  52px (comprar na página do produto). Desabilitado em cinza claro com texto suave.
- **Cartão de produto:** poço quadrado cinza com a ilustração e selos no canto, nome, resumo da ficha, preço e
  "Pôr na sacola" + "Comparar". Fora de estoque ou acima do orçamento, a ilustração fica cinza e esmaecida.
- **Cabeçalho:** fino (56px), translúcido com desfoque, marca à esquerda, categorias no centro, busca, comparar e
  sacola à direita. A busca abre um painel com campo grande e sugestões.
- **Sacola lateral (assinatura):** `<dialog>` que entra pela direita sempre que algo é adicionado. Itens com poço,
  passo de quantidade, orçamento, subtotal, frete e sobra, e "Finalizar compra".
- **Orçamento:** campo `R$` que vale para a loja toda; aparece nos filtros do catálogo, na sacola e numa seção da
  página inicial. Nunca no cabeçalho.
- **Filtros:** coluna de 240px fixa ao rolar; no celular abre em tela cheia com botão "Ver N produtos".
- **Etapas:** círculos numerados só na finalização, porque é uma sequência real.

## Imagem e ícones

- Ilustrações SVG próprias (`DesenhoProduto.jsx`), sempre sobre o poço cinza, ocupando o poço inteiro.
  Leve aproximação ao passar o mouse (scale 1,03 a 1,05, 400ms).
- Ícones próprios em traço de 1,5px (`Icone.jsx`), 16 a 20px.

## Movimento

- Só o que responde ao usuário: gaveta entrando (280ms), aviso subindo (200ms), aproximação das ilustrações.
- Curva `cubic-bezier(0.16, 1, 0.3, 1)`. Tudo desliga com `prefers-reduced-motion`.
