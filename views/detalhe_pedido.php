<?php
/**
 * views/detalhe_pedido.php
 * AlphaDrop — Visualização detalhada de um pedido (CRUD - Read)
 */

require_once __DIR__ . '/../db/conexao.php';

$id = filter_var($_GET['id'] ?? 0, FILTER_VALIDATE_INT);

if (!$id || $id <= 0) {
    header('Location: admin_pedidos.php?erro=' . urlencode('ID inválido.'));
    exit;
}

try {
    $pdo  = conectar();
    $stmt = $pdo->prepare('SELECT * FROM pedidos WHERE id = :id');
    $stmt->execute([':id' => $id]);
    $pedido = $stmt->fetch();
} catch (PDOException $e) {
    $pedido = null;
}

if (!$pedido) {
    header('Location: admin_pedidos.php?erro=' . urlencode('Pedido não encontrado.'));
    exit;
}

/* Decodifica os itens do carrinho (JSON) */
$itens = json_decode($pedido['itens_json'] ?? '[]', true) ?: [];

function corStatus(string $s): string {
    return match($s) {
        'pendente'    => 'background:#fef3c7; color:#92400e;',
        'processando' => 'background:#dbeafe; color:#1e40af;',
        'enviado'     => 'background:#ede9fe; color:#5b21b6;',
        'entregue'    => 'background:#d1fae5; color:#065f46;',
        'cancelado'   => 'background:#fee2e2; color:#991b1b;',
        default       => 'background:#f1f5f9; color:#475569;',
    };
}
?>
<!DOCTYPE html>
<html lang="pt-BR" data-tema="claro">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Pedido #<?= $id ?> – AlphaDrop Admin</title>
  <link rel="stylesheet" href="../css/estilos.css" />
