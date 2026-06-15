# AlphaDrop — E-commerce de Tecnologia

> Projeto Final — Disciplina de Desenvolvimento Web  
> Aluno: Thiago Silva · Junho 2026  
> Stack: **HTML5 · CSS3 · JavaScript ES6+ · PHP 7.4+ · MySQL**

**[🌐 Ver site ao vivo](https://projeto-ecommerce-mu.vercel.app)**

---

## Sobre o Projeto

**AlphaDrop** é um e-commerce de eletrônicos e acessórios tech desenvolvido como projeto final da disciplina de Desenvolvimento Web. O projeto foi construído em três etapas progressivas — de HTML/CSS estático até uma aplicação full-stack com banco de dados — com identidade visual premium inspirada em referências como Stripe, Linear e Vercel.

**Zero frameworks, zero dependências externas** — apenas HTML5, CSS3 puro, JavaScript Vanilla ES6+ e PHP com PDO.

---

## Mapa de Páginas

| Página | Arquivo | Descrição |
|---|---|---|
| Início | `index.html` | Hero, bento grid, marquee infinito, produtos em destaque |
| Catálogo | `produtos.html` | Grid de produtos com filtros e ordenação |
| Produto | `produto-detalhe.html?id=N` | Detalhe, preço Pix/parcelas, produtos relacionados |
| Carrinho | `carrinho.html` | Itens, quantidades, resumo e cálculo de frete |
| Favoritos | `favoritos.html` | Produtos salvos pelo coração, com estado vazio |
| Contato | `contato.html` | Formulário de checkout com validação completa |
| Sobre | `sobre.html` | Página institucional com métricas e diferenciais |
| Admin | `admin/index.php` | Painel CRUD de pedidos (PHP + MySQL) |

---

## Instalação e Execução

### Etapas 1 e 2 — HTML + JavaScript

Sem servidor necessário. Abra qualquer `.html` diretamente no navegador.

> **Nota:** o `fetch()` do `produtos.json` exige protocolo `http://`. Sem servidor, o site usa os dados embutidos no JS como fallback automático (comportamento idêntico).

Para rodar com servidor local simples (Python):
```bash
cd projeto-ecommerce
python -m http.server 8080
# Acesse: http://localhost:8080
```

---

### Etapa 3 — PHP + MySQL

#### Pré-requisitos

- PHP 7.4+ com extensão PDO MySQL ativada
- MySQL 5.7+ ou MariaDB 10.3+
- Servidor local: [XAMPP](https://apachefriends.org) · [MAMP](https://mamp.info) · [Laragon](https://laragon.org)

#### Passo 1 — Copiar o projeto

| Servidor | Destino |
|---|---|
| XAMPP (Windows) | `C:/xampp/htdocs/projeto-ecommerce/` |
| MAMP (Mac) | `/Applications/MAMP/htdocs/projeto-ecommerce/` |
| Laragon (Windows) | `C:/laragon/www/projeto-ecommerce/` |

#### Passo 2 — Criar o banco de dados

Via phpMyAdmin: Importar → selecionar `banco.sql` → Executar.

Via terminal:
```bash
mysql -u root -p < banco.sql
```

O script cria o banco `alphadrop`, a tabela `pedidos` e insere 5 pedidos de exemplo.

#### Passo 3 — Verificar credenciais

`db/conexao.php`:
```php
define('DB_HOST',    'localhost');
define('DB_NOME',    'alphadrop');
define('DB_USUARIO', 'root');
define('DB_SENHA',   '');   // MAMP: 'root'
```

#### Passo 4 — Iniciar e acessar

1. Inicie Apache e MySQL no painel do servidor
2. Acesse:

| URL | Destino |
|---|---|
| `http://localhost/projeto-ecommerce/` | Site principal |
| `http://localhost/projeto-ecommerce/admin/` | Painel administrativo |

---

## Funcionalidades

### Visual e Interface

- Dark mode padrão com toggle persistido em `localStorage`
- Light mode completo com paleta própria via CSS Custom Properties
- Glassmorphism em cards e sidebar (`backdrop-filter: blur`)
- Spotlight effect nos cards — gradiente radial que segue o cursor (CSS `--mx`/`--my`)
- Aurora/mesh gradient animado no hero
- **Fundo interativo do hero** — partículas (starfield) + rede de pontos conectados (NET) em `<canvas>`, reagindo ao cursor; pausam quando o hero sai da tela
- **Tilt 3D nos cards de produto** — inclinação em perspectiva conforme o mouse
- **Borda com brilho animado** no card em destaque do bento (`@property` + conic-gradient)
- **Animação "voar para o carrinho"** — a imagem do produto faz um arco até o ícone ao adicionar
- Bento grid com 5 categorias na homepage
- Infinite marquee com itens de vantagens
- Scroll reveal com `IntersectionObserver` (fade-in escalonado ao entrar na viewport)
- Header com blur e sombra progressiva ao rolar (`scrolled` via JS)
- Skeleton screens durante carregamento (sem spinners genéricos)
- SVG icons inline em todos os elementos — zero emojis na interface
- Imagens reais via Unsplash CDN
- **View Transitions API** — transição animada entre páginas, CSS Level 2
- **Favicon SVG** com gradiente violet→cyan adaptativo ao sistema
- **`prefers-reduced-motion`** — animações desabilitadas automaticamente
- **Skip-to-content** — link acessível ao navegar por teclado (WCAG)
- **Contadores animados** no hero via `IntersectionObserver` + `requestAnimationFrame`

### Mobile

- **Bottom navigation bar** — barra fixa inferior em `≤ 768px` com Início, Produtos, Buscar e Carrinho
- Touch targets com `min-height: 44px` (Apple HIG)
- `touch-action: manipulation` — elimina delay de 300ms no iOS
- Layout responsivo em 5 breakpoints: 1400px · 1024px · 768px · 480px · 360px
- Filtros em accordion expansível no mobile
- `env(safe-area-inset-bottom)` para dispositivos com notch

### Catálogo e Produtos

- 12 produtos em 5 categorias com dados realistas e preços em BRL
- Cards com badge de desconto percentual, avaliação por estrelas SVG e parcelamento
- Página de detalhe com preço Pix (5% de desconto), estoque, quantidade e produtos relacionados
- Breadcrumb dinâmico na página de detalhe

### Filtros e Busca

- Filtros combinados: categoria (checkbox), preço (slider range), avaliação mínima (radio), novidades
- Ordenação: preço crescente/decrescente, avaliação, nome A–Z
- Busca por texto com debounce de 350ms (nome + categoria + descrição)
- Badge com contador de filtros ativos
- URL state: categoria e busca persistem em `?categoria=X&busca=Y`

### Carrinho

- Persiste entre sessões via `localStorage`
- Adicionar, remover e alterar quantidade com controles numéricos
- Toast com "Desfazer" ao remover item (janela de 5 segundos)
- Frete grátis acima de R$ 150 com indicador de progresso
- Badge animado no ícone do carrinho (header + bottom nav)

### Favoritos (Wishlist)

- Coração em cada produto adiciona/remove dos favoritos
- Página dedicada (`favoritos.html`) lista os produtos salvos
- Contagem dinâmica (singular/plural) e badge no ícone do header
- Remoção em tempo real — o card some da lista ao desfavoritar
- Estado vazio com ilustração e CTA para o catálogo
- Persiste entre sessões via `localStorage` (chave `alphadrop_wishlist`)

### Formulário e Checkout

- Validação nativa HTML5 + JavaScript customizado com mensagens em PT-BR
- Máscaras automáticas: CPF (`000.000.000-00`), telefone e CEP
- Validação de CPF com algoritmo de dígitos verificadores
- Barra de progresso de preenchimento em tempo real
- Resumo do carrinho preenchido automaticamente no campo de mensagem

### Painel Administrativo (PHP)

- Listagem de pedidos com busca e filtro por status
- Paginação de 10 itens por página
- Dashboard com totais: pedidos, pendentes e faturamento
- CRUD completo: criar · listar · editar · excluir
- Confirmação antes de excluir
- Prepared Statements (PDO) em todas as queries — proteção contra SQL Injection

---

## Estrutura de Pastas

```
projeto-ecommerce/
│
├── index.html               # Homepage
├── produtos.html            # Catálogo
├── produto-detalhe.html     # Detalhe do produto
├── carrinho.html            # Carrinho de compras
├── favoritos.html           # Lista de favoritos (wishlist)
├── contato.html             # Contato / Checkout
├── sobre.html               # Página institucional
├── favicon.svg              # Ícone SVG com gradiente adaptativo
├── banco.sql                # Script SQL — cria banco e dados de exemplo
├── README.md                # Esta documentação
│
├── css/
│   └── estilos.css          # Design system completo (~3.280 linhas)
│
├── js/
│   └── app.js               # JavaScript principal (~1.750 linhas)
│
├── data/
│   └── produtos.json        # 12 produtos com todos os dados
│
├── images/                  # Imagens locais (se houver)
│
├── db/
│   └── conexao.php          # Conexão PDO centralizada
│
├── actions/
│   ├── criar_pedido.php     # Recebe POST → salva no banco
│   ├── editar_pedido.php    # Atualiza pedido existente
│   └── deletar_pedido.php   # Exclui com confirmação
│
├── views/
│   ├── admin_pedidos.php    # Painel admin (listagem + busca + paginação)
│   ├── form_editar.php      # Formulário de edição de pedido
│   └── detalhe_pedido.php   # Visualização detalhada de um pedido
│
└── admin/
    └── index.php            # Redireciona para o painel admin
```

---

## Design System

### Paleta de Cores

```css
/* Brand — Violet */
--brand:        #7c3aed
--brand-light:  #a78bfa

/* Accent — Cyan */
--accent:       #06b6d4
--accent-light: #67e8f9

/* Backgrounds (dark-first) */
--bg-void:     #030307
--bg-base:     #07070f
--bg-surface:  #0c0c1a
```

### Tipografia

**Fontes:** Space Grotesk (display/headings) + Inter (corpo) via Google Fonts.

| Token | Valor | Uso |
|---|---|---|
| `--text-xs` | 0.6875rem | badges, labels auxiliares |
| `--text-sm` | 0.75rem | captions, helper text |
| `--text-base` | 0.875rem | corpo, labels |
| `--text-lg` | 1.125rem | títulos de card |
| `--text-2xl` | 1.75rem | títulos de seção |
| `--text-4xl` | 3rem | hero, destaque |

### Espaçamento (base 4px)

```
--s-1: 4px   --s-6:  24px
--s-2: 8px   --s-8:  32px
--s-3: 12px  --s-10: 40px
--s-4: 16px  --s-12: 48px
--s-5: 20px  --s-16: 64px
```

---

## Decisões Técnicas

| Aspecto | Decisão | Justificativa |
|---|---|---|
| CSS Framework | Nenhum (CSS puro) | Controle total do design system; sem overhead |
| JavaScript | Vanilla ES6+ | Sem dependências; demonstra domínio nativo |
| PHP | PDO + Prepared Statements | Proteção contra SQL Injection |
| Imagens | Unsplash CDN | Fotos reais sem custo |
| Dark Mode | `data-tema` no `<html>` + CSS vars | Sem flash de tema incorreto na recarga |
| Carrinho / Favoritos | `localStorage` | Persistem entre sessões sem backend |
| Fetch | Com fallback embutido | Funciona com e sem servidor local |
| Fundo do hero | `<canvas>` + `requestAnimationFrame` | Efeito interativo sem biblioteca; pausa fora da viewport |
| Animações | Apenas `transform` e `opacity` | GPU-accelerated; sem layout thrashing |
| Ícones | SVG inline (Lucide Icons) | Zero requests extras; cor via `currentColor` |
| Favicon | SVG com gradiente | Vetorial; adaptativo via `prefers-color-scheme` |
| Fontes | Space Grotesk + Inter | Par tipográfico moderno e legível |
| View Transitions | CSS `@view-transition { navigation: auto }` | Zero JS; degradação graciosa em browsers antigos |

---

## Fluxo CRUD

```
[CREATE] contato.html ────POST────► actions/criar_pedido.php ──► banco alphadrop
[READ]   admin/index.php ──────────► views/admin_pedidos.php (lista + paginação)
                                      views/detalhe_pedido.php (registro único)
[UPDATE] views/form_editar.php ───POST──► actions/editar_pedido.php ──► banco
[DELETE] link "Excluir" ──────────► actions/deletar_pedido.php?confirmar=1
```

---

## Roteiro de Testes

### Etapa 1 — HTML5 + CSS

- [ ] `index.html` abre e exibe hero, marquee, bento grid e produtos em destaque
- [ ] Toggle de tema muda entre escuro/claro e persiste ao recarregar
- [ ] Menu mobile abre e fecha com ícone hamburguer/X
- [ ] `sobre.html` exibe cards e tabela de diferenciais
- [ ] `contato.html` exibe formulário com fieldset, legend e sidebar de contato
- [ ] Footer exibe 4 colunas em desktop e empilha em mobile

### Etapa 2 — JavaScript

- [ ] `produtos.html` → skeleton screens aparecem e cards carregam
- [ ] Filtrar por categoria → apenas produtos daquela categoria exibidos
- [ ] Slider de preço → grid atualiza em tempo real
- [ ] Ordenação → produtos reordenados corretamente
- [ ] Busca por texto → resultados filtrados com debounce
- [ ] Adicionar ao carrinho → badge atualiza e toast aparece
- [ ] `carrinho.html` → itens persistem após recarregar a página
- [ ] Remover item → toast com "Desfazer" de 5s aparece
- [ ] `produto-detalhe.html?id=1` → detalhe carrega e breadcrumb atualiza
- [ ] Scroll reveal → seções aparecem ao rolar (bento grid, categorias, CTA)
- [ ] Spotlight nos cards → gradiente radial segue o cursor
- [ ] Coração nos produtos → adiciona/remove favoritos (persiste em `localStorage`)
- [ ] `favoritos.html` → lista os produtos favoritados e mostra contagem
- [ ] Desfavoritar na página de favoritos → card some em tempo real
- [ ] Favoritos vazio → exibe estado vazio com botão "Explorar produtos"
- [ ] Adicionar ao carrinho → imagem do produto "voa" até o ícone do carrinho
- [ ] Mover o mouse sobre um card → inclinação 3D (tilt)
- [ ] Mobile ≤ 768px → barra de navegação inferior aparece
- [ ] Mobile → badge do carrinho na barra inferior sincroniza
- [ ] Hero stats → contadores animam ao entrar na viewport
- [ ] Tab no teclado → link "Pular para o conteúdo" aparece (acessibilidade)

### Etapa 3 — PHP + MySQL

- [ ] `banco.sql` importado → banco `alphadrop` criado com 5 pedidos
- [ ] `admin/index.php` → tabela de pedidos com estatísticas e paginação
- [ ] Busca e filtro por status no admin funcionam
- [ ] Editar pedido → status atualizado no banco
- [ ] Excluir pedido → confirmação + remoção da lista
- [ ] Enviar `contato.html` → novo pedido aparece no admin

---

*Projeto desenvolvido para fins acadêmicos — AlphaDrop © 2026*
