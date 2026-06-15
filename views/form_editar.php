<?php
/**
 * views/form_editar.php
 * AlphaDrop — Formulário de edição de pedido (CRUD - Update)
 */

require_once __DIR__ . '/../db/conexao.php';

$id      = filter_var($_GET['id'] ?? 0, FILTER_VALIDATE_INT);
$msg_err = $_GET['erro'] ?? '';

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
?>
<!DOCTYPE html>
<html lang="pt-BR" data-tema="claro">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Editar Pedido #<?= $id ?> – AlphaDrop Admin</title>
  <link rel="stylesheet" href="../css/estilos.css" />
</head>
<body>

  <header style="background:#0f172a; color:#fff; padding:1rem 1.5rem; display:flex; justify-content:space-between; align-items:center;">
    <strong>⚡ AlphaDrop Admin</strong>
    <div style="display:flex; gap:1rem; font-size:0.88rem;">
      <a href="admin_pedidos.php" style="color:#93c5fd; text-decoration:none;">← Voltar à Lista</a>
      <a href="../index.html" style="color:#93c5fd; text-decoration:none;">Ir ao Site</a>
    </div>
  </header>

  <main style="padding:2rem 0;">
    <div class="container" style="max-width: 760px;">

      <nav class="breadcrumb">
        <a href="admin_pedidos.php">Pedidos</a>
        <span class="sep">›</span>
        <span>Editar #<?= $id ?></span>
      </nav>

      <h1 class="secao-titulo">✏️ Editar Pedido #<?= $id ?></h1>

      <?php if ($msg_err): ?>
        <div class="alerta alerta-erro" role="alert" style="margin-bottom:1rem;">
          ❌ <?= htmlspecialchars(urldecode($msg_err)) ?>
        </div>
      <?php endif; ?>

      <form action="../actions/editar_pedido.php" method="POST" aria-label="Formulário de edição">
        <input type="hidden" name="id" value="<?= $id ?>" />

        <!-- Dados Pessoais -->
        <fieldset style="border:1px solid var(--borda); border-radius:var(--radius); padding:1.5rem; margin-bottom:1.5rem;">
          <legend style="font-weight:700; font-size:0.95rem; padding:0 0.5rem;">👤 Dados Pessoais</legend>
          <div class="form-grid">
            <div class="form-grupo">
              <label for="nome">Nome <span style="color:#dc2626;">*</span></label>
              <input type="text" id="nome" name="nome" required minlength="3" maxlength="100"
                     value="<?= htmlspecialchars($pedido['nome']) ?>" />
            </div>
            <div class="form-grupo">
              <label for="email">E-mail <span style="color:#dc2626;">*</span></label>
              <input type="email" id="email" name="email" required maxlength="100"
                     value="<?= htmlspecialchars($pedido['email']) ?>" />
            </div>
            <div class="form-grupo">
              <label for="telefone">Telefone</label>
              <input type="tel" id="telefone" name="telefone" maxlength="15"
                     value="<?= htmlspecialchars($pedido['telefone']) ?>" />
            </div>
            <div class="form-grupo">
              <label for="status">Status <span style="color:#dc2626;">*</span></label>
              <select id="status" name="status" required>
                <?php foreach(['pendente','processando','enviado','entregue','cancelado'] as $s): ?>
                  <option value="<?= $s ?>" <?= $pedido['status'] === $s ? 'selected' : '' ?>>
                    <?= ucfirst($s) ?>
                  </option>
                <?php endforeach; ?>
              </select>
            </div>
          </div>
        </fieldset>

        <!-- Endereço -->
        <fieldset style="border:1px solid var(--borda); border-radius:var(--radius); padding:1.5rem; margin-bottom:1.5rem;">
          <legend style="font-weight:700; font-size:0.95rem; padding:0 0.5rem;">📍 Endereço</legend>
          <div class="form-grid">
            <div class="form-grupo">
              <label for="cep">CEP</label>
              <input type="text" id="cep" name="cep" maxlength="9"
                     value="<?= htmlspecialchars($pedido['cep']) ?>" />
            </div>
            <div class="form-grupo span-2">
              <label for="endereco">Endereço</label>
              <input type="text" id="endereco" name="endereco" maxlength="200"
                     value="<?= htmlspecialchars($pedido['endereco']) ?>" />
            </div>
            <div class="form-grupo">
              <label for="cidade">Cidade</label>
              <input type="text" id="cidade" name="cidade" maxlength="80"
                     value="<?= htmlspecialchars($pedido['cidade']) ?>" />
            </div>
            <div class="form-grupo">
              <label for="estado">Estado</label>
              <select id="estado" name="estado">
                <?php
                $estados = ['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS',
                            'MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC',
                            'SP','SE','TO'];
                foreach($estados as $uf):
                ?>
                  <option value="<?= $uf ?>" <?= $pedido['estado'] === $uf ? 'selected' : '' ?>>
                    <?= $uf ?>
                  </option>
                <?php endforeach; ?>
              </select>
            </div>
          </div>
        </fieldset>

        <!-- Mensagem -->
        <fieldset style="border:1px solid var(--borda); border-radius:var(--radius); padding:1.5rem; margin-bottom:1.5rem;">
          <legend style="font-weight:700; font-size:0.95rem; padding:0 0.5rem;">💬 Mensagem</legend>
          <div class="form-grid">
            <div class="form-grupo">
              <label for="assunto">Assunto</label>
              <select id="assunto" name="assunto">
                <?php foreach(['Pedido','Dúvida','Suporte','Devolucao','Outro'] as $a): ?>
                  <option value="<?= $a ?>" <?= $pedido['assunto'] === $a ? 'selected' : '' ?>>
                    <?= $a ?>
                  </option>
                <?php endforeach; ?>
              </select>
            </div>
            <div class="form-grupo span-2">
              <label for="mensagem">Mensagem</label>
              <textarea id="mensagem" name="mensagem" rows="5" maxlength="1000"><?= htmlspecialchars($pedido['mensagem']) ?></textarea>
            </div>
          </div>
        </fieldset>

        <!-- Botões -->
        <div style="display:flex; gap:0.75rem; flex-wrap:wrap;">
          <button type="submit" class="btn btn-primario" style="flex:1; justify-content:center;">
            💾 Salvar Alterações
          </button>
          <a href="admin_pedidos.php" class="btn btn-outline">Cancelar</a>
          <a href="../actions/deletar_pedido.php?id=<?= $id ?>"
             class="btn btn-perigo" style="margin-left:auto;">
            🗑️ Excluir Pedido
          </a>
        </div>
      </form>
    </div>
  </main>

  <script src="../js/app.js"></script>
</body>
</html>