</head>
<body>

  <header style="background:#0f172a; color:#fff; padding:1rem 1.5rem; display:flex; justify-content:space-between; align-items:center;">
    <strong>⚡ AlphaDrop Admin</strong>
    <a href="admin_pedidos.php" style="color:#93c5fd; font-size:0.88rem; text-decoration:none;">← Voltar à Lista</a>
  </header>

  <main style="padding:2rem 0;">
    <div class="container" style="max-width: 760px;">

      <nav class="breadcrumb">
        <a href="admin_pedidos.php">Pedidos</a>
        <span class="sep">›</span>
        <span>Pedido #<?= $id ?></span>
      </nav>

      <!-- Título e ações -->
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1.5rem; flex-wrap:wrap; gap:0.75rem;">
        <h1 style="font-size:1.3rem; font-weight:700;">
          👁️ Pedido #<?= $id ?>
          <span style="font-size:0.75rem; padding:0.2rem 0.7rem; border-radius:999px; font-weight:600; margin-left:0.5rem; <?= corStatus($pedido['status']) ?>">
            <?= ucfirst($pedido['status']) ?>
          </span>
        </h1>
        <div style="display:flex; gap:0.5rem;">
          <a href="form_editar.php?id=<?= $id ?>" class="btn btn-outline">✏️ Editar</a>
          <a href="../actions/deletar_pedido.php?id=<?= $id ?>" class="btn btn-perigo">🗑️ Excluir</a>
        </div>
      </div>

      <!-- Dados do cliente -->
      <section style="background:var(--fundo-card); border:1px solid var(--borda); border-radius:var(--radius); padding:1.5rem; margin-bottom:1.25rem;">
        <h2 style="font-size:0.95rem; font-weight:700; margin-bottom:1.25rem; padding-bottom:0.75rem; border-bottom:1px solid var(--borda);">
          👤 Dados do Cliente
        </h2>
        <dl style="display:grid; grid-template-columns:1fr 1fr; gap:0.75rem 1.5rem; font-size:0.88rem;">
          <div>
            <dt style="font-size:0.75rem; color:var(--texto-secundario); text-transform:uppercase; letter-spacing:.4px;">Nome</dt>
            <dd style="font-weight:600; margin-top:0.1rem;"><?= htmlspecialchars($pedido['nome']) ?></dd>
          </div>
          <div>
            <dt style="font-size:0.75rem; color:var(--texto-secundario); text-transform:uppercase; letter-spacing:.4px;">CPF</dt>
            <dd style="font-weight:600; margin-top:0.1rem;"><?= htmlspecialchars($pedido['cpf'] ?? '—') ?></dd>
          </div>
          <div>
            <dt style="font-size:0.75rem; color:var(--texto-secundario); text-transform:uppercase; letter-spacing:.4px;">E-mail</dt>
            <dd style="font-weight:600; margin-top:0.1rem;"><?= htmlspecialchars($pedido['email']) ?></dd>
          </div>
          <div>
            <dt style="font-size:0.75rem; color:var(--texto-secundario); text-transform:uppercase; letter-spacing:.4px;">Telefone</dt>
            <dd style="font-weight:600; margin-top:0.1rem;"><?= htmlspecialchars($pedido['telefone']) ?></dd>
          </div>
          <div style="grid-column:span 2;">
            <dt style="font-size:0.75rem; color:var(--texto-secundario); text-transform:uppercase; letter-spacing:.4px;">Endereço</dt>
            <dd style="font-weight:600; margin-top:0.1rem;">
              <?= htmlspecialchars($pedido['endereco']) ?>,
              <?= htmlspecialchars($pedido['cidade']) ?>/<?= htmlspecialchars($pedido['estado']) ?> — CEP <?= htmlspecialchars($pedido['cep']) ?>
            </dd>
          </div>
        </dl>
      </section>

      <!-- Dados do pedido -->
      <section style="background:var(--fundo-card); border:1px solid var(--borda); border-radius:var(--radius); padding:1.5rem; margin-bottom:1.25rem;">
        <h2 style="font-size:0.95rem; font-weight:700; margin-bottom:1.25rem; padding-bottom:0.75rem; border-bottom:1px solid var(--borda);">
          📋 Dados do Pedido
        </h2>
        <dl style="display:grid; grid-template-columns:1fr 1fr; gap:0.75rem 1.5rem; font-size:0.88rem;">
          <div>
            <dt style="font-size:0.75rem; color:var(--texto-secundario); text-transform:uppercase; letter-spacing:.4px;">Assunto</dt>
            <dd style="font-weight:600; margin-top:0.1rem;"><?= htmlspecialchars($pedido['assunto']) ?></dd>
          </div>
          <div>
            <dt style="font-size:0.75rem; color:var(--texto-secundario); text-transform:uppercase; letter-spacing:.4px;">Total</dt>
            <dd style="font-weight:700; color:var(--cor-primaria); font-size:1.1rem; margin-top:0.1rem;">
              R$ <?= number_format($pedido['total'] ?? 0, 2, ',', '.') ?>
            </dd>
          </div>
          <div>
            <dt style="font-size:0.75rem; color:var(--texto-secundario); text-transform:uppercase; letter-spacing:.4px;">Data de Criação</dt>
            <dd style="font-weight:600; margin-top:0.1rem;"><?= date('d/m/Y H:i', strtotime($pedido['criado_em'])) ?></dd>
          </div>
          <div>
            <dt style="font-size:0.75rem; color:var(--texto-secundario); text-transform:uppercase; letter-spacing:.4px;">Última Atualização</dt>
            <dd style="font-weight:600; margin-top:0.1rem;"><?= date('d/m/Y H:i', strtotime($pedido['atualizado_em'])) ?></dd>
          </div>
          <div style="grid-column:span 2;">
            <dt style="font-size:0.75rem; color:var(--texto-secundario); text-transform:uppercase; letter-spacing:.4px;">Mensagem</dt>
            <dd style="font-weight:400; margin-top:0.1rem; white-space:pre-line; line-height:1.6;">
              <?= htmlspecialchars($pedido['mensagem']) ?>
            </dd>
          </div>
        </dl>
      </section>

      <!-- Itens do carrinho -->
      <?php if (!empty($itens)): ?>
      <section style="background:var(--fundo-card); border:1px solid var(--borda); border-radius:var(--radius); padding:1.5rem; margin-bottom:1.25rem;">
        <h2 style="font-size:0.95rem; font-weight:700; margin-bottom:1.25rem; padding-bottom:0.75rem; border-bottom:1px solid var(--borda);">
          🛒 Itens do Pedido
        </h2>
        <div style="overflow-x:auto; -webkit-overflow-scrolling:touch;">
        <table style="width:100%; border-collapse:collapse; font-size:0.88rem; min-width:380px;">
          <thead>
            <tr style="border-bottom:1px solid var(--borda);">
              <th style="text-align:left; padding:0.5rem; font-size:0.78rem; color:var(--texto-secundario);">Produto</th>
              <th style="text-align:right; padding:0.5rem; font-size:0.78rem; color:var(--texto-secundario);">Qtd</th>
              <th style="text-align:right; padding:0.5rem; font-size:0.78rem; color:var(--texto-secundario);">Unitário</th>
              <th style="text-align:right; padding:0.5rem; font-size:0.78rem; color:var(--texto-secundario);">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            <?php foreach ($itens as $item): ?>
              <tr style="border-bottom:1px solid var(--borda);">
                <td style="padding:0.6rem 0.5rem;">
                  <?= htmlspecialchars($item['emoji'] ?? '') ?>
                  <?= htmlspecialchars($item['nome'] ?? '—') ?>
                </td>
                <td style="text-align:right; padding:0.6rem 0.5rem;"><?= (int)($item['qtd'] ?? 1) ?></td>
                <td style="text-align:right; padding:0.6rem 0.5rem;">
                  R$ <?= number_format($item['preco'] ?? 0, 2, ',', '.') ?>
                </td>
                <td style="text-align:right; padding:0.6rem 0.5rem; font-weight:600;">
                  R$ <?= number_format(($item['preco'] ?? 0) * ($item['qtd'] ?? 1), 2, ',', '.') ?>
                </td>
              </tr>
            <?php endforeach; ?>
          </tbody>
          <tfoot>
            <tr>
              <td colspan="3" style="text-align:right; padding:0.75rem 0.5rem; font-weight:700;">Total:</td>
              <td style="text-align:right; padding:0.75rem 0.5rem; font-weight:700; color:var(--cor-primaria); font-size:1.05rem;">
                R$ <?= number_format($pedido['total'] ?? 0, 2, ',', '.') ?>
              </td>
            </tr>
          </tfoot>
        </table>
        </div>
      </section>
      <?php endif; ?>

      <!-- Rodapé de ações -->
      <div style="display:flex; gap:0.75rem; flex-wrap:wrap;">
        <a href="form_editar.php?id=<?= $id ?>" class="btn btn-primario">✏️ Editar Pedido</a>
        <a href="admin_pedidos.php" class="btn btn-outline">← Voltar à Lista</a>
      </div>

    </div>
  </main>

  <script src="../js/app.js"></script>
</body>
</html>
