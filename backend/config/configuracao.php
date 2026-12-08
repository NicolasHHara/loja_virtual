<?php
// Valores padrão do XAMPP. Em outro ambiente, defina as variáveis de ambiente
// em vez de editar este arquivo com credenciais reais.
return [
    "servidor" => getenv("BANCO_SERVIDOR") ?: "127.0.0.1",
    "porta" => getenv("BANCO_PORTA") ?: "3306",
    "banco" => getenv("BANCO_NOME") ?: "orbita_simples",
    "usuario" => getenv("BANCO_USUARIO") ?: "root",
    "senha" => getenv("BANCO_SENHA") ?: "",
    "origens" => array_values(
        array_filter(
            explode(
                ",",
                getenv("API_ORIGENS") ?: "http://localhost:5173,http://127.0.0.1:5173",
            ),
        ),
    ),
];
