<?php
/**
 * db/conexao.php
 * AlphaDrop — Conexão com o Banco de Dados (PDO)
 *
 * Configuração centralizada: altere apenas este arquivo
 * para mudar as credenciais. Importe com require_once.
 *
 * Uso:
 *   require_once __DIR__ . '/../db/conexao.php';
 *   $pdo = conectar();
 */

/* ——— Configurações do banco ——— */
define('DB_HOST',    'localhost');
define('DB_PORTA',   '3306');
define('DB_NOME',    'alphadrop');
define('DB_USUARIO', 'root');
define('DB_SENHA',   '');          // Altere para a sua senha local
define('DB_CHARSET', 'utf8mb4');

/**
 * Cria e retorna uma conexão PDO configurada.
 *
 * @throws PDOException se a conexão falhar
 * @return PDO
 */
function conectar(): PDO
{
    $dsn = sprintf(
        'mysql:host=%s;port=%s;dbname=%s;charset=%s',
        DB_HOST,
        DB_PORTA,
        DB_NOME,
        DB_CHARSET
    );

    $opcoes = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,  // Lança exceções em erros
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,         // Retorna arrays associativos
        PDO::ATTR_EMULATE_PREPARES   => false,                    // Prepara statements reais
    ];

    try {
        return new PDO($dsn, DB_USUARIO, DB_SENHA, $opcoes);
    } catch (PDOException $e) {
        // Em produção, nunca exiba detalhes do erro para o usuário
        error_log('[AlphaDrop] Erro de conexão: ' . $e->getMessage());
        die(json_encode([
            'sucesso' => false,
            'mensagem' => 'Erro ao conectar ao banco de dados. Verifique as credenciais em db/conexao.php.'
        ]));
    }
}
