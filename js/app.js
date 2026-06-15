'use strict';

/* ============================================================
   1. CONSTANTES E ESTADO GLOBAL
   ============================================================ */
const CHAVE_TEMA     = 'alphadrop_tema';
const CHAVE_CARRINHO = 'alphadrop_carrinho';
const CHAVE_WISHLIST = 'alphadrop_wishlist';
const ARQUIVO_JSON   = 'data/produtos.json';

const estado = {
  produtos:          [],
  produtosFiltrados: [],
  carrinho:          [],
  wishlist:          [],
  filtros: {
    categorias:   [],
    precoMax:     1500,
    avaliacaoMin: 0,
    soNovidades:  false,
    busca:        ''
  },
  ordenacao:     'padrao',
  filtrosAtivos: 0,
};

/* ============================================================
   2. INICIALIZAÇÃO
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  inicializarTema();
  inicializarMenu();
  inicializarScrollTop();
  inicializarHeaderScroll();
  carregarCarrinho();
  carregarWishlist();
  inicializarBusca();
  inicializarBottomNav();
  inicializarContadores();

  const pagina = detectarPagina();
  if (pagina === 'index')    { carregarProdutosDestaque(); inicializarHeroFX(); inicializarTiltCard(); }
  if (pagina === 'produtos') inicializarPaginaProdutos();
  if (pagina === 'detalhe')  inicializarPaginaDetalhe();
  if (pagina === 'carrinho') renderizarCarrinhoCompleto();
  if (pagina === 'contato')  inicializarFormulario();
  if (pagina === 'favoritos') renderizarFavoritos();

  setTimeout(inicializarScrollReveal, 80);
});

function detectarPagina() {
  const p = window.location.pathname;
  if (p.includes('produto-detalhe')) return 'detalhe';
  if (p.includes('produtos'))        return 'produtos';
  if (p.includes('carrinho'))        return 'carrinho';
  if (p.includes('contato'))         return 'contato';
  if (p.includes('favoritos'))       return 'favoritos';
  return 'index';
}

/* ============================================================
   3. TEMA ESCURO / CLARO
   ============================================================ */
function inicializarTema() {
  const temaSalvo = localStorage.getItem(CHAVE_TEMA) || 'escuro';
  aplicarTema(temaSalvo, false);
  const btn = document.getElementById('btn-tema');
  if (btn) btn.addEventListener('click', alternarTema);
}

function alternarTema() {
  const atual = document.documentElement.getAttribute('data-tema');
  const novo  = atual === 'claro' ? 'escuro' : 'claro';
  aplicarTema(novo, true);
  localStorage.setItem(CHAVE_TEMA, novo);
}

function aplicarTema(tema, animar = true) {
  if (animar) {
    document.documentElement.style.transition = 'background-color 0.3s ease, color 0.3s ease';
    setTimeout(() => document.documentElement.style.transition = '', 350);
  }
  document.documentElement.setAttribute('data-tema', tema);

  const iconLua = document.getElementById('icon-lua');
  const iconSol = document.getElementById('icon-sol');
  const btn     = document.getElementById('btn-tema');

  if (iconLua) iconLua.style.display = tema === 'escuro' ? 'block' : 'none';
  if (iconSol) iconSol.style.display = tema === 'claro'  ? 'block' : 'none';
  if (btn) btn.title = tema === 'claro' ? 'Ativar modo escuro' : 'Ativar modo claro';
}

/* ============================================================
   4. MENU MOBILE
   ============================================================ */
function inicializarMenu() {
  const btnMenu = document.getElementById('btn-menu');
  const nav     = document.getElementById('nav-principal');
  if (!btnMenu || !nav) return;

  const paginaAtual = window.location.pathname.split('/').pop() || 'index.html';
  nav.querySelectorAll('a').forEach(link => {
    const href = link.getAttribute('href')?.split('?')[0];
    const ehAtivo = href === paginaAtual || (paginaAtual === '' && href === 'index.html');
    if (ehAtivo) {
      link.classList.add('ativo');
      link.setAttribute('aria-current', 'page');
    }
  });

  const iconMenu   = document.getElementById('icon-menu');
  const iconFechar = document.getElementById('icon-fechar');

  const fecharMenu = () => {
    nav.classList.remove('aberto');
    btnMenu.setAttribute('aria-expanded', 'false');
    if (iconMenu)   iconMenu.style.display   = 'block';
    if (iconFechar) iconFechar.style.display = 'none';
  };

  btnMenu.addEventListener('click', () => {
    const aberto = nav.classList.toggle('aberto');
    btnMenu.setAttribute('aria-expanded', aberto);
    if (iconMenu)   iconMenu.style.display   = aberto ? 'none'  : 'block';
    if (iconFechar) iconFechar.style.display = aberto ? 'block' : 'none';
  });

  document.addEventListener('click', (e) => {
    if (!nav.contains(e.target) && !btnMenu.contains(e.target)) fecharMenu();
  });

  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', fecharMenu));
}

/* ============================================================
   5. HEADER SCROLL
   ============================================================ */
function inicializarHeaderScroll() {
  const header = document.getElementById('header');
  if (!header) return;
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 20);
  }, { passive: true });
}

/* ============================================================
   6. SCROLL TO TOP
   ============================================================ */
function inicializarScrollTop() {
  const btn = document.getElementById('btn-scroll-top');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visivel', window.scrollY > 400);
  }, { passive: true });

  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* ============================================================
   7. SPOTLIGHT EFFECT
   ============================================================ */
function inicializarSpotlight(container = document) {
  const reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  container.querySelectorAll('.produto-card, .bento-card').forEach(card => {
    if (card._spotlightBound) return;
    card._spotlightBound = true;
    const ehProduto = card.classList.contains('produto-card');

    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
      card.style.setProperty('--my', (e.clientY - rect.top)  + 'px');

      if (ehProduto && !reduz) {
        const rx = ((e.clientY - (rect.top  + rect.height / 2)) / rect.height) * -6;
        const ry = ((e.clientX - (rect.left + rect.width  / 2)) / rect.width)  *  6;
        card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-6px)`;
      }
    });

    if (ehProduto && !reduz) {
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    }
  });
}

/* ============================================================
   8. SCROLL REVEAL
   ============================================================ */
function inicializarScrollReveal() {
  if (!('IntersectionObserver' in window)) {
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('reveal-visivel'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal-visivel');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -32px 0px' }
  );

  const seletoresEstaticos = ['.secao-titulo', '.secao-subtitulo', '.sobre-card', '[data-reveal]'];
  seletoresEstaticos.forEach(sel => {
    document.querySelectorAll(sel).forEach((el, i) => {
      el.classList.add('reveal', `reveal-delay-${Math.min(i + 1, 6)}`);
      observer.observe(el);
    });
  });

  document.querySelectorAll('.categoria-card').forEach((el, i) => {
    el.classList.add('reveal', 'reveal-scale', `reveal-delay-${Math.min(i + 1, 6)}`);
    observer.observe(el);
  });

  document.querySelectorAll('.bento-card, .cta-secao').forEach(el => {
    observer.observe(el);
  });

  observarCardsExistentes(observer);
  window._scrollRevealObserver = observer;
}

function observarCardsExistentes(observer) {
  document.querySelectorAll('.produto-card:not(.reveal)').forEach((el, i) => {
    el.classList.add('reveal');
    if (i < 6) el.classList.add(`reveal-delay-${i + 1}`);
    observer.observe(el);
  });
}

function reAplicarScrollReveal() {
  if (!window._scrollRevealObserver) return;
  setTimeout(() => {
    observarCardsExistentes(window._scrollRevealObserver);
    inicializarSpotlight();
  }, 50);
}

/* ============================================================
   7B. ANIMAÇÃO "VOAR PARA O CARRINHO"
   ============================================================ */
function voarParaCarrinho(imgEl) {
  if (!imgEl) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const alvo = document.querySelector('.btn-carrinho') ||
               document.querySelector('.bottom-nav-item[aria-label="Carrinho"]');
  if (!alvo) return;

  const ir = imgEl.getBoundingClientRect();
  const ar = alvo.getBoundingClientRect();

  const fly = imgEl.cloneNode(true);
  Object.assign(fly.style, {
    position: 'fixed',
    left: ir.left + 'px',
    top: ir.top + 'px',
    width: ir.width + 'px',
    height: ir.height + 'px',
    objectFit: 'cover',
    borderRadius: '12px',
    zIndex: '2000',
    pointerEvents: 'none',
    boxShadow: '0 8px 32px rgba(124,58,237,0.4)'
  });
  document.body.appendChild(fly);

  const dx = (ar.left + ar.width / 2) - (ir.left + ir.width / 2);
  const dy = (ar.top + ar.height / 2) - (ir.top + ir.height / 2);

  const anim = fly.animate([
    { transform: 'translate(0,0) scale(1)', opacity: 1 },
    { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 70}px) scale(0.6)`, opacity: 0.9, offset: 0.5 },
    { transform: `translate(${dx}px, ${dy}px) scale(0.12)`, opacity: 0.15 }
  ], { duration: 750, easing: 'cubic-bezier(0.5, -0.2, 0.4, 1)' });

  anim.onfinish = () => fly.remove();
}

