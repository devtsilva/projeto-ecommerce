-- =============================================================
-- banco.sql — AlphaDrop
-- Script para criação do banco de dados e tabelas
-- Projeto Final — Desenvolvimento Web (PHP + MySQL)
--
-- Como usar:
--   1. Abra o phpMyAdmin ou o terminal MySQL
--   2. Execute este arquivo completo
--   3. O banco "alphadrop" será criado automaticamente
-- =============================================================

-- Remove o banco se já existir (útil para reiniciar)
DROP DATABASE IF EXISTS alphadrop;

-- Cria o banco de dados com suporte a emojis (utf8mb4)
CREATE DATABASE alphadrop
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE alphadrop;

-- =============================================================
-- TABELA: pedidos
-- Armazena os pedidos/contatos enviados pelo formulário do site
-- =============================================================
CREATE TABLE pedidos (
    id            INT             NOT NULL AUTO_INCREMENT,
    nome          VARCHAR(100)    NOT NULL                  COMMENT 'Nome completo do cliente',
    cpf           VARCHAR(14)     NOT NULL DEFAULT ''       COMMENT 'CPF formatado (000.000.000-00)',
    email         VARCHAR(100)    NOT NULL                  COMMENT 'E-mail do cliente',
    telefone      VARCHAR(15)     NOT NULL DEFAULT ''       COMMENT 'Telefone com DDD',
    cep           VARCHAR(9)      NOT NULL DEFAULT ''       COMMENT 'CEP formatado (00000-000)',
    endereco      VARCHAR(200)    NOT NULL DEFAULT ''       COMMENT 'Logradouro e número',
    cidade        VARCHAR(80)     NOT NULL DEFAULT ''       COMMENT 'Cidade',
    estado        CHAR(2)         NOT NULL DEFAULT 'CE'     COMMENT 'UF (sigla)',
    assunto       VARCHAR(50)     NOT NULL                  COMMENT 'Tipo: Pedido, Dúvida, Suporte...',
    mensagem      TEXT            NOT NULL                  COMMENT 'Corpo da mensagem/pedido',
    itens_json    TEXT                     DEFAULT '[]'     COMMENT 'JSON com os itens do carrinho',
    total         DECIMAL(10, 2)           DEFAULT 0.00     COMMENT 'Valor total do pedido (R$)',
    quantidade    SMALLINT        UNSIGNED DEFAULT 0        COMMENT 'Quantidade total de itens',
    status        ENUM(
                    'pendente',
                    'processando',
                    'enviado',
                    'entregue',
                    'cancelado'
                  )               NOT NULL DEFAULT 'pendente' COMMENT 'Status atual do pedido',
    criado_em     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP            COMMENT 'Data/hora de criação',
    atualizado_em TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP
                                           ON UPDATE CURRENT_TIMESTAMP         COMMENT 'Última atualização',

    PRIMARY KEY (id),
    INDEX idx_email  (email),
    INDEX idx_status (status),
    INDEX idx_criado (criado_em)

) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci
  COMMENT='Pedidos e contatos recebidos pelo formulário do site';


-- =============================================================
-- DADOS DE EXEMPLO (para testar o CRUD sem depender do frontend)
-- =============================================================
INSERT INTO pedidos
    (nome, cpf, email, telefone, cep, endereco, cidade, estado, assunto, mensagem, itens_json, total, quantidade, status)
VALUES
    (
        'João da Silva',
        '123.456.789-09',
        'joao@example.com',
        '(85) 99999-0001',
        '60000-000',
        'Rua das Flores, 42',
        'Fortaleza',
        'CE',
        'Pedido',
        'Olá! Gostaria de confirmar meu pedido:\n- Headphone JBL Tune 510BT × 1 = R$ 199,90\nTotal: R$ 199,90',
        '[{"id":1,"nome":"Headphone Bluetooth JBL Tune 510BT","preco":199.90,"emoji":"🎧","categoria":"Audio","qtd":1}]',
        199.90,
        1,
        'pendente'
    ),
    (
        'Maria Souza',
        '987.654.321-00',
        'maria@example.com',
        '(85) 98888-0002',
        '60150-161',
        'Av. Beira Mar, 1500',
        'Fortaleza',
        'CE',
        'Pedido',
        'Quero comprar o teclado e o mouse gamer.',
        '[{"id":3,"nome":"Teclado Mecânico Redragon K552","preco":289.90,"emoji":"⌨️","categoria":"Periféricos","qtd":1},{"id":4,"nome":"Mouse Gamer Logitech G203","preco":179.90,"emoji":"🖱️","categoria":"Periféricos","qtd":1}]',
        469.80,
        2,
        'processando'
    ),
    (
        'Carlos Oliveira',
        '111.222.333-96',
        'carlos@example.com',
        '(11) 97777-0003',
        '01310-100',
        'Av. Paulista, 1000',
        'São Paulo',
        'SP',
        'Pedido',
        'Pedido do Monitor LG e do SSD Kingston.',
        '[{"id":11,"nome":"Monitor LG 24\" Full HD","preco":1249.90,"emoji":"🖥️","categoria":"Monitores","qtd":1},{"id":6,"nome":"SSD Kingston NV2 480GB","preco":299.90,"emoji":"💾","categoria":"Armazenamento","qtd":1}]',
        1549.80,
        2,
        'enviado'
    ),
    (
        'Ana Lima',
        '444.555.666-87',
        'ana@example.com',
        '(21) 96666-0004',
        '20040-020',
        'Rua da Assembleia, 200',
        'Rio de Janeiro',
        'RJ',
        'Dúvida',
        'Gostaria de saber mais sobre a política de devolução dos fones de ouvido.',
        '[]',
        0.00,
        0,
        'entregue'
    ),
    (
        'Pedro Ferreira',
        '777.888.999-00',
        'pedro@example.com',
        '(85) 95555-0005',
        '60175-047',
        'Rua Barão de Studart, 800',
        'Fortaleza',
        'CE',
        'Suporte',
        'Meu headphone JBL chegou com defeito. Preciso de suporte.',
        '[{"id":1,"nome":"Headphone Bluetooth JBL Tune 510BT","preco":199.90,"emoji":"🎧","categoria":"Audio","qtd":1}]',
        199.90,
        1,
        'cancelado'
    );


-- =============================================================
-- VERIFICAÇÃO FINAL
-- =============================================================
-- Exibe a estrutura criada e os dados inseridos
SELECT 'Banco alphadrop criado com sucesso!' AS mensagem;
SELECT COUNT(*) AS total_pedidos FROM pedidos;
DESCRIBE pedidos;
