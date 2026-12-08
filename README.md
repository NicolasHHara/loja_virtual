# Bancada — Loja Virtual em React + API REST em PHP

Loja virtual de peças para a mesa de estudos (fones, teclados, iluminação, energia e armazenamento), pensada para universitários com orçamento curto.
O front-end foi feito em **React + Vite** e consome a **API REST em PHP + MySQL** configurada em aula
(projeto *Órbita*, rodando no XAMPP).

O projeto parte do material de apoio [Projeto Órbita](https://sandromartins.com.br/academia/lojavirtual/)
e depois recebeu uma identidade visual própria, a **Bancada**.

---

## O que a loja faz

| Recurso | Como funciona |
| --- | --- |
| Página inicial | Abertura com o produto em destaque grande, "Compre por categoria", faixa do Kit calouro, "Para começar", seção de orçamento e "Como a compra funciona". Tudo derivado de `GET /api/produtos.php` e `GET /api/categorias.php`. |
| Sacola lateral | Abre pela direita sempre que algo entra na sacola: quantidades, remover, orçamento, subtotal, frete, sobra e "Finalizar compra". Fica salva no `localStorage`. |
| Quanto você pode gastar? | Campo de orçamento nos filtros do catálogo, na sacola e na página inicial. A loja toda reage: peças que passam do que sobra ficam esmaecidas e marcadas, o catálogo diz quantas cabem e a sacola mostra a sobra. |
| Kit calouro | A peça mais barata com estoque de cada categoria, com total, comparação com o orçamento e "Pôr o kit na sacola". |
| Catálogo | `#/catalogo` com filtros na URL (categoria, faixa de preço, só com estoque, busca, ordem). As contagens reagem aos outros filtros, os filtros ativos viram etiquetas removíveis e no celular os filtros abrem em painel. |
| Busca | Procura em nome, descrição, categoria e ficha técnica (ex.: "USB-C", "40 h"). |
| Página do produto | `#/produto/ID` busca a ficha em `GET /api/produtos.php?id=ID`, com quantidade, estoque, "Mais na categoria" e "Na mesma faixa de preço". |
| Comparar | Marque até 4 produtos e veja preço, estoque e ficha técnica lado a lado (`#/comparar`). |
| Finalização | Etapas Sacola → Seus dados → Pagamento → Concluído. `POST /api/pedidos.php` cria o pedido; o total mostrado é o do **servidor**. `POST /api/pagamentos.php?codigo=` aprova (baixa estoque, esvazia a sacola, recarrega o catálogo) ou recusa (dá para tentar de novo). |
| Responsivo | De 360 px a desktop: categorias roláveis no topo, grade de 2 colunas, filtros em tela cheia, sacola ocupando a tela e tabela de comparação com rolagem lateral. |

## Customização feita (o que muda em relação ao material de apoio)

A interface foi refeita do zero (a terceira versão; a anterior, uma vitrine densa, foi descartada), usando as skills de design do Claude Code
(`web-design-system`, `frontend-design`, `impeccable`, referências do 21st.dev e `web-review`):

- **Público definido:** universitários montando a mesa de estudos com orçamento curto (registrado em `PRODUCT.md`).
- **Direção visual "loja padrão bem feita":** o layout de e-commerce que todo mundo conhece, no nível de acabamento
  das lojas da Apple e da Logitech. Branco e cinza-claro, produto grande em poços cinza com cantos arredondados,
  botões em pílula preta, um único azul para links e foco e muito espaço em branco. Tipografia única *Geist*.
  Tokens e regras em `DESIGN.md`.
- **Experiência pensada para orçamento:** campo "Quanto você pode gastar?" que atravessa a loja inteira, Kit calouro,
  selos "Mais barato", "Restam N" e "Esgotado", comparação de fichas técnicas.
- **Sacola lateral** (`<dialog>` nativo) que abre a cada item adicionado, sem tirar o aluno da página.
- **Navegação por páginas** (roteamento por hash, sem biblioteca extra) para catálogo, produto, comparação e finalização.
- **Ilustrações próprias:** `DesenhoProduto.jsx` desenha em SVG os 19 tipos do campo `desenho` com a `cor` do banco.
- **Ícones próprios** em traço de 1,5 px (`Icone.jsx`).
- **Referência do [21st.dev](https://21st.dev):** comportamento do *Ecommerce Category Page* (mohammadshehadeh):
  contagens que reagem aos filtros, filtros removíveis e painel de filtros no celular, reescrito em CSS puro.
- **Catálogo ampliado no back-end:** a API ajustada em aula vinha com 3 categorias e 10 produtos. A versão em `backend/`
  tem 5 categorias, 32 produtos, coluna `especificacoes` (JSON), `SET NAMES utf8mb4` nos scripts SQL e configuração por
  variáveis de ambiente.

## Estrutura

```
lojavirtual/
├── backend/                  # API REST em PHP (copiar para o XAMPP)
│   ├── api/                  # categorias, produtos, pedidos, pagamentos
│   ├── classes/              # Conexao, Produto, Pedido, PagamentoSimulado...
│   ├── config/               # configuracao.php (banco e CORS)
│   └── banco/                # estrutura.sql + produtos.sql
├── PRODUCT.md                # público, propósito e restrições
├── DESIGN.md                 # sistema visual (cores, tipos, componentes)
├── index.html
├── .env.example              # VITE_ENDERECO_API
├── public/marca.svg
└── src/
    ├── principal.jsx         # ponto de entrada
    ├── Aplicacao.jsx         # estado global e rotas
    ├── estilos.css           # tokens e estilos
    ├── servicos/
    │   ├── api.js            # chamadas fetch para a API PHP
    │   ├── carrinho.js       # funções puras da sacola e moeda
    │   ├── catalogo.js       # filtros, ordens, selos, mais baratos
    │   ├── loja.js           # contexto React compartilhado
    │   └── rotas.js          # roteamento por hash
    ├── paginas/
    │   ├── Inicio.jsx        # abertura, categorias, kit, orçamento
    │   ├── Catalogo.jsx      # filtros + grade
    │   ├── PaginaProduto.jsx
    │   ├── Comparar.jsx
    │   └── Finalizar.jsx     # pedido + pagamento simulado
    └── componentes/
        ├── Cabecalho.jsx     # marca, categorias, busca, comparar, sacola
        ├── GavetaSacola.jsx  # sacola lateral
        ├── CampoOrcamento.jsx
        ├── ItemProduto.jsx   # cartão de produto, selos, preço
        ├── Resumo.jsx        # resumo do pedido na finalização
        ├── Modulo.jsx        # seção com título + estados de carregamento
        ├── Etapas.jsx
        ├── Icone.jsx
        ├── DesenhoProduto.jsx
        └── Rodape.jsx
```


## Endpoints usados

Base: `http://localhost/lojavirtual/backend`

| Método | Endpoint | Uso no front |
| --- | --- | --- |
| GET | `/api/produtos.php` | vitrine |
| GET | `/api/produtos.php?id=ID` | ficha técnica no detalhe |
| GET | `/api/categorias.php` | filtros |
| POST | `/api/pedidos.php` | criar pedido `{ nome, email, itens: [{ produto_id, quantidade }] }` |
| GET | `/api/pedidos.php?codigo=COD` | consultar pedido (disponível em `api.js`) |
| POST | `/api/pagamentos.php?codigo=COD` | `{ "resultado": "aprovado" \| "recusado" }` |

## Como rodar

### 1. Back-end (XAMPP)

1. Copie a pasta `backend/` deste repositório para `C:\xampp\htdocs\lojavirtual\backend`.
2. No painel do XAMPP, inicie **Apache** e **MySQL**.
3. Em `http://localhost/phpmyadmin`, importe `banco/estrutura.sql` e depois `banco/produtos.sql`
   (cria o banco `orbita_simples` com 5 categorias e 32 produtos).
4. Teste: `http://localhost/lojavirtual/backend/api/produtos.php` deve devolver um JSON.

### 2. Front-end

Requer Node.js 20.19+ (ou 22.12+).

```bash
npm install
cp .env.example .env      # ajuste o endereço se a API estiver em outro lugar
npm run dev
```

Abra `http://localhost:5173`. A API libera CORS para as portas `5173` por padrão
(`config/configuracao.php` do back-end).

```bash
npm run build     # gera a versão de produção em dist/
```

## Teste rápido do fluxo

1. Na página inicial (seção "Compre com um valor em mente") ou nos filtros do catálogo, digite **300** em
   *Quanto você pode gastar?* e veja a loja marcar o que passa do valor.
2. Clique em **Pôr o kit na sacola** no Kit calouro, ou abra um produto e use **Pôr na sacola**: a sacola abre na lateral.
3. Ajuste as quantidades na sacola e clique em **Finalizar compra**.
4. Preencha com dados fictícios (ex.: *Aluno Exemplo*, *aluno@example.com*) e clique em **Criar pedido**.
5. Clique em **Simular recusa** (o estoque não muda) e depois em **Aprovar pagamento**.
6. Volte ao catálogo: o estoque dos produtos comprados diminuiu.

> O pagamento é **apenas uma simulação**. Não use dados reais.

## Tecnologias

React 19 · Vite 7 · CSS puro · Fetch API · PHP 8 · MySQL/MariaDB (XAMPP)