/* ============================================================
   8B. HERO FX — STARFIELD + NET (canvas)
   ============================================================ */
function inicializarHeroFX() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const cvStars = document.querySelector('.hero-fx-stars');
  const cvNet   = document.querySelector('.hero-fx-net');
  if (!cvStars || !cvNet) return;

  const hero   = cvStars.closest('.hero');
  const xStars = cvStars.getContext('2d');
  const xNet   = cvNet.getContext('2d');

  let W = 0, H = 0;
  let estrelas = [];
  let pontos   = [];
  const COR_A = '#a78bfa';   // violet-light
  const COR_C = '#67e8f9';   // cyan-light
  const COR_LINHA = '#7c3aed';
  const DIST = 130;

  // Interação com o mouse
  const mouse = { x: null, y: null, ativo: false };
  const DIST_MOUSE = 180;

  let rodando = true;   // pausa quando o hero sai da tela (economiza bateria)

  function dimensionar() {
    W = hero.offsetWidth;
    H = hero.offsetHeight;
    [cvStars, cvNet].forEach(cv => { cv.width = W; cv.height = H; });

    // densidade proporcional à área, com teto para não pesar
    const nEstrelas = Math.min(160, Math.round(W * H / 9000));
    const nPontos   = Math.min(70,  Math.round(W * H / 22000));

    estrelas = [];
    for (let i = 0; i < nEstrelas; i++) {
      estrelas.push({
        x: (Math.random() - 0.5) * W,
        y: (Math.random() - 0.5) * H,
        z: Math.random() * W
      });
    }
    pontos = [];
    for (let i = 0; i < nPontos; i++) {
      pontos.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        r: Math.random() * 1.4 + 1,
        c: Math.random() > 0.5 ? COR_A : COR_C
      });
    }
  }

  function desenhar() {
    // Camada 1 — starfield (profundidade)
    xStars.clearRect(0, 0, W, H);
    const cx = W / 2, cy = H / 2;
    for (const s of estrelas) {
      s.z -= 1.6;
      if (s.z < 1) {
        s.z = W;
        s.x = (Math.random() - 0.5) * W;
        s.y = (Math.random() - 0.5) * H;
      }
      const k  = 128 / s.z;
      const px = cx + s.x * k;
      const py = cy + s.y * k;
      if (px < 0 || px > W || py < 0 || py > H) continue;
      const sz = (1 - s.z / W) * 1.8;
      xStars.beginPath();
      xStars.arc(px, py, Math.max(0.3, sz), 0, Math.PI * 2);
      xStars.fillStyle   = sz > 1 ? COR_C : COR_A;
      xStars.globalAlpha = Math.min(0.85, (1 - s.z / W) * 1.1);
      xStars.fill();
    }
    xStars.globalAlpha = 1;

    // Camada 2 — net (rede conectada)
    xNet.clearRect(0, 0, W, H);
    for (const p of pontos) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
      xNet.beginPath();
      xNet.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      xNet.fillStyle   = p.c;
      xNet.globalAlpha = 0.8;
      xNet.fill();
    }
    for (let i = 0; i < pontos.length; i++) {
      for (let j = i + 1; j < pontos.length; j++) {
        const dx = pontos[i].x - pontos[j].x;
        const dy = pontos[i].y - pontos[j].y;
        const d  = Math.sqrt(dx * dx + dy * dy);
        if (d < DIST) {
          xNet.beginPath();
          xNet.moveTo(pontos[i].x, pontos[i].y);
          xNet.lineTo(pontos[j].x, pontos[j].y);
          xNet.strokeStyle   = COR_LINHA;
          xNet.globalAlpha   = (1 - d / DIST) * 0.32;
          xNet.lineWidth     = 0.8;
          xNet.stroke();
        }
      }
    }

    // Conexões e atração em direção ao cursor
    if (mouse.ativo && mouse.x !== null) {
      for (const p of pontos) {
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const d  = Math.sqrt(dx * dx + dy * dy);
        if (d < DIST_MOUSE) {
          const forca = (1 - d / DIST_MOUSE);
          xNet.beginPath();
          xNet.moveTo(p.x, p.y);
          xNet.lineTo(mouse.x, mouse.y);
          xNet.strokeStyle = COR_C;
          xNet.globalAlpha = forca * 0.55;
          xNet.lineWidth   = 1;
          xNet.stroke();
          // leve atração rumo ao cursor
          p.x -= dx / d * forca * 0.6;
          p.y -= dy / d * forca * 0.6;
        }
      }
    }
    xNet.globalAlpha = 1;

    if (rodando) requestAnimationFrame(desenhar);
  }

  dimensionar();

  // Pausa a animação quando o hero não está visível
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      const visivel = entries[0].isIntersecting;
      if (visivel && !rodando) {
        rodando = true;
        requestAnimationFrame(desenhar);
      } else if (!visivel) {
        rodando = false;
      }
    }, { threshold: 0 });
    io.observe(hero);
  }
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(dimensionar, 200);
  }, { passive: true });

  hero.addEventListener('mousemove', (e) => {
    const rect = hero.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
    mouse.ativo = true;
  }, { passive: true });
  hero.addEventListener('mouseleave', () => { mouse.ativo = false; });

  requestAnimationFrame(desenhar);
}

/* ============================================================
   8C. TILT 3D NO CARD DO HERO
   ============================================================ */
function inicializarTiltCard() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const visual = document.querySelector('.hero-visual');
  const card   = document.querySelector('.hero-product-card');
  if (!visual || !card) return;

  card.style.transition = 'transform 0.2s var(--ease-out)';
  card.style.transformStyle = 'preserve-3d';

  visual.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const cx   = rect.left + rect.width / 2;
    const cy   = rect.top + rect.height / 2;
    const rx   = ((e.clientY - cy) / rect.height) * -10;
    const ry   = ((e.clientX - cx) / rect.width)  * 10;
    card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    card.style.animationPlayState = 'paused';
  }, { passive: true });

  visual.addEventListener('mouseleave', () => {
    card.style.transform = 'perspective(900px) rotateX(0) rotateY(0)';
    card.style.animationPlayState = '';
  });
}

/* ============================================================
   9. CARREGAR PRODUTOS (JSON + SKELETON)
   ============================================================ */
async function carregarProdutos() {
  if (estado.produtos.length > 0) return estado.produtos;
  try {
    const resp = await fetch(ARQUIVO_JSON);
    if (!resp.ok) throw new Error('JSON não encontrado');
    estado.produtos = await resp.json();
  } catch {
    estado.produtos = getProdutosFallback();
  }
  return estado.produtos;
}

function mostrarSkeleton(containerId, qtd = 6) {
  const grid = document.getElementById(containerId);
  if (!grid) return;

  const skeletonCard = () => `
    <div class="skeleton-card" aria-hidden="true">
      <div class="skeleton-pulse skeleton-img"></div>
      <div class="skeleton-body">
        <div class="skeleton-pulse skeleton-badge"></div>
        <div class="skeleton-pulse skeleton-title"></div>
        <div class="skeleton-pulse skeleton-title-2"></div>
        <div class="skeleton-pulse skeleton-stars"></div>
        <div class="skeleton-pulse skeleton-price"></div>
      </div>
      <div class="skeleton-pulse skeleton-btn"></div>
    </div>`;

  grid.innerHTML = Array(qtd).fill(0).map(skeletonCard).join('');
}

