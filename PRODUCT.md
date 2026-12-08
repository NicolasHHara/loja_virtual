# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Universitários montando a mesa de estudos com orçamento curto: compram poucas peças (fone, teclado, luminária, cabo, SSD) e comparam preço e especificação antes de decidir. Avaliador secundário: o professor da disciplina, que testa o fluxo completo de compra contra a API.

## Product Purpose

Bancada é uma loja virtual acadêmica (atividade "Loja Virtual — React + API REST em PHP"). Mostra o catálogo real do banco, deixa montar uma sacola e fecha um pedido com pagamento simulado. Sucesso: o estudante acha a peça certa para o orçamento e conclui o pedido; o avaliador vê todos os endpoints da API em uso.

## Capabilities and Constraints

- Front-end React 19 + Vite, CSS puro (sem Tailwind), consumindo a API PHP em `backend/` (XAMPP).
- Endpoints: `GET produtos.php` (lista, `?id=`, `?categoria_id=`), `GET categorias.php`, `POST pedidos.php`, `GET pedidos.php?codigo=`, `POST pagamentos.php?codigo=` (`aprovado` | `recusado`).
- Produto: `nome`, `categoria`, `preco_centavos`, `estoque`, `descricao`, `desenho` (tipo de ilustração), `cor` (hex), `especificacoes` (JSON).
- 5 categorias, 32 produtos. Não há fotos: as peças são ilustrações SVG geradas a partir de `desenho` e `cor`.
- O total do pedido é calculado pelo servidor; a aprovação baixa estoque; a recusa não.
- Pagamento é simulação: nunca pedir cartão, Pix ou dados reais.

## Brand Commitments

- Nome: **Bancada** (confirmado pelo usuário em 2026-12-07).
- Voz: português do Brasil, direta, sem exagero de marketing.
- Visual: o usuário escolheu o padrão de e-commerce bem executado, no nível de acabamento das lojas da Apple e da Logitech (limpo, premium, produto grande, muito espaço em branco). Rejeitou a vitrine densa em 2026-12-07.

## Accessibility & Inclusion

Responsivo a partir de 360 px, foco visível, `prefers-reduced-motion` respeitado, contraste AA.
