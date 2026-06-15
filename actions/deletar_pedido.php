<?php
/**
 * actions/deletar_pedido.php
 * AlphaDrop — Exclui um pedido do banco de dados (GET com confirmação)
 *
 * Parâmetros esperados via GET:
 *   ?id=123&confirmar=1
 *
 * Segurança: exige o parâmetro confirmar=1 para evitar
 * exclusões acidentais por requisições não intencionais.
 */

require_once __DIR__ . '/../db/conexao.php';

/* ——— Valida o ID ——— */
$id = filter_var($_GET['id'] ?? 0, FILTER_VALIDATE_INT);

if (!$id || $id <= 0) {
    header('Location: ../views/admin_pedidos.php?erro=' . urlencode('ID inválido para exclusão.'));
    exit;
}

/* ——— Exige confirmação explícita ——— */
$confirmar = isset($_GET['confirmar']) && $_GET['confirmar'] === '1';

if (!$confirmar) {
    /* Mostra página de confirmação antes de excluir */
    require_once __DIR__ . '/../db/conexao.php';

    try {
        $pdo  = conectar();
        $stmt = $pdo->prepare('SELECT id, nome, email, assunto FROM pedidos WHERE id = :id');
        $stmt->execute([':id' => $id]);
        $pedido = $stmt->fetch();
    } catch (PDOException $e) {
        $pedido = null;
    }

    if (!$pedido) {
        header('Location: ../views/admin_pedidos.php?erro=' . urlencode('Pedido não encontrado.'));
        exit;
    }

    /* Exibe página de confirmação simples */
    ?>
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>Confirmar Exclusão – AlphaDrop Admin</title>
      <link rel="stylesheet" href="../css/estilos.css" />
    </head>
    <body>
      <div style="max-width: 500px; margin: 5rem auto; padding: 2rem; background: var(--fundo-card); border: 1px solid var(--borda); border-radius: 10px; text-align: center;">
        <p style="font-size: 3rem; margin-bottom: 1rem;">⚠️</p>
        <h1 style="font-size: 1.3rem; margin-bottom: 0.75rem;">Confirmar Exclusão</h1>
        <p style="color: var(--texto-secundario); margin-bottom: 0.5rem;">
          Você tem certeza que deseja excluir o pedido abaixo?
        </p>
        <div style="background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px; padding: 1rem; margin: 1.25rem 0; text-align: left;">
          <p><strong>ID:</strong> #<?= htmlspecialchars($pedido['id']) ?></p>
          <p><strong>Nome:</strong> <?= htmlspecialchars($pedido['nome']) ?></p>
          <p><strong>E-mail:</strong> <?= htmlspecialchars($pedido['email']) ?></p>
          <p><strong>Assunto:</strong> <?= htmlspecialchars($pedido['assunto']) ?></p>
        </div>
        <p style="font-size: 0.85rem; color: #dc2626; margin-bottom: 1.25rem;">
          <strong>Esta ação não pode ser desfeita.</strong>
        </p>
        <div style="display: flex; gap: 0.75rem; justify-content: center;">
          <a href="deletar_pedido.php?id=<?= $id ?>&confirmar=1"
             style="background:#dc2626; color:#fff; padding:0.7rem 1.5rem; border-radius:6px; text-decoration:none; font-weight:600;">
            🗑️ Confirmar Exclusão
          </a>
          <a href="../views/admin_pedidos.php"
             style="background:transparent; color:var(--cor-primaria); border:1.5px solid var(--cor-primaria); padding:0.7rem 1.5rem; border-radius:6px; text-decoration:none; font-weight:600;">
            ← Cancelar
          </a>
        </div>
      </div>
    </body>
    </html>
    <?php
    exit;
}

/* ============================================================
   EXCLUSÃO CONFIRMADA
   ============================================================ */
try {
    $pdo  = conectar();
    $stmt = $pdo->prepare('DELETE FROM pedidos WHERE id = :id');
    $stmt->execute([':id' => $id]);

    if ($stmt->rowCount() > 0) {
        header('Location: ../views/admin_pedidos.php?sucesso=' . urlencode("Pedido #{$id} excluído com sucesso."));
    } else {
        header('Location: ../views/admin_pedidos.php?erro=' . urlencode('Pedido não encontrado ou já excluído.'));
    }

} catch (PDOException $e) {
    error_log('[AlphaDrop] Erro ao excluir pedido: ' . $e->getMessage());
    header('Location: ../views/admin_pedidos.php?erro=' . urlencode('Erro interno ao excluir. Tente novamente.'));
}

exit;