function getProdutosFallback() {
  return [
    { id:1,  nome:'Headphone Bluetooth JBL Tune 510BT',       preco:199.90,  preco_antigo:249.90,  categoria:'Audio',        descricao:'Headphone sem fio com até 40h de bateria. Design dobrável, USB-C e drivers de 40mm.',    imagem:'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=600&h=600&fit=crop&auto=format&q=85', cor_fundo:'#0d1117', estoque:15, avaliacao:4.5, num_avaliacoes:128, destaque:true,  novo:false },
    { id:2,  nome:'Fone Sony WH-1000XM5 Cancelamento de Ruído',preco:1399.90, preco_antigo:null,    categoria:'Audio',        descricao:'Melhor cancelamento de ruído do mercado. 30h de bateria, áudio Hi-Res.',                 imagem:'https://images.unsplash.com/photo-1641048930621-ab5d225ae5b0?w=600&h=600&fit=crop&auto=format&q=85', cor_fundo:'#0d1117', estoque:8,  avaliacao:4.9, num_avaliacoes:85,  destaque:true,  novo:false },
    { id:3,  nome:'Teclado Mecânico Redragon K552 KUMARA',     preco:289.90,  preco_antigo:349.90,  categoria:'Periféricos',  descricao:'Teclado mecânico compacto TKL com switches Outemu Red e LED vermelho.',                  imagem:'https://images.unsplash.com/photo-1626958390943-a70309376444?w=600&h=600&fit=crop&auto=format&q=85', cor_fundo:'#0d1117', estoque:22, avaliacao:4.4, num_avaliacoes:214, destaque:true,  novo:false },
    { id:4,  nome:'Mouse Gamer Logitech G203 LIGHTSYNC',       preco:179.90,  preco_antigo:null,    categoria:'Periféricos',  descricao:'Mouse gamer até 8000 DPI, 6 botões, RGB com 16,8M de cores.',                           imagem:'https://images.unsplash.com/photo-1563297007-0686b7003af7?w=600&h=600&fit=crop&auto=format&q=85', cor_fundo:'#0d1117', estoque:35, avaliacao:4.6, num_avaliacoes:309, destaque:false, novo:false },
    { id:5,  nome:'Mousepad Gamer Speed XL 90×40cm',           preco:79.90,   preco_antigo:99.90,   categoria:'Periféricos',  descricao:'Mousepad grande formato com base antiderrapante e bordas costuradas.',                    imagem:'https://images.unsplash.com/photo-1636036758527-266adfee3fcf?w=600&h=600&fit=crop&auto=format&q=85', cor_fundo:'#0d1117', estoque:50, avaliacao:4.2, num_avaliacoes:97,  destaque:false, novo:true  },
    { id:6,  nome:'SSD Kingston NV2 480GB M.2 NVMe',           preco:299.90,  preco_antigo:379.90,  categoria:'Armazenamento',descricao:'SSD NVMe até 3500 MB/s. PCIe 4.0, baixo consumo. Garantia 3 anos.',                     imagem:'https://images.unsplash.com/photo-1669480380758-4b163a33f6f9?w=600&h=600&fit=crop&auto=format&q=85', cor_fundo:'#0d1117', estoque:18, avaliacao:4.7, num_avaliacoes:163, destaque:true,  novo:false },
    { id:7,  nome:'Pendrive Samsung 64GB USB 3.0',             preco:54.90,   preco_antigo:null,    categoria:'Armazenamento',descricao:'Pendrive compacto, 130 MB/s de leitura. Design metálico resistente.',                    imagem:'https://images.unsplash.com/photo-1587145820098-23e484e69816?w=600&h=600&fit=crop&auto=format&q=85', cor_fundo:'#0d1117', estoque:60, avaliacao:4.3, num_avaliacoes:247, destaque:false, novo:false },
    { id:8,  nome:'Hub USB-C 7 em 1 Multiportas',              preco:149.90,  preco_antigo:189.90,  categoria:'Acessórios',   descricao:'3× USB-A, HDMI 4K, SD/TF, PD 100W. Compatível com MacBook e iPad.',                     imagem:'https://images.unsplash.com/photo-1760376789487-994070337c76?w=600&h=600&fit=crop&auto=format&q=85', cor_fundo:'#0d1117', estoque:27, avaliacao:4.5, num_avaliacoes:74,  destaque:false, novo:true  },
    { id:9,  nome:'Cabo USB-C 2m Trançado Reforçado',          preco:39.90,   preco_antigo:null,    categoria:'Acessórios',   descricao:'Carga rápida 60W, 480 Mbps, nylon trançado. Universal USB-C.',                          imagem:'https://images.unsplash.com/photo-1595756630452-736bc8ef3693?w=600&h=600&fit=crop&auto=format&q=85', cor_fundo:'#0d1117', estoque:80, avaliacao:4.1, num_avaliacoes:188, destaque:false, novo:false },
    { id:10, nome:'Carregador Sem Fio Wireless 15W',           preco:119.90,  preco_antigo:149.90,  categoria:'Acessórios',   descricao:'Qi 15W para iPhone, Samsung e outros. Proteção contra sobrecarga.',                      imagem:'https://images.unsplash.com/photo-1575543419095-0b090628213f?w=600&h=600&fit=crop&auto=format&q=85', cor_fundo:'#0d1117', estoque:33, avaliacao:4.3, num_avaliacoes:92,  destaque:false, novo:true  },
    { id:11, nome:'Monitor LG 24" Full HD 75Hz IPS',           preco:1249.90, preco_antigo:1499.90, categoria:'Monitores',    descricao:'IPS 24" 1080p 75Hz, 5ms. Bordas finas, HDMI+VGA, VESA 100×100.',                         imagem:'https://images.unsplash.com/photo-1592306219952-2f08be424a67?w=600&h=600&fit=crop&auto=format&q=85', cor_fundo:'#0d1117', estoque:12, avaliacao:4.6, num_avaliacoes:201, destaque:true,  novo:false },
    { id:12, nome:'Webcam Logitech C920 Full HD 1080p',        preco:449.90,  preco_antigo:null,    categoria:'Monitores',    descricao:'1080p/30fps, autofoco, microfone estéreo. Zoom, Meet e Teams.',                          imagem:'https://images.unsplash.com/photo-1760348213920-d2a90ed705fd?w=600&h=600&fit=crop&auto=format&q=85', cor_fundo:'#0d1117', estoque:19, avaliacao:4.7, num_avaliacoes:156, destaque:false, novo:false },
  ];
}

/* ============================================================
   10. RENDERIZAÇÃO DE CARDS
   ============================================================ */
function criarCardProduto(produto) {
  const temDesconto = produto.preco_antigo && produto.preco_antigo > produto.preco;
  const desconto    = temDesconto ? Math.round((1 - produto.preco / produto.preco_antigo) * 100) : 0;
  const parcelas    = Math.floor(produto.preco / 12 * 100) / 100;
  const estrelas    = gerarEstrelas(produto.avaliacao);
  const imgSrc      = produto.imagem || '';
  const favorito    = estaNoWishlist(produto.id);

  const badgeHtml = temDesconto
    ? `<span class="badge-desconto" aria-label="Desconto ${desconto}%">-${desconto}%</span>`
    : produto.novo
      ? `<span class="badge-novo" aria-label="Produto novo">Novo</span>`
      : '';

  return `
    <article class="produto-card" role="listitem" aria-label="${produto.nome}">
      <div class="produto-imagem">
        <a href="produto-detalhe.html?id=${produto.id}" aria-label="Ver detalhes de ${produto.nome}" tabindex="-1">
          <img src="${imgSrc}" alt="${produto.nome}" loading="lazy" width="300" height="300" />
        </a>
        ${badgeHtml}
        <button class="btn-wishlist${favorito ? ' ativo' : ''}"
                onclick="toggleWishlist(${produto.id})"
                data-wish-id="${produto.id}"
                aria-label="${favorito ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
          </svg>
        </button>
      </div>
      <div class="produto-info">
        <span class="produto-categoria">${produto.categoria}</span>
        <h3 class="produto-nome">
          <a href="produto-detalhe.html?id=${produto.id}">${produto.nome}</a>
        </h3>
        <div class="produto-avaliacao" aria-label="Avaliação: ${produto.avaliacao} de 5">
          <span class="estrelas" aria-hidden="true">${estrelas}</span>
          <span>${produto.avaliacao}</span>
          <span>(${produto.num_avaliacoes})</span>
        </div>
        <div class="produto-precos">
          ${temDesconto ? `<div class="preco-antigo">De R$ ${formatarPreco(produto.preco_antigo)}</div>` : ''}
          <div class="preco-atual"><span class="cifrao">R$</span>${formatarPreco(produto.preco)}</div>
          <div class="preco-parcela">ou 12× de R$ ${formatarPreco(parcelas)}</div>
        </div>
      </div>
      <div class="produto-acoes">
        <button class="btn-add-carrinho" onclick="adicionarAoCarrinho(${produto.id})"
                aria-label="Adicionar ${produto.nome} ao carrinho" data-id="${produto.id}">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
          Adicionar
        </button>
      </div>
    </article>`;
}

/* ============================================================
   11. HOMEPAGE — DESTAQUE
   ============================================================ */
async function carregarProdutosDestaque() {
  const grid = document.getElementById('grid-destaque');
  if (!grid) return;

  mostrarSkeleton('grid-destaque', 6);

  const todos    = await carregarProdutos();
  const destaque = todos.filter(p => p.destaque);

  await new Promise(r => setTimeout(r, 300));

  grid.innerHTML = destaque.map(p => criarCardProduto(p)).join('');
  atualizarContadoresCategorias(todos);
  reAplicarScrollReveal();
}

