<?php
class Conexao
{
    private static ?PDO $instancia = null;

    // Uma única conexão por requisição: as classes compartilham a mesma
    // transação e o servidor não abre várias conexões para o mesmo pedido.
    public static function conectar(): PDO
    {
        if (self::$instancia !== null) {
            return self::$instancia;
        }

        $configuracao = require __DIR__ . "/../config/configuracao.php";
        $endereco =
            "mysql:host=" .
            $configuracao["servidor"] .
            ";port=" .
            $configuracao["porta"] .
            ";dbname=" .
            $configuracao["banco"] .
            ";charset=utf8mb4";

        self::$instancia = new PDO($endereco, $configuracao["usuario"], $configuracao["senha"], [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);

        return self::$instancia;
    }
}
