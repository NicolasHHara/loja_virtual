# Órbita API simples para XAMPP

Estrutura baseada no README KICKS REST API para XAMPP consultado nesta revisão: scripts de endpoints na pasta api, classes por entidade e conexão compartilhada por uma classe base. Implementação própria, com nomes em português. Sem framework, Composer, Docker, .env, roteador central ou .htaccess.

## Instalação

1. Copie o projeto para `C:\xampp\htdocs\lojavirtual` (esta pasta fica em `lojavirtual\backend`).
2. Inicie Apache e MySQL no painel do XAMPP.
3. Abra `http://localhost/phpmyadmin` e importe `banco/estrutura.sql` e depois `banco/produtos.sql`.
4. Abra `http://localhost/lojavirtual/backend/api/produtos.php`.

O SQL cria o banco `orbita_simples` e declara `SET NAMES utf8mb4`, então a importação funciona também pelo terminal (`mysql -u root < banco/estrutura.sql`) sem corromper acentos. A importação se destina a um banco vazio, sem apagar tabelas existentes.

Configuração em `config/configuracao.php`. Os padrões do XAMPP (127.0.0.1:3306, root, senha vazia) podem ser substituídos por variáveis de ambiente, sem editar o arquivo: `BANCO_SERVIDOR`, `BANCO_PORTA`, `BANCO_NOME`, `BANCO_USUARIO`, `BANCO_SENHA` e `API_ORIGENS` (origens CORS separadas por vírgula). Requer PHP 8.1+ com PDO MySQL.

Erros internos (500) retornam mensagem genérica ao cliente e registram o detalhe no log de erros do PHP (`C:\xampp\php\logs` ou `C:\xampp\apache\logs\error.log`).

## Organização

- `api/produtos.php`: listar produtos, buscar por id e filtrar por categoria.
- `api/categorias.php`: listar categorias e buscar por id.
- `api/pedidos.php`: criar ou consultar um pedido.
- `api/pagamentos.php`: aprovar ou recusar o pagamento simulado.
- `classes/Conexao.php`: criar a conexão PDO (uma por requisição, compartilhada pelas classes).
- `classes/ModeloBase.php`: disponibilizar a conexão às classes de consulta.
- `classes/Categoria.php`: consultar a tabela categorias.
- `classes/Produto.php`: consultar produtos e relacionar a categoria pelo JOIN.
- `classes/Pedido.php`: validar, gravar e consultar pedidos.
- `classes/PagamentoSimulado.php`: controlar pagamento e estoque em transação.
- `classes/Resposta.php`: ler e devolver JSON.
- `classes/ErroHttp.php`: representar erros esperados.
- `config/iniciar.php`: carregar classes, configurar CORS e tratar erros.
- `banco`: estrutura e carga inicial.

## Produto e categoria

Cada produto tem `categoria_id`, uma chave estrangeira para `categorias.id`. A consulta usa INNER JOIN e devolve o identificador e o nome da categoria. Não há campo de texto duplicado na tabela produtos.

Exemplo de campos retornados:

```json
{
    "id": 1,
    "nome": "Fone Aurora",
    "categoria_id": 1,
    "categoria": "Áudio",
    "preco_centavos": 24990,
    "estoque": 12
}
```

Um produto não pode apontar para uma categoria inexistente. A relação é obrigatória e uma categoria vinculada não pode ser removida diretamente pelo banco sem tratar seus produtos. Esta versão expõe consulta de catálogo e categorias, criação/consulta de pedido e pagamento simulado. Não implementa CRUD completo ou painel administrativo.

## Endpoints

| Método | Endpoint relativo a http://localhost/lojavirtual/backend/ |
| --- | --- |
| GET | api/categorias.php |
| GET | api/categorias.php?id=1 |
| GET | api/produtos.php |
| GET | api/produtos.php?id=1 |
| GET | api/produtos.php?categoria_id=1 |
| POST | api/pedidos.php |
| GET | api/pedidos.php?codigo=CODIGO |
| POST | api/pagamentos.php?codigo=CODIGO |

As URLs desta versão substituem as antigas chamadas `index.php?rota=...`.

## Exemplo de consumo com React

```javascript
const resposta = await fetch('http://localhost/lojavirtual/backend/api/produtos.php');
const dados = await resposta.json();

if (!resposta.ok) {
    throw new Error(dados.mensagem);
}

definirProdutos(dados);
```

Categorias usam `api/categorias.php`; detalhe usa `api/produtos.php?id=1`. O campo `categoria` segue contendo o nome para facilitar a exibição na loja, e `categoria_id` registra o vínculo. Configure as origens permitidas em configuracao.php se o React não estiver na porta 5173. As chamadas precisam usar os novos endpoints em vez da conversão antiga por `rota`. A integração React completa está na raiz deste repositório (`../src`).

## Pedido e pagamento

Envie JSON com Content-Type application/json para POST api/pedidos.php:

```json
{
    "nome": "Aluno Exemplo",
    "email": "aluno@example.com",
    "itens": [
        {
            "produto_id": 1,
            "quantidade": 1
        }
    ]
}
```

Use o código retornado para POST api/pagamentos.php?codigo=CODIGO:

```json
{
    "resultado": "aprovado"
}
```

Também é possível enviar `recusado`. O preço é calculado pelo servidor. A aprovação baixa estoque uma única vez; recusa não baixa. O pagamento é exclusivamente simulado, sem cartão ou Pix real. Use dados fictícios e não publique códigos de pedido, que permitem consultar e simular seu pagamento.

## Verificação desta revisão

Executado em PHP 8.3 + MariaDB 10.11 (servidor embutido do PHP, não Apache/XAMPP): 29 verificações HTTP (listagem, filtros, validações 400/404/405/415/422, CORS, cálculo de total no servidor, recusa sem baixa de estoque, aprovação com baixa única) e teste de concorrência com 4 processos pagando pedidos que disputam o mesmo estoque — apenas o primeiro aprovado, os demais 409, estoque nunca negativo. A execução em XAMPP/Apache no Windows não foi observada.