function atualizarContadoresCategorias(produtos) {
  const mapa = {
    'count-audio':         'Audio',
    'count-perifericos':   'Periféricos',
    'count-armazenamento': 'Armazenamento',
    'count-acessorios':    'Acessórios',
    'count-monitores':     'Monitores',
  };
  Object.entries(mapa).forEach(([id, cat]) => {
    const el = document.getElementById(id);
    if (!el) return;
    const total = produtos.filter(p => p.categoria === cat).length;
    el.textContent = `${total} produto${total !== 1 ? 's' : ''}`;
  });
}

/* ============================================================
   12. PÁGINA DE PRODUTOS
   ============================================================ */
async function inicializarPaginaProdutos() {
  mostrarSkeleton('grid-produtos', 8);
  await carregarProdutos();

  const params   = new URLSearchParams(window.location.search);
  const catUrl   = params.get('categoria');
  const buscaUrl = params.get('busca');

  if (catUrl) {
    estado.filtros.categorias = [catUrl];
    document.querySelectorAll('input[name="categoria"]').forEach(cb => {
      if (cb.value === catUrl) cb.checked = true;
    });
  }
  if (buscaUrl) {
    estado.filtros.busca = buscaUrl;
    const inputBusca = document.getElementById('input-busca');
    if (inputBusca) inputBusca.value = buscaUrl;
  }

  inicializarFiltrosMobile();
  aplicarFiltrosEOrdenar();
  inicializarEventosFiltros();
}

function inicializarFiltrosMobile() {
  const toggle = document.querySelector('.filtros-toggle');
  const corpo  = document.querySelector('.filtros-corpo');
  if (!toggle || !corpo) return;

  toggle.addEventListener('click', () => {
    const aberto = corpo.classList.toggle('aberto');
    toggle.setAttribute('aria-expanded', aberto);
    const seta = toggle.querySelector('.toggle-seta');
    if (seta) seta.textContent = aberto ? '▲' : '▼';
  });
}

function inicializarEventosFiltros() {
  document.querySelectorAll('input[name="categoria"]').forEach(cb => {
    cb.addEventListener('change', () => {
      estado.filtros.categorias = Array.from(
        document.querySelectorAll('input[name="categoria"]:checked')
      ).map(el => el.value);
      aplicarFiltrosEOrdenar();
    });
  });

  const sliderPreco = document.getElementById('filtro-preco');
  const labelPreco  = document.getElementById('preco-valor');
  if (sliderPreco && labelPreco) {
    sliderPreco.addEventListener('input', () => {
      estado.filtros.precoMax = Number(sliderPreco.value);
      labelPreco.textContent  = `R$ ${Number(sliderPreco.value).toLocaleString('pt-BR')}`;
      aplicarFiltrosEOrdenar();
    });
  }

  document.querySelectorAll('input[name="avaliacao"]').forEach(r => {
    r.addEventListener('change', () => {
      estado.filtros.avaliacaoMin = Number(r.value);
      aplicarFiltrosEOrdenar();
    });
  });

  const checkNovo = document.getElementById('filtro-novo');
  if (checkNovo) {
    checkNovo.addEventListener('change', () => {
      estado.filtros.soNovidades = checkNovo.checked;
      aplicarFiltrosEOrdenar();
    });
  }

  const selectOrdenar = document.getElementById('ordenar');
  if (selectOrdenar) {
    selectOrdenar.addEventListener('change', () => {
      estado.ordenacao = selectOrdenar.value;
      aplicarFiltrosEOrdenar();
    });
  }

  const btnLimpar = document.getElementById('btn-limpar');
  if (btnLimpar) btnLimpar.addEventListener('click', limparFiltros);
}

function aplicarFiltrosEOrdenar() {
  const grid = document.getElementById('grid-produtos');
  if (grid) grid.classList.add('filtrando');

  setTimeout(() => {
    let resultado = [...estado.produtos];

    if (estado.filtros.busca) {
      const t = estado.filtros.busca.toLowerCase();
      resultado = resultado.filter(p =>
        p.nome.toLowerCase().includes(t) ||
        p.categoria.toLowerCase().includes(t) ||
        p.descricao.toLowerCase().includes(t)
      );
    }
    if (estado.filtros.categorias.length > 0)
      resultado = resultado.filter(p => estado.filtros.categorias.includes(p.categoria));
    resultado = resultado.filter(p => p.preco <= estado.filtros.precoMax);
    if (estado.filtros.avaliacaoMin > 0)
      resultado = resultado.filter(p => p.avaliacao >= estado.filtros.avaliacaoMin);
    if (estado.filtros.soNovidades)
      resultado = resultado.filter(p => p.novo);

    resultado = ordenarProdutos(resultado, estado.ordenacao);
    estado.produtosFiltrados = resultado;

    renderizarGridProdutos(resultado);
    atualizarContagemProdutos(resultado.length);
    atualizarBadgeFiltrosAtivos();

    if (grid) grid.classList.remove('filtrando');
  }, 80);
}

function ordenarProdutos(produtos, criterio) {
  const arr = [...produtos];
  switch (criterio) {
    case 'preco-asc':  return arr.sort((a,b) => a.preco - b.preco);
    case 'preco-desc': return arr.sort((a,b) => b.preco - a.preco);
    case 'avaliacao':  return arr.sort((a,b) => b.avaliacao - a.avaliacao);
    case 'nome':       return arr.sort((a,b) => a.nome.localeCompare(b.nome, 'pt-BR'));
    default:           return arr;
  }
}

function renderizarGridProdutos(produtos) {
  const grid = document.getElementById('grid-produtos');
  if (!grid) return;

  if (produtos.length === 0) {
    grid.innerHTML = `
      <div class="sem-resultados">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="color:var(--text-3);margin-bottom:var(--s-4);"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <h3>Nenhum produto encontrado</h3>
        <p>Tente remover alguns filtros ou usar termos diferentes.</p>
        <button class="btn btn-outline" onclick="limparFiltros()" style="margin-top:var(--s-4);">
          Limpar filtros
        </button>
      </div>`;
    return;
  }

  grid.innerHTML = produtos.map(p => criarCardProduto(p)).join('');
  reAplicarScrollReveal();
}

function atualizarContagemProdutos(total) {
  const el = document.getElementById('produtos-contagem');
  if (el) el.textContent = `${total} produto${total !== 1 ? 's' : ''} encontrado${total !== 1 ? 's' : ''}`;
}

function atualizarBadgeFiltrosAtivos() {
  const f = estado.filtros;
  const ativos = f.categorias.length +
                 (f.precoMax < 1500 ? 1 : 0) +
                 (f.avaliacaoMin > 0 ? 1 : 0) +
                 (f.soNovidades ? 1 : 0) +
                 (f.busca ? 1 : 0);
  estado.filtrosAtivos = ativos;

  const heading = document.querySelector('.filtros-sidebar h2');
  if (heading) {
    const badgeExistente = heading.querySelector('.filtros-badge');
    if (ativos > 0) {
      if (badgeExistente) badgeExistente.textContent = ativos;
      else {
        const badge = document.createElement('span');
        badge.className = 'filtros-badge';
        badge.textContent = ativos;
        heading.appendChild(badge);
      }
    } else {
      if (badgeExistente) badgeExistente.remove();
    }
  }

  const badgeMobile = document.getElementById('badge-filtros-mobile');
  if (badgeMobile) {
    badgeMobile.textContent = ativos;
    badgeMobile.style.display = ativos > 0 ? 'inline-flex' : 'none';
  }
}

function limparFiltros() {
  estado.filtros    = { categorias:[], precoMax:1500, avaliacaoMin:0, soNovidades:false, busca:'' };
  estado.ordenacao  = 'padrao';
  document.querySelectorAll('input[name="categoria"]').forEach(cb => cb.checked = false);
  document.querySelectorAll('input[name="avaliacao"]').forEach(r => r.checked = r.value === '0');
  const slider = document.getElementById('filtro-preco');
  const label  = document.getElementById('preco-valor');
  if (slider) slider.value = 1500;
  if (label)  label.textContent = 'R$ 1.500';
  const checkNovo = document.getElementById('filtro-novo');
  if (checkNovo) checkNovo.checked = false;
  const select = document.getElementById('ordenar');
  if (select) select.value = 'padrao';
  const inputBusca = document.getElementById('input-busca');
  if (inputBusca) inputBusca.value = '';
  aplicarFiltrosEOrdenar();
  mostrarToast('Filtros removidos', 'info');
}

/* ============================================================
   13. PÁGINA DE DETALHE
   ============================================================ */
