<?php
/**
 * views/admin_pedidos.php
 * AlphaDrop — Painel Administrativo (CRUD de Pedidos)
 *
 * Funcionalidades:
 * - Listar todos os pedidos com paginação
 * - Filtrar por status ou busca por nome/e-mail
 * - Editar e excluir pedidos
 * - Exibir estatísticas rápidas
 */

require_once __DIR__ . '/../db/conexao.php';

/* ============================================================
   1. PARÂMETROS DA REQUISIÇÃO
   ============================================================ */
$pagina_atual  = max(1, filter_var($_GET['pagina'] ?? 1, FILTER_VALIDATE_INT));
$por_pagina    = 10;
$offset        = ($pagina_atual - 1) * $por_pagina;
$filtro_status = $_GET['status'] ?? '';
$busca         = trim($_GET['busca'] ?? '');
$msg_sucesso   = $_GET['sucesso'] ?? '';
$msg_erro      = $_GET['erro'] ?? '';

/* ============================================================
   2. CONSULTAS AO BANCO
   ============================================================ */
try {
    $pdo = conectar();

    /* ——— Cláusula WHERE dinâmica ——— */
    $where      = 'WHERE 1=1';
    $parametros = [];

    if (!empty($filtro_status)) {
        $where .= ' AND status = :status';
        $parametros[':status'] = $filtro_status;
    }

    if (!empty($busca)) {
        $where .= ' AND (nome LIKE :busca OR email LIKE :busca OR id = :id_busca)';
        $parametros[':busca']    = '%' . $busca . '%';
        $parametros[':id_busca'] = is_numeric($busca) ? (int)$busca : -1;
    }

    /* ——— Total de registros (para paginação) ——— */
    $stmtTotal = $pdo->prepare("SELECT COUNT(*) AS total FROM pedidos {$where}");
    $stmtTotal->execute($parametros);
    $total_registros = $stmtTotal->fetch()['total'];
    $total_paginas   = max(1, (int)ceil($total_registros / $por_pagina));

    /* ——— Pedidos da página atual ——— */
    $sql = "
        SELECT id, nome, email, telefone, cidade, estado,
               assunto, status, total, quantidade, criado_em
        FROM pedidos
        {$where}
        ORDER BY criado_em DESC
        LIMIT :limit OFFSET :offset
    ";

    $stmt = $pdo->prepare($sql);
    foreach ($parametros as $chave => $valor) {
        $stmt->bindValue($chave, $valor);
    }
    $stmt->bindValue(':limit',  $por_pagina, PDO::PARAM_INT);
    $stmt->bindValue(':offset', $offset,     PDO::PARAM_INT);
    $stmt->execute();
    $pedidos = $stmt->fetchAll();

    /* ——— Estatísticas do dashboard ——— */
    $stats = $pdo->query("
        SELECT
            COUNT(*) AS total,
            SUM(CASE WHEN status = 'pendente'    THEN 1 ELSE 0 END) AS pendentes,
            SUM(CASE WHEN status = 'enviado'     THEN 1 ELSE 0 END) AS enviados,
            SUM(CASE WHEN status = 'entregue'    THEN 1 ELSE 0 END) AS entregues,
            COALESCE(SUM(total), 0)                                  AS faturamento
        FROM pedidos
    ")->fetch();

} catch (PDOException $e) {
    $pedidos = [];
    $total_registros = $total_paginas = 0;
    $stats = ['total'=>0,'pendentes'=>0,'enviados'=>0,'entregues'=>0,'faturamento'=>0];
    $msg_erro = 'Erro ao conectar ao banco. Verifique db/conexao.php.';
}

/* ============================================================
   3. MAPEAMENTO DE CORES DE STATUS
   ============================================================ */
function corStatus(string $status): string
{
    return match($status) {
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
  <title>Painel Admin – AlphaDrop</title>
  <link rel="stylesheet" href="../css/estilos.css" />
  <style>
    /* Estilos extras apenas para o admin */
    .admin-header {
      background: #0f172a;
      color: #fff;
      padding: 1rem 1.5rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .admin-header a { color: #93c5fd; text-decoration: none; font-size: 0.88rem; }
    .admin-header a:hover { text-decoration: underline; }
    .stat-cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
      gap: 1rem;
      margin-bottom: 1.5rem;
    }
    .stat-card {
      background: var(--fundo-card);
      border: 1px solid var(--borda);
      border-radius: var(--radius);
      padding: 1.25rem;
      text-align: center;
    }
    .stat-card .stat-valor {
      font-size: 1.6rem;
      font-weight: 700;
      color: var(--cor-primaria);
      display: block;
    }
    .stat-card .stat-label {
      font-size: 0.78rem;
      color: var(--texto-secundario);
      margin-top: 0.2rem;
    }
    .badge-status {
      padding: 0.2rem 0.6rem;
      border-radius: 999px;
      font-size: 0.73rem;
      font-weight: 600;
    }
    .tabela-admin {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.88rem;
      background: var(--fundo-card);
      border: 1px solid var(--borda);
      border-radius: var(--radius);
      overflow: hidden;
    }
    .tabela-admin th {
      background: #0f172a;
      color: #fff;
      padding: 0.85rem 1rem;
      text-align: left;
      font-size: 0.78rem;
      text-transform: uppercase;
      letter-spacing: 0.4px;
    }
    .tabela-admin td {
      padding: 0.85rem 1rem;
      border-bottom: 1px solid var(--borda);
      color: var(--texto-principal);
      vertical-align: middle;
    }
    .tabela-admin tr:last-child td { border-bottom: none; }
    .tabela-admin tr:hover td { background: var(--fundo-pagina); }
    .acoes-td { display: flex; gap: 0.4rem; }
    .btn-acao {
      padding: 0.35rem 0.7rem;
      border-radius: 5px;
      font-size: 0.78rem;
      font-weight: 600;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 0.3rem;
      border: none;
      cursor: pointer;
      font-family: inherit;
    }
    .btn-ver    { background: #eff6ff; color: #2563eb; }
    .btn-editar { background: #fef3c7; color: #92400e; }
    .btn-del    { background: #fee2e2; color: #dc2626; }
    .paginacao  { display: flex; gap: 0.4rem; justify-content: center; margin-top: 1.5rem; flex-wrap: wrap; }
    .paginacao a, .paginacao span {
      padding: 0.5rem 0.9rem;
      border: 1px solid var(--borda);
      border-radius: 6px;
      font-size: 0.85rem;
      text-decoration: none;
      color: var(--texto-principal);
      background: var(--fundo-card);
    }
    .paginacao .ativa { background: var(--cor-primaria); color: #fff; border-color: var(--cor-primaria); }
    .paginacao a:hover { background: var(--fundo-pagina); }
    .filtros-admin { display: flex; gap: 0.75rem; flex-wrap: wrap; margin-bottom: 1.25rem; }
    .filtros-admin input, .filtros-admin select {
      padding: 0.55rem 0.9rem;
      border: 1px solid var(--borda);
      border-radius: 6px;
      font-family: inherit;
      font-size: 0.88rem;
      background: var(--fundo-card);
      color: var(--texto-principal);
    }
    @media (max-width: 700px) {
      .tabela-admin { display: block; overflow-x: auto; }
    }
  </style>
</head>
<body>

  <!-- Admin Header -->
  <header class="admin-header">
    <div style="display:flex; align-items:center; gap:0.75rem;">
      <strong style="font-size:1.1rem;">⚡ AlphaDrop</strong>
      <span style="opacity:0.5; font-size:0.9rem;">|</span>
      <span style="font-size:0.9rem; opacity:0.8;">Painel Administrativo</span>
    </div>
    <div style="display:flex; gap:1rem;">
      <a href="../index.html">← Voltar ao Site</a>
      <button class="btn-tema" id="btn-tema" aria-label="Alternar tema" title="Tema"
              style="background:rgba(255,255,255,0.1); color:#fff; border:none; width:32px; height:32px; border-radius:50%; cursor:pointer; font-size:0.9rem;">
        🌙
      </button>
    </div>
  </header>

  <main style="padding: 2rem 0; min-height: calc(100vh - 60px);">
    <div class="container">

      <h1 style="font-size:1.4rem; font-weight:700; margin-bottom:1.5rem;">
        📋 Gerenciamento de Pedidos
      </h1>

      <!-- Mensagens de feedback -->
      <?php if ($msg_sucesso): ?>
        <div class="alerta alerta-sucesso" role="alert" style="margin-bottom:1rem;">
          ✅ <?= htmlspecialchars(urldecode($msg_sucesso)) ?>
        </div>
      <?php endif; ?>

      <?php if ($msg_erro): ?>
        <div class="alerta alerta-erro" role="alert" style="margin-bottom:1rem;">
          ❌ <?= htmlspecialchars(urldecode($msg_erro)) ?>
        </div>
      <?php endif; ?>

      <!-- Estatísticas -->
      <div class="stat-cards">
        <div class="stat-card">
          <span class="stat-valor"><?= $stats['total'] ?></span>
          <span class="stat-label">Total de Pedidos</span>
        </div>
        <div class="stat-card">
          <span class="stat-valor" style="color:#d97706;"><?= $stats['pendentes'] ?></span>
          <span class="stat-label">Pendentes</span>
        </div>
        <div class="stat-card">
          <span class="stat-valor" style="color:#7c3aed;"><?= $stats['enviados'] ?></span>
          <span class="stat-label">Enviados</span>
        </div>
        <div class="stat-card">
          <span class="stat-valor" style="color:#16a34a;"><?= $stats['entregues'] ?></span>
          <span class="stat-label">Entregues</span>
        </div>
        <div class="stat-card">
          <span class="stat-valor" style="color:#2563eb;">
            R$ <?= number_format($stats['faturamento'], 2, ',', '.') ?>
          </span>
          <span class="stat-label">Faturamento Total</span>
        </div>
      </div>

      <!-- Filtros -->
      <form method="GET" action="" class="filtros-admin">
        <input
          type="text"
          name="busca"
          placeholder="🔍 Buscar por nome, e-mail ou ID..."
          value="<?= htmlspecialchars($busca) ?>"
          style="flex:1; min-width:200px;"
        />
        <select name="status">
          <option value="">Todos os status</option>
          <?php foreach(['pendente','processando','enviado','entregue','cancelado'] as $s): ?>
            <option value="<?= $s ?>" <?= $filtro_status === $s ? 'selected' : '' ?>>
              <?= ucfirst($s) ?>
            </option>
          <?php endforeach; ?>
        </select>
        <button type="submit" class="btn btn-primario">Filtrar</button>
        <a href="admin_pedidos.php" class="btn btn-outline">Limpar</a>
      </form>

      <!-- Contagem de resultados -->
      <p style="font-size:0.85rem; color:var(--texto-secundario); margin-bottom:1rem;" aria-live="polite">
        <?= $total_registros ?> pedido<?= $total_registros !== 1 ? 's' : '' ?> encontrado<?= $total_registros !== 1 ? 's' : '' ?>
        <?= $pagina_atual > 1 ? "(página {$pagina_atual} de {$total_paginas})" : '' ?>
      </p>

      <!-- Tabela de pedidos -->
      <?php if (empty($pedidos)): ?>
        <div style="text-align:center; padding:3rem; color:var(--texto-secundario);">
          <p style="font-size:2rem; margin-bottom:0.5rem;">📭</p>
          <p>Nenhum pedido encontrado.</p>
        </div>
      <?php else: ?>
        <div style="overflow-x:auto;" role="region" aria-label="Tabela de pedidos">
          <table class="tabela-admin" aria-label="Lista de pedidos">
            <thead>
              <tr>
                <th scope="col">ID</th>
                <th scope="col">Nome</th>
                <th scope="col">E-mail</th>
                <th scope="col">Cidade/UF</th>
                <th scope="col">Assunto</th>
                <th scope="col">Total</th>
                <th scope="col">Status</th>
                <th scope="col">Data</th>
                <th scope="col">Ações</th>
              </tr>
            </thead>
            <tbody>
              <?php foreach ($pedidos as $p): ?>
                <tr>
                  <td><strong>#<?= $p['id'] ?></strong></td>
                  <td><?= htmlspecialchars($p['nome']) ?></td>
                  <td style="font-size:0.82rem;"><?= htmlspecialchars($p['email']) ?></td>
                  <td><?= htmlspecialchars($p['cidade']) ?>/<?= htmlspecialchars($p['estado']) ?></td>
                  <td><?= htmlspecialchars($p['assunto']) ?></td>
                  <td>
                    <?php if ($p['total'] > 0): ?>
                      <strong>R$ <?= number_format($p['total'], 2, ',', '.') ?></strong>
                    <?php else: ?>
                      <span style="color:var(--texto-secundario);">—</span>
                    <?php endif; ?>
                  </td>
                  <td>
                    <span class="badge-status" style="<?= corStatus($p['status']) ?>">
                      <?= ucfirst($p['status']) ?>
                    </span>
                  </td>
                  <td style="font-size:0.8rem; color:var(--texto-secundario);">
                    <?= date('d/m/Y H:i', strtotime($p['criado_em'])) ?>
                  </td>
                  <td>
                    <div class="acoes-td">
                      <a href="detalhe_pedido.php?id=<?= $p['id'] ?>"
                         class="btn-acao btn-ver" title="Ver detalhes">
                        👁️ Ver
                      </a>
                      <a href="form_editar.php?id=<?= $p['id'] ?>"
                         class="btn-acao btn-editar" title="Editar pedido">
                        ✏️ Editar
                      </a>
                      <a href="../actions/deletar_pedido.php?id=<?= $p['id'] ?>"
                         class="btn-acao btn-del" title="Excluir pedido">
                        🗑️ Excluir
                      </a>
                    </div>
                  </td>
                </tr>
              <?php endforeach; ?>
            </tbody>
          </table>
        </div>

        <!-- Paginação -->
        <?php if ($total_paginas > 1): ?>
          <nav class="paginacao" aria-label="Paginação dos pedidos">
            <?php if ($pagina_atual > 1): ?>
              <a href="?pagina=<?= $pagina_atual - 1 ?>&status=<?= urlencode($filtro_status) ?>&busca=<?= urlencode($busca) ?>">
                ← Anterior
              </a>
            <?php endif; ?>

            <?php for ($i = 1; $i <= $total_paginas; $i++): ?>
              <?php if ($i === $pagina_atual): ?>
                <span class="ativa" aria-current="page"><?= $i ?></span>
              <?php else: ?>
                <a href="?pagina=<?= $i ?>&status=<?= urlencode($filtro_status) ?>&busca=<?= urlencode($busca) ?>">
                  <?= $i ?>
                </a>
              <?php endif; ?>
            <?php endfor; ?>

            <?php if ($pagina_atual < $total_paginas): ?>
              <a href="?pagina=<?= $pagina_atual + 1 ?>&status=<?= urlencode($filtro_status) ?>&busca=<?= urlencode($busca) ?>">
                Próxima →
              </a>
            <?php endif; ?>
          </nav>
        <?php endif; ?>

      <?php endif; ?>
    </div>
  </main>

  <script src="../js/app.js"></script>
</body>
</html>
