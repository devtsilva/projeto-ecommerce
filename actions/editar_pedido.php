<?php
/**
 * actions/editar_pedido.php
 * AlphaDrop — Atualiza um pedido existente (POST)
 *
 * Recebe os dados do formulário de edição (views/form_editar.php),
 * valida e atualiza o registro no banco de dados.
 */

require_once __DIR__ . '/../db/conexao.php';

/* ——— Aceita apenas POST ——— */
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: ../views/admin_pedidos.php');
    exit;
}

/* ============================================================
   1. COLETA E SANITIZAÇÃO
   ============================================================ */
function limparCampo(string $campo, int $max = 255): string
{
    $valor = $_POST[$campo] ?? '';
    $valor = trim($valor);
    $valor = htmlspecialchars($valor, ENT_QUOTES, 'UTF-8');
    return mb_substr($valor, 0, $max);
}

$id        = filter_var($_POST['id'] ?? 0, FILTER_VALIDATE_INT);
$nome      = limparCampo('nome', 100);
$email     = limparCampo('email', 100);
$telefone  = limparCampo('telefone', 15);
$cidade    = limparCampo('cidade', 80);
$estado_uf = limparCampo('estado', 2);
$endereco  = limparCampo('endereco', 200);
$cep       = limparCampo('cep', 9);
$assunto   = limparCampo('assunto', 50);
$mensagem  = limparCampo('mensagem', 1000);
$status    = limparCampo('status', 20);

/* ============================================================
   2. VALIDAÇÃO BÁSICA
   ============================================================ */
$erros = [];

if (!$id || $id <= 0) {
    $erros[] = 'ID do pedido inválido.';
}
if (mb_strlen($nome) < 3) {
    $erros[] = 'Nome muito curto.';
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $erros[] = 'E-mail inválido.';
}

$status_validos = ['pendente', 'processando', 'enviado', 'entregue', 'cancelado'];
if (!in_array($status, $status_validos)) {
    $erros[] = 'Status inválido.';
}

if (!empty($erros)) {
    $msg = urlencode(implode(' | ', $erros));
    header("Location: ../views/form_editar.php?id={$id}&erro=" . $msg);
    exit;
}

/* ============================================================
   3. ATUALIZA NO BANCO
   ============================================================ */
try {
    $pdo = conectar();

    $sql = "
        UPDATE pedidos SET
            nome      = :nome,
            email     = :email,
            telefone  = :telefone,
            cidade    = :cidade,
            estado    = :estado,
            endereco  = :endereco,
            cep       = :cep,
            assunto   = :assunto,
            mensagem  = :mensagem,
            status    = :status,
            atualizado_em = NOW()
        WHERE id = :id
    ";

    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        ':nome'     => $nome,
        ':email'    => $email,
        ':telefone' => $telefone,
        ':cidade'   => $cidade,
        ':estado'   => $estado_uf,
        ':endereco' => $endereco,
        ':cep'      => $cep,
        ':assunto'  => $assunto,
        ':mensagem' => $mensagem,
        ':status'   => $status,
        ':id'       => $id,
    ]);

    header("Location: ../views/admin_pedidos.php?sucesso=" . urlencode("Pedido #{$id} atualizado com sucesso!"));
    exit;

} catch (PDOException $e) {
    error_log('[AlphaDrop] Erro ao editar pedido: ' . $e->getMessage());
    $msg = urlencode('Erro interno ao atualizar. Tente novamente.');
    header("Location: ../views/form_editar.php?id={$id}&erro=" . $msg);
    exit;
}