async function inicializarPaginaDetalhe() {
  const params    = new URLSearchParams(window.location.search);
  const id        = Number(params.get('id'));
  const container = document.getElementById('detalhe-container');
  if (!container) return;

  container.innerHTML = `
    <div class="detalhe-layout" aria-busy="true">
      <div class="skeleton-card skeleton-pulse" style="height:380px;border-radius:var(--r-xl);"></div>
      <div style="display:flex;flex-direction:column;gap:var(--s-4);">
        <div class="skeleton-pulse" style="height:14px;width:80px;border-radius:4px;"></div>
        <div class="skeleton-pulse" style="height:28px;width:90%;border-radius:4px;"></div>
        <div class="skeleton-pulse" style="height:28px;width:70%;border-radius:4px;"></div>
        <div class="skeleton-pulse" style="height:90px;border-radius:var(--r-lg);"></div>
        <div class="skeleton-pulse" style="height:16px;width:60%;border-radius:4px;"></div>
        <div class="skeleton-pulse" style="height:48px;border-radius:var(--r-md);"></div>
      </div>
    </div>`;

  const todos   = await carregarProdutos();
  const produto = todos.find(p => p.id === id);

  if (!produto) {
    container.innerHTML = `
      <div class="sem-resultados" style="padding:var(--s-16) 0;">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="color:var(--text-3);margin-bottom:var(--s-5);"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <h2>Produto não encontrado</h2>
        <p>Este produto pode ter sido removido ou o link está incorreto.</p>
        <a href="produtos.html" class="btn-primary" style="margin-top:var(--s-6);">Ver todos os produtos</a>
      </div>`;
    return;
  }

  document.title = `${produto.nome} — AlphaDrop`;
  const breadcrumbNome = document.getElementById('breadcrumb-nome');
  if (breadcrumbNome) breadcrumbNome.textContent = produto.nome;

  const temDesconto = produto.preco_antigo && produto.preco_antigo > produto.preco;
  const desconto    = temDesconto ? Math.round((1 - produto.preco / produto.preco_antigo) * 100) : 0;
  const parcelas    = Math.floor(produto.preco / 12 * 100) / 100;
  const estrelas    = gerarEstrelas(produto.avaliacao);
  const imgSrc      = produto.imagem || '';

  container.innerHTML = `
    <div class="detalhe-layout">
      <div class="detalhe-imagem-wrapper" role="img" aria-label="Imagem de ${produto.nome}">
        <img src="${imgSrc}" alt="${produto.nome}" loading="lazy" />
      </div>
      <div class="detalhe-info">
        <span class="produto-categoria" style="width:fit-content;">${produto.categoria}</span>
        <h1>${produto.nome}</h1>
        <div class="produto-avaliacao"
             aria-label="Avaliação ${produto.avaliacao} de 5 (${produto.num_avaliacoes} avaliações)">
          <span class="estrelas" aria-hidden="true">${estrelas}</span>
          <span>${produto.avaliacao}</span>
          <span style="color:var(--text-3);">(${produto.num_avaliacoes} avaliações)</span>
        </div>
        <div class="detalhe-preco-bloco">
          ${temDesconto ? `<div class="preco-antigo">De R$ ${formatarPreco(produto.preco_antigo)} <span class="badge-desconto" style="font-size:var(--text-xs);">-${desconto}%</span></div>` : ''}
          <div class="preco-atual"><span class="cifrao">R$</span>${formatarPreco(produto.preco)}</div>
          <div class="preco-parcela">ou 12× de R$ ${formatarPreco(parcelas)} sem juros</div>
          <div style="font-size:var(--text-xs);color:var(--color-success);margin-top:var(--s-2);font-weight:var(--w-semibold);">
            Pix: R$ ${formatarPreco(produto.preco * 0.95)} (5% de desconto)
          </div>
        </div>
        <p class="detalhe-descricao">${produto.descricao}</p>
        <div class="detalhe-estoque" aria-live="polite">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
          Em estoque — ${produto.estoque} unidades
        </div>
        <div>
          <p style="font-size:var(--text-sm);font-weight:var(--w-semibold);margin-bottom:var(--s-3);">Quantidade:</p>
          <div class="detalhe-qtd">
            <button class="btn-qtd" id="btn-qtd-menos" onclick="alterarQtdDetalhe(-1)"
                    aria-label="Diminuir quantidade">−</button>
            <input type="number" id="qtd-detalhe" class="qtd-input"
                   value="1" min="1" max="${produto.estoque}" aria-label="Quantidade"
                   onchange="validarQtdDetalhe(${produto.estoque})" />
            <button class="btn-qtd" id="btn-qtd-mais" onclick="alterarQtdDetalhe(1)"
                    aria-label="Aumentar quantidade">+</button>
          </div>
          <span class="qtd-aviso" id="qtd-aviso">Quantidade máxima atingida</span>
        </div>
        <div style="display:flex;flex-direction:column;gap:var(--s-3);">
          <button class="btn-primary" style="width:100%;justify-content:center;"
                  onclick="adicionarAoCarrinhoDetalhe(${produto.id})">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
            Adicionar ao Carrinho
          </button>
          <a href="contato.html" class="btn-ghost" style="text-align:center;justify-content:center;">
            Solicitar por Pedido
          </a>
        </div>
      </div>
    </div>`;

  const relacionados = todos.filter(p => p.categoria === produto.categoria && p.id !== produto.id).slice(0, 4);
  const gridRel = document.getElementById('grid-relacionados');
  if (gridRel && relacionados.length > 0) {
    gridRel.innerHTML = relacionados.map(p => criarCardProduto(p)).join('');
    reAplicarScrollReveal();
  } else if (gridRel) {
    gridRel.closest('section').style.display = 'none';
  }
}

function alterarQtdDetalhe(delta) {
  const input    = document.getElementById('qtd-detalhe');
  const aviso    = document.getElementById('qtd-aviso');
  const btnMais  = document.getElementById('btn-qtd-mais');
  const btnMenos = document.getElementById('btn-qtd-menos');
  if (!input) return;

  const max      = Number(input.max);
  const novaQtd  = Math.max(1, Math.min(max, Number(input.value) + delta));
  input.value    = novaQtd;

  const noLimite = novaQtd >= max;
  if (aviso)    aviso.classList.toggle('visivel',  noLimite);
  if (btnMais)  btnMais.disabled  = noLimite;
  if (btnMenos) btnMenos.disabled = novaQtd <= 1;
}

function validarQtdDetalhe(max) {
  const input = document.getElementById('qtd-detalhe');
  if (!input) return;
  let val = Number(input.value);
  if (isNaN(val) || val < 1) val = 1;
  if (val > max) val = max;
  input.value = val;
  alterarQtdDetalhe(0);
}

function adicionarAoCarrinhoDetalhe(id) {
  const input = document.getElementById('qtd-detalhe');
  const img   = document.querySelector('.detalhe-imagem-wrapper img');
  if (img) voarParaCarrinho(img);
  adicionarAoCarrinho(id, input ? Number(input.value) : 1);
}

/* ============================================================
   14. CARRINHO (localStorage)
   ============================================================ */
function carregarCarrinho() {
  const salvo = localStorage.getItem(CHAVE_CARRINHO);
  estado.carrinho = salvo ? JSON.parse(salvo) : [];
  atualizarBadgeCarrinho();
}

function salvarCarrinho() {
  localStorage.setItem(CHAVE_CARRINHO, JSON.stringify(estado.carrinho));
  atualizarBadgeCarrinho();
}

