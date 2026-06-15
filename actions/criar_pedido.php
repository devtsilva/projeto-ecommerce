<?php
/**
 * actions/criar_pedido.php
 * AlphaDrop — Processa o formulário de contato/pedido (POST)
 *
 * Etapa 3 — PHP + Banco de Dados
 * Recebe dados do form contato.html, valida e salva no BD.
 * Redireciona de volta ao formulário com mensagem de status.
 */

require_once __DIR__ . '/../db/conexao.php';

/* ——— Aceita apenas POST ——— */
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: ../contato.html');
    exit;
}

/* ============================================================
   1. COLETA E SANITIZAÇÃO DOS DADOS
   ============================================================ */

/**
 * Limpa e retorna uma string do POST.
 * @param string $campo Nome do campo
 * @param int    $max   Tamanho máximo
 */
function limpar(string $campo, int $max = 255): string
{
    $valor = $_POST[$campo] ?? '';
    $valor = trim($valor);
    $valor = htmlspecialchars($valor, ENT_QUOTES, 'UTF-8');
    return mb_substr($valor, 0, $max);
}

$nome          = limpar('nome', 100);
$cpf           = limpar('cpf', 14);
$email         = limpar('email', 100);
$telefone      = limpar('telefone', 15);
$cep           = limpar('cep', 9);
$endereco      = limpar('endereco', 200);
$cidade        = limpar('cidade', 80);
$estado_uf     = limpar('estado', 2);
$assunto       = limpar('assunto', 50);
$mensagem      = limpar('mensagem', 1000);
$itens_json    = $_POST['itens_carrinho'] ?? '[]';
$total_pedido  = filter_var($_POST['total_pedido'] ?? 0, FILTER_VALIDATE_FLOAT);
$quantidade    = filter_var($_POST['quantidade'] ?? 0, FILTER_VALIDATE_INT);

/* ============================================================
   2. VALIDAÇÃO SERVER-SIDE
   ============================================================ */
$erros = [];

if (mb_strlen($nome) < 3) {
    $erros[] = 'Nome muito curto (mínimo 3 caracteres).';
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $erros[] = 'E-mail inválido.';
}

if (!preg_match('/^\(\d{2}\)\s?\d{4,5}-\d{4}$/', $telefone)) {
    $erros[] = 'Telefone inválido.';
}

if (!preg_match('/^\d{5}-\d{3}$/', $cep)) {
    $erros[] = 'CEP inválido (formato: 00000-000).';
}

if (mb_strlen($endereco) < 5) {
    $erros[] = 'Endereço muito curto.';
}

if (empty($cidade)) {
    $erros[] = 'Cidade é obrigatória.';
}

$estados_validos = ['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS',
                    'MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC',
                    'SP','SE','TO'];
if (!in_array($estado_uf, $estados_validos)) {
    $erros[] = 'Estado inválido.';
}

if (empty($assunto)) {
    $erros[] = 'Assunto é obrigatório.';
}

if (mb_strlen($mensagem) < 10) {
    $erros[] = 'Mensagem muito curta (mínimo 10 caracteres).';
}

/* Valida JSON dos itens */
$itens = json_decode($itens_json, true);
if (!is_array($itens)) {
    $itens    = [];
    $itens_json = '[]';
}

/* Se houver erros, volta ao formulário com mensagem */
if (!empty($erros)) {
    $msg = urlencode(implode(' | ', $erros));
    header("Location: ../contato.html?erro=" . $msg);
    exit;
}

/* ============================================================
   3. SALVA NO BANCO DE DADOS
   ============================================================ */
try {
    $pdo = conectar();

    $sql = "
        INSERT INTO pedidos
            (nome, cpf, email, telefone, cep, endereco, cidade, estado,
             assunto, mensagem, itens_json, total, quantidade, status)
        VALUES
            (:nome, :cpf, :email, :telefone, :cep, :endereco, :cidade, :estado,
             :assunto, :mensagem, :itens_json, :total, :quantidade, 'pendente')
    ";

    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        ':nome'      => $nome,
        ':cpf'       => $cpf,
        ':email'     => $email,
        ':telefone'  => $telefone,
        ':cep'       => $cep,
        ':endereco'  => $endereco,
        ':cidade'    => $cidade,
        ':estado'    => $estado_uf,
        ':assunto'   => $assunto,
        ':mensagem'  => $mensagem,
        ':itens_json'=> $itens_json,
        ':total'     => $total_pedido ?: 0,
        ':quantidade'=> $quantidade ?: 0,
    ]);

    $idNovo = $pdo->lastInsertId();

    /* Redireciona com mensagem de sucesso */
    header("Location: ../contato.html?sucesso=1&id=" . $idNovo);
    exit;

} catch (PDOException $e) {
    error_log('[AlphaDrop] Erro ao salvar pedido: ' . $e->getMessage());
    $msg = urlencode('Erro interno ao salvar o pedido. Tente novamente.');
    header("Location: ../contato.html?erro=" . $msg);
    exit;
}