async function adicionarAoCarrinho(id, qtd = 1) {
  const todos   = await carregarProdutos();
  const produto = todos.find(p => p.id === id);
  if (!produto) return;

  const itemExistente = estado.carrinho.find(item => item.id === id);
  if (itemExistente) {
    itemExistente.qtd = Math.min(itemExistente.qtd + qtd, produto.estoque);
  } else {
    estado.carrinho.push({
      id:        produto.id,
      nome:      produto.nome,
      preco:     produto.preco,
      imagem:    produto.imagem || '',
      categoria: produto.categoria,
      estoque:   produto.estoque,
      qtd:       Math.min(qtd, produto.estoque)
    });
  }

  salvarCarrinho();
  mostrarToast(`"${produto.nome.substring(0,28)}${produto.nome.length > 28 ? '…' : ''}" adicionado!`, 'sucesso');

  const btn = document.querySelector(`[data-id="${id}"]`);
  if (btn) {
    const cardImg = btn.closest('.produto-card')?.querySelector('.produto-imagem img');
    if (cardImg) voarParaCarrinho(cardImg);

    const textoOriginal = btn.innerHTML;
    btn.classList.add('adicionado');
    btn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg> Adicionado`;
    btn.disabled = true;
    setTimeout(() => {
      btn.classList.remove('adicionado');
      btn.innerHTML = textoOriginal;
      btn.disabled  = false;
    }, 1800);
  }

  document.querySelectorAll('#badge-carrinho').forEach(b => {
    b.classList.remove('pulsar');
    void b.offsetWidth;
    b.classList.add('pulsar');
    setTimeout(() => b.classList.remove('pulsar'), 450);
  });
}

function atualizarBadgeCarrinho() {
  const total = estado.carrinho.reduce((acc, item) => acc + item.qtd, 0);
  document.querySelectorAll('#badge-carrinho').forEach(b => {
    b.textContent   = total;
    b.style.display = total > 0 ? 'flex' : 'none';
  });
  const bottomBadge = document.getElementById('bottom-badge-carrinho');
  if (bottomBadge) {
    bottomBadge.textContent = total;
    bottomBadge.classList.toggle('visivel', total > 0);
  }
}

/* ============================================================
   15. PÁGINA DO CARRINHO
   ============================================================ */
function renderizarCarrinhoCompleto() {
  const container = document.getElementById('carrinho-conteudo');
  if (!container) return;

  if (estado.carrinho.length === 0) {
    container.innerHTML = `
      <div class="carrinho-vazio" role="status">
        <div class="icone-vazio" aria-hidden="true">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
        </div>
        <h2>Seu carrinho está vazio</h2>
        <p>Adicione produtos ao carrinho para continuar.</p>
        <a href="produtos.html" class="btn-primary" style="margin-top:var(--s-6);">Ver Produtos</a>
      </div>`;
    return;
  }

  const subtotal = calcularSubtotal();
  const frete    = subtotal >= 150 ? 0 : 19.90;
  const total    = subtotal + frete;

  const itensHtml = estado.carrinho.map(item => `
    <div class="carrinho-item" role="listitem" data-item-id="${item.id}">
      <div class="item-img" aria-hidden="true">
        <img src="${item.imagem}" alt="${item.nome}" loading="lazy" />
      </div>
      <div class="item-info">
        <p class="item-nome">${item.nome}</p>
        <p class="item-cat">${item.categoria}</p>
        <div class="item-controles">
          <button class="btn-qtd" onclick="alterarQtdCarrinho(${item.id}, -1)"
                  aria-label="Diminuir quantidade de ${item.nome}"
                  ${item.qtd <= 1 ? 'disabled' : ''}>−</button>
          <span style="font-weight:var(--w-semibold);min-width:1.5rem;text-align:center;"
                aria-label="Quantidade: ${item.qtd}">${item.qtd}</span>
          <button class="btn-qtd" onclick="alterarQtdCarrinho(${item.id}, 1)"
                  aria-label="Aumentar quantidade de ${item.nome}"
                  ${item.qtd >= item.estoque ? 'disabled' : ''}>+</button>
          <button class="btn btn-remover" onclick="removerDoCarrinho(${item.id})"
                  aria-label="Remover ${item.nome} do carrinho">Remover</button>
        </div>
      </div>
      <div class="item-preco" aria-label="Subtotal: R$ ${formatarPreco(item.preco * item.qtd)}">
        R$ ${formatarPreco(item.preco * item.qtd)}
      </div>
    </div>`).join('');

  container.innerHTML = `
    <div class="carrinho-layout">
      <section aria-label="Itens do carrinho">
        <div class="carrinho-lista" role="list" aria-label="Produtos no carrinho">
          ${itensHtml}
        </div>
        <div style="margin-top:var(--s-4);display:flex;gap:var(--s-3);flex-wrap:wrap;">
          <button class="btn btn-outline" onclick="limparCarrinho()">Limpar Carrinho</button>
          <a href="produtos.html" class="btn btn-outline">Continuar Comprando</a>
        </div>
      </section>
      <aside class="carrinho-resumo" aria-label="Resumo do pedido">
        <h2 class="resumo-titulo">Resumo do Pedido</h2>
        <div class="resumo-linha">
          <span>${estado.carrinho.reduce((a,i) => a + i.qtd, 0)} itens</span>
          <span id="resumo-subtotal">R$ ${formatarPreco(subtotal)}</span>
        </div>
        <div class="resumo-linha">
          <span>Frete</span>
          <span style="color:${frete === 0 ? 'var(--color-success)' : 'inherit'};">
            ${frete === 0 ? 'Grátis' : 'R$ ' + formatarPreco(frete)}
          </span>
        </div>
        ${frete > 0 ? `
          <div style="font-size:var(--text-xs);color:var(--brand);margin:var(--s-1) 0;">
            Faltam R$ ${formatarPreco(150 - subtotal)} para frete grátis
          </div>` : ''}
        <div class="resumo-total">
          <span>Total</span>
          <span id="resumo-total">R$ ${formatarPreco(total)}</span>
        </div>
        <a href="contato.html" class="btn-primary"
           style="width:100%;justify-content:center;margin-top:var(--s-4);">
          Finalizar Pedido
        </a>
        <div style="margin-top:var(--s-4);font-size:var(--text-xs);color:var(--text-3);text-align:center;line-height:1.6;">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:middle;margin-right:4px;"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
          Compra segura · Entrega em até 5 dias úteis
        </div>
      </aside>
    </div>`;
}

function calcularSubtotal() {
  return estado.carrinho.reduce((acc, item) => acc + item.preco * item.qtd, 0);
}

function alterarQtdCarrinho(id, delta) {
  const item = estado.carrinho.find(i => i.id === id);
  if (!item) return;

  const qtdAntes = item.qtd;
  item.qtd = Math.max(1, Math.min(item.qtd + delta, item.estoque));
  if (item.qtd === qtdAntes) return;

  salvarCarrinho();

  const elItem = document.querySelector(`[data-item-id="${id}"]`);
  if (elItem) {
    elItem.classList.remove('atualizado');
    void elItem.offsetWidth;
    elItem.classList.add('atualizado');
    setTimeout(() => elItem.classList.remove('atualizado'), 500);
  }

  renderizarCarrinhoCompleto();
}

function removerDoCarrinho(id) {
  const idx = estado.carrinho.findIndex(i => i.id === id);
  if (idx === -1) return;

  const itemRemovido = { ...estado.carrinho[idx] };
  estado.carrinho.splice(idx, 1);
  salvarCarrinho();
  renderizarCarrinhoCompleto();

  mostrarToastDesfazer(
    `"${itemRemovido.nome.substring(0,22)}…" removido`,
    () => {
      estado.carrinho.splice(idx, 0, itemRemovido);
      salvarCarrinho();
      renderizarCarrinhoCompleto();
      mostrarToast('Item restaurado!', 'sucesso');
    }
  );
}

function limparCarrinho() {
  if (!confirm('Remover todos os itens do carrinho?')) return;
  estado.carrinho = [];
  salvarCarrinho();
  renderizarCarrinhoCompleto();
  mostrarToast('Carrinho esvaziado.', 'info');
}

/* ============================================================
   16. BUSCA POR TEXTO
   ============================================================ */
function inicializarBusca() {
  const input = document.getElementById('input-busca');
  if (!input) return;

  let debounceTimer;
  input.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      const termo = input.value.trim();
      estado.filtros.busca = termo;
      if (detectarPagina() === 'produtos' && estado.produtos.length > 0)
        aplicarFiltrosEOrdenar();
      if (detectarPagina() !== 'produtos' && termo.length >= 2)
        window.location.href = `produtos.html?busca=${encodeURIComponent(termo)}`;
    }, 350);
  });

  const params   = new URLSearchParams(window.location.search);
  const buscaUrl = params.get('busca');
  if (buscaUrl) {
    input.value          = buscaUrl;
    estado.filtros.busca = buscaUrl;
  }
}

/* ============================================================
   17. FORMULÁRIO — VALIDAÇÃO, PROGRESSO, URL PARAMS
   ============================================================ */
function inicializarFormulario() {
  const form = document.getElementById('form-contato');
  if (!form) return;

  lerParamsResposta();
  preencherDadosCarrinhoNoForm();
  inicializarProgressoForm(form);

  aplicarMascara(document.getElementById('cpf'),      mascaraCPF);
  aplicarMascara(document.getElementById('telefone'), mascaraTelefone);
  aplicarMascara(document.getElementById('cep'),      mascaraCEP);

  const textarea = document.getElementById('mensagem');
  const contador = document.getElementById('contador-mensagem');
  if (textarea && contador) {
    textarea.addEventListener('input', () => {
      const len = textarea.value.length;
      contador.textContent = `${len}/1000`;
      contador.style.color = len > 900 ? 'var(--color-danger)' : 'var(--text-3)';
    });
  }

  form.querySelectorAll('input, select, textarea').forEach(campo => {
    campo.addEventListener('blur',   () => validarCampo(campo));
    campo.addEventListener('input',  () => {
      if (campo.classList.contains('invalido')) validarCampo(campo);
      atualizarProgressoForm(form);
    });
    campo.addEventListener('change', () => atualizarProgressoForm(form));
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (validarFormularioCompleto()) enviarFormulario(form);
  });

  const btnLimpar = document.getElementById('btn-limpar-form');
  if (btnLimpar) {
    btnLimpar.addEventListener('click', () => {
      form.querySelectorAll('.invalido, .valido').forEach(el => el.classList.remove('invalido', 'valido'));
      form.querySelectorAll('.campo-erro.visivel').forEach(el => el.classList.remove('visivel'));
      atualizarProgressoForm(form);
    });
  }
}

function lerParamsResposta() {
  const params   = new URLSearchParams(window.location.search);
  const sucesso  = params.get('sucesso');
  const erro     = params.get('erro');
  const idNovo   = params.get('id');
  const feedback = document.getElementById('msg-feedback');
  if (!feedback) return;

  if (sucesso === '1') {
    feedback.innerHTML = `
      <div class="alerta alerta-sucesso" role="alert">
        <strong>Pedido #${idNovo || '—'} enviado com sucesso!</strong>
        Em breve entraremos em contato pelo e-mail informado.
      </div>`;
    feedback.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.history.replaceState({}, '', window.location.pathname);
  }

  if (erro) {
    feedback.innerHTML = `
      <div class="alerta alerta-erro" role="alert">
        <strong>Erro ao enviar:</strong> ${decodeURIComponent(erro)}
      </div>`;
    feedback.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.history.replaceState({}, '', window.location.pathname);
  }
}

function inicializarProgressoForm(form) {
  const barra = document.createElement('div');
  barra.className = 'form-progresso';
  barra.innerHTML = `
    <div class="form-progresso-label">
      <span>Progresso do preenchimento</span>
      <strong id="progresso-texto">0%</strong>
    </div>
    <div class="form-progresso-barra">
      <div class="form-progresso-fill" id="progresso-fill"></div>
    </div>`;

  const msgFeedback = document.getElementById('msg-feedback');
  if (msgFeedback) msgFeedback.after(barra);
  else form.prepend(barra);

  atualizarProgressoForm(form);
}

function atualizarProgressoForm(form) {
  const campos      = form.querySelectorAll('[required]');
  const preenchidos = Array.from(campos).filter(c => c.value.trim() !== '').length;
  const pct         = campos.length > 0 ? Math.round((preenchidos / campos.length) * 100) : 0;

  const fill  = document.getElementById('progresso-fill');
  const texto = document.getElementById('progresso-texto');
  if (fill)  fill.style.width  = `${pct}%`;
  if (texto) texto.textContent = `${pct}%`;
}

function preencherDadosCarrinhoNoForm() {
  const inputItens  = document.getElementById('itens-carrinho');
  const inputTotal  = document.getElementById('total-pedido');
  const inputQtd    = document.getElementById('quantidade');
  const resumoDiv   = document.getElementById('resumo-carrinho-form');
  const listaResumo = document.getElementById('lista-resumo-form');

  if (!inputItens) return;

  if (estado.carrinho.length > 0) {
    const total = calcularSubtotal();
    inputItens.value = JSON.stringify(estado.carrinho);
    inputTotal.value = total.toFixed(2);
    if (inputQtd) inputQtd.value = estado.carrinho.reduce((a,i) => a + i.qtd, 0);

    if (resumoDiv)   resumoDiv.style.display = 'block';
    if (listaResumo) {
      listaResumo.innerHTML = estado.carrinho.map(item => `
        <div style="display:flex;justify-content:space-between;font-size:var(--text-sm);
                    padding:var(--s-2) 0;border-bottom:1px solid var(--border-1);">
          <span>${item.nome} × ${item.qtd}</span>
          <span style="font-weight:var(--w-semibold);">R$ ${formatarPreco(item.preco * item.qtd)}</span>
        </div>`).join('') + `
        <div style="display:flex;justify-content:space-between;font-weight:var(--w-bold);padding-top:var(--s-3);">
          <span>Total</span><span>R$ ${formatarPreco(total)}</span>
        </div>`;
    }

    const textarea = document.getElementById('mensagem');
    if (textarea && textarea.value === '') {
      const itensTexto = estado.carrinho.map(i =>
        `- ${i.nome} × ${i.qtd} = R$ ${formatarPreco(i.preco * i.qtd)}`
      ).join('\n');
      textarea.value = `Olá! Gostaria de confirmar meu pedido:\n\n${itensTexto}\n\nTotal: R$ ${formatarPreco(total)}`;
    }
    const selectAssunto = document.getElementById('assunto');
    if (selectAssunto) selectAssunto.value = 'Pedido';
  }
}

function validarCampo(campo) {
  const id     = campo.id;
  const valor  = campo.value.trim();
  let valido   = true;
  const erroEl = document.getElementById(`erro-${id}`);

  switch (id) {
    case 'nome':     valido = valor.length >= 3 && /^[a-zA-ZÀ-ÿ\s'-]+$/.test(valor); break;
    case 'cpf':      valido = validarCPF(valor); break;
    case 'email':    valido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor); break;
    case 'telefone': valido = /^\(\d{2}\)\s?\d{4,5}-\d{4}$/.test(valor); break;
    case 'cep':      valido = /^\d{5}-\d{3}$/.test(valor); break;
    case 'mensagem': valido = valor.length >= 10; break;
    default:         valido = campo.required ? valor.length > 0 : true;
  }

  if (valido) {
    campo.classList.remove('invalido');
    campo.classList.add('valido');
    if (erroEl) erroEl.classList.remove('visivel');
  } else {
    campo.classList.remove('valido');
    campo.classList.add('invalido');
    if (erroEl) erroEl.classList.add('visivel');
  }
  return valido;
}

function validarFormularioCompleto() {
  const campos = document.querySelectorAll('#form-contato [required], #form-contato #cpf, #form-contato #mensagem');
  let ok = true;
  campos.forEach(c => { if (!validarCampo(c)) ok = false; });

  if (!ok) {
    const primeiro = document.querySelector('#form-contato .invalido');
    if (primeiro) primeiro.scrollIntoView({ behavior: 'smooth', block: 'center' });
    mostrarToast('Corrija os campos destacados.', 'erro');
  }
  return ok;
}

function enviarFormulario(form) {
  const btnSubmit    = form.querySelector('[type="submit"]');
  const textoOriginal = btnSubmit.innerHTML;

  btnSubmit.disabled = true;
  btnSubmit.innerHTML = `<span class="btn-spinner"></span> Enviando...`;

  setTimeout(() => {
    const feedbackDiv = document.getElementById('msg-feedback');
    if (feedbackDiv) {
      feedbackDiv.innerHTML = `
        <div class="alerta alerta-sucesso" role="alert">
          <strong>Mensagem enviada com sucesso!</strong>
          Em breve entraremos em contato pelo e-mail informado.
        </div>`;
      feedbackDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    if (document.getElementById('assunto')?.value === 'Pedido') {
      estado.carrinho = [];
      salvarCarrinho();
    }

    mostrarToast('Formulário enviado com sucesso!', 'sucesso');

    const fill  = document.getElementById('progresso-fill');
    const texto = document.getElementById('progresso-texto');
    if (fill)  fill.style.width  = '100%';
    if (texto) texto.textContent = '100%';

    btnSubmit.disabled  = false;
    btnSubmit.innerHTML = textoOriginal;
  }, 1400);
}

/* ============================================================
   18. MÁSCARAS DE INPUT
   ============================================================ */
function aplicarMascara(el, fn) {
  if (!el) return;
  el.addEventListener('input', (e) => {
    const pos = e.target.selectionStart;
    e.target.value = fn(e.target.value);
    try { e.target.setSelectionRange(pos, pos); } catch {}
  });
}

function mascaraCPF(v) {
  return v.replace(/\D/g,'').substring(0,11)
    .replace(/(\d{3})(\d)/,'$1.$2')
    .replace(/(\d{3})(\d)/,'$1.$2')
    .replace(/(\d{3})(\d{1,2})$/,'$1-$2');
}
function mascaraTelefone(v) {
  const n = v.replace(/\D/g,'').substring(0,11);
  return n.length <= 10
    ? n.replace(/(\d{2})(\d{4})(\d{4})/,'($1) $2-$3')
    : n.replace(/(\d{2})(\d{5})(\d{4})/,'($1) $2-$3');
}
function mascaraCEP(v) {
  return v.replace(/\D/g,'').substring(0,8).replace(/(\d{5})(\d{1,3})/,'$1-$2');
}

/* ============================================================
   19. VALIDAÇÃO DE CPF
   ============================================================ */
function validarCPF(cpf) {
  const n = cpf.replace(/\D/g,'');
  if (n.length !== 11 || /^(\d)\1{10}$/.test(n)) return false;
  let s = 0;
  for (let i=0;i<9;i++) s += Number(n[i])*(10-i);
  let r = (s*10)%11;
  if (r===10||r===11) r=0;
  if (r !== Number(n[9])) return false;
  s = 0;
  for (let i=0;i<10;i++) s += Number(n[i])*(11-i);
  r = (s*10)%11;
  if (r===10||r===11) r=0;
  return r === Number(n[10]);
}

/* ============================================================
   20. TOAST
   ============================================================ */
let toastTimer;

function mostrarToast(mensagem, tipo = 'info') {
  const toast = document.getElementById('toast');
  if (!toast) return;

  clearTimeout(toastTimer);
  toast.classList.remove('visivel');
  toast.innerHTML   = mensagem;
  toast.className   = `toast ${tipo}`;
  void toast.offsetWidth;
  toast.classList.add('visivel');
  toastTimer = setTimeout(() => toast.classList.remove('visivel'), 3200);
}

function mostrarToastDesfazer(mensagem, callbackDesfazer) {
  const toast = document.getElementById('toast');
  if (!toast) return;

  clearTimeout(toastTimer);
  toast.classList.remove('visivel');
  toast.innerHTML = `
    <span>${mensagem}</span>
    <button class="toast-undo-btn" id="toast-undo" aria-label="Desfazer ação">Desfazer</button>`;
  toast.className = 'toast info';
  void toast.offsetWidth;
  toast.classList.add('visivel');

  const btnUndo = document.getElementById('toast-undo');
  if (btnUndo) {
    btnUndo.addEventListener('click', () => {
      clearTimeout(toastTimer);
      toast.classList.remove('visivel');
      callbackDesfazer();
    });
  }

  toastTimer = setTimeout(() => toast.classList.remove('visivel'), 5000);
}

/* ============================================================
   21. UTILITÁRIOS
   ============================================================ */
function formatarPreco(valor) {
  return Number(valor).toLocaleString('pt-BR', {
    minimumFractionDigits: 2, maximumFractionDigits: 2
  });
}

function gerarEstrelas(avaliacao) {
  const inteiras = Math.floor(avaliacao);
  const meia     = avaliacao % 1 >= 0.5 ? 1 : 0;
  const vazias   = 5 - inteiras - meia;
  return '★'.repeat(inteiras) + (meia ? '½' : '') + '☆'.repeat(vazias);
}

/* ============================================================
   22. WISHLIST
   ============================================================ */
function carregarWishlist() {
  const salvo = localStorage.getItem(CHAVE_WISHLIST);
  estado.wishlist = salvo ? JSON.parse(salvo) : [];
  atualizarBadgeFavoritos();
}

function atualizarBadgeFavoritos() {
  const total = estado.wishlist.length;
  document.querySelectorAll('#badge-favoritos').forEach(b => {
    b.textContent   = total;
    b.style.display = total > 0 ? 'flex' : 'none';
  });
}

function salvarWishlist() {
  localStorage.setItem(CHAVE_WISHLIST, JSON.stringify(estado.wishlist));
}

function estaNoWishlist(id) {
  return estado.wishlist.includes(id);
}

function toggleWishlist(id) {
  const idx = estado.wishlist.indexOf(id);
  if (idx >= 0) {
    estado.wishlist.splice(idx, 1);
    mostrarToast('Removido dos favoritos', 'info');
  } else {
    estado.wishlist.push(id);
    mostrarToast('Adicionado aos favoritos', 'sucesso');
  }
  salvarWishlist();

  const ativo = estaNoWishlist(id);
  document.querySelectorAll(`.btn-wishlist[data-wish-id="${id}"]`).forEach(btn => {
    btn.classList.toggle('ativo', ativo);
    btn.setAttribute('aria-label', ativo ? 'Remover dos favoritos' : 'Adicionar aos favoritos');
  });

  atualizarBadgeFavoritos();

  // Na página de favoritos, remove o card desfavoritado em tempo real
  if (detectarPagina() === 'favoritos') renderizarFavoritos();
}

/* ============================================================
   22B. PÁGINA DE FAVORITOS
   ============================================================ */
async function renderizarFavoritos() {
  const container = document.getElementById('favoritos-conteudo');
  const contagem  = document.getElementById('favoritos-contagem');
  if (!container) return;

  const todos     = await carregarProdutos();
  const favoritos = todos.filter(p => estaNoWishlist(p.id));

  if (contagem) {
    contagem.textContent = favoritos.length === 0
      ? 'Você ainda não salvou nenhum produto.'
      : `${favoritos.length} produto${favoritos.length !== 1 ? 's' : ''} salvo${favoritos.length !== 1 ? 's' : ''}.`;
  }

  if (favoritos.length === 0) {
    container.innerHTML = `
      <div class="carrinho-vazio" role="status">
        <div class="icone-vazio" aria-hidden="true">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
        </div>
        <h2>Sua lista de favoritos está vazia</h2>
        <p>Toque no coração dos produtos para salvá-los aqui e ver depois.</p>
        <a href="produtos.html" class="btn-primary" style="margin-top:var(--s-6);">Explorar produtos</a>
      </div>`;
    return;
  }

  container.innerHTML = `
    <div class="produtos-grid" id="grid-favoritos" role="list" aria-label="Produtos favoritos">
      ${favoritos.map(p => criarCardProduto(p)).join('')}
    </div>`;
  reAplicarScrollReveal();
}

/* ============================================================
   23. BOTTOM NAV (MOBILE)
   ============================================================ */
function inicializarBottomNav() {
  const pagina = window.location.pathname.split('/').pop() || 'index.html';

  const itens = [
    {
      href: 'index.html', label: 'Início',
      icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>'
    },
    {
      href: 'produtos.html', label: 'Produtos',
      icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="7" height="7"/><rect x="15" y="3" width="7" height="7"/><rect x="15" y="15" width="7" height="7"/><rect x="2" y="15" width="7" height="7"/></svg>'
    },
    {
      href: '#busca', label: 'Buscar', id: 'bottom-busca',
      icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>'
    },
    {
      href: 'carrinho.html', label: 'Carrinho', badge: true,
      icon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>'
    },
  ];

  const nav = document.createElement('nav');
  nav.className = 'bottom-nav';
  nav.setAttribute('aria-label', 'Navegação mobile');

  nav.innerHTML = `<div class="bottom-nav-inner">${
    itens.map(item => {
      const ativo = !item.id && item.href !== '#busca' &&
                    (item.href.split('?')[0] === pagina ||
                    (pagina === '' && item.href === 'index.html') ||
                    (pagina === 'produto-detalhe.html' && item.href === 'produtos.html'));
      const badge = item.badge
        ? `<span class="bottom-nav-badge" id="bottom-badge-carrinho"></span>`
        : '';
      const idAttr = item.id ? ` id="${item.id}"` : '';
      return `<a href="${item.href}" class="bottom-nav-item${ativo ? ' ativo' : ''}"${idAttr} aria-label="${item.label}">
        ${item.icon}${badge}
        <span>${item.label}</span>
      </a>`;
    }).join('')
  }</div>`;

  document.body.appendChild(nav);

  const btnBusca = document.getElementById('bottom-busca');
  if (btnBusca) {
    btnBusca.addEventListener('click', (e) => {
      e.preventDefault();
      const headerInput = document.getElementById('input-busca');
      if (headerInput) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setTimeout(() => headerInput.focus(), 350);
      } else {
        window.location.href = 'produtos.html';
      }
    });
  }

  atualizarBadgeCarrinho();
}

/* ============================================================
   24. CONTADORES ANIMADOS (HERO STATS)
   ============================================================ */
function inicializarContadores() {
  const els = document.querySelectorAll('[data-count]');
  if (!els.length) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el       = entry.target;
      const target   = parseFloat(el.getAttribute('data-count'));
      const suffix   = el.getAttribute('data-suffix') || '';
      const decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
      const duration = prefersReduced ? 0 : 1400;

      if (duration === 0) {
        el.textContent = decimals > 0 ? target.toFixed(decimals) + suffix : target + suffix;
        observer.unobserve(el);
        return;
      }

      let start = null;
      const step = (ts) => {
        if (!start) start = ts;
        const progress = Math.min((ts - start) / duration, 1);
        const eased    = 1 - Math.pow(1 - progress, 3);
        const value    = target * eased;
        el.textContent = decimals > 0
          ? value.toFixed(decimals) + suffix
          : Math.floor(value) + suffix;
        if (progress < 1) requestAnimationFrame(step);
        else el.textContent = decimals > 0 ? target.toFixed(decimals) + suffix : target + suffix;
      };
      requestAnimationFrame(step);
      observer.unobserve(el);
    });
  }, { threshold: 0.6 });

  els.forEach(el => observer.observe(el));
}
