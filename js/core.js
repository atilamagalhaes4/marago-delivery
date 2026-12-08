/* Base: dados no navegador, sessão, fotos, janelas e peças de interface. */
const CHAVE_DB = 'marago:dados', CHAVE_SESSAO = 'marago:sessao';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const brl = n => (Number(n) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const semAcento = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : 0; };
const int = (v, min, max) => Math.min(max, Math.max(min, parseInt(v, 10) || min));
const hora = t => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
const dataHora = t => new Date(t).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }) + ', ' + hora(t);
const hoje = () => new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const corOk = c => /^#[0-9a-f]{6}$/i.test(c) ? c : '#1D45C9';
const imgOk = s => /^(img\/[\w\-/]+\.webp|data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+)$/.test(s || '') ? s : '';

/* Texto branco ou escuro sobre a cor da loja, o que der mais contraste. */
function textoSobre(cor) {
  const lin = i => { const c = parseInt(corOk(cor).slice(i, i + 2), 16) / 255; return c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; };
  const l = .2126 * lin(1) + .7152 * lin(3) + .0722 * lin(5);
  return 1.05 / (l + .05) >= (l + .05) / .062 ? '#ffffff' : '#1B1A38';
}
const varCor = cor => `--cor:${corOk(cor)};--sobre:${textoSobre(cor)}`;

/* ---------- Dados ---------- */
let DB;
function carregar() {
  try {
    const d = JSON.parse(localStorage.getItem(CHAVE_DB));
    if (d && d.versao === 1) { DB = atualizarDados(d); return; }
  } catch { /* dados corrompidos: recomeça com os exemplos */ }
  DB = criarSemente();
  try { localStorage.setItem(CHAVE_DB, JSON.stringify(DB)); } catch { /* navegação sem armazenamento */ }
}
/* Quem já usou a versão anterior recebe os produtos e limites novos sem perder o que criou. */
function atualizarDados(d) {
  if (d.revisao >= 2) return d;
  const s = criarSemente(), antigos = ['Açaí com tudo à parte', 'Vitamina de frutas vermelhas', 'Temaki'];
  for (const l of d.lojas) {
    const novos = s.lojas.find(x => x.id === l.id)?.produtos;
    if (novos) l.produtos = l.produtos.map(x => antigos.includes(x.nome) && novos.find(y => y.id === x.id) || x);
  }
  if (d.config.fotoLado === 640 && d.config.fotoKB === 45) Object.assign(d.config, { fotoLado: 1080, fotoKB: 110 });
  const ac = d.anuncios.find(a => a.id === 'an1');
  if (ac?.img === 'img/p/acai-morango.webp') ac.img = 'img/p/smoothie.webp';
  d.revisao = 2;
  return d;
}
/* Relê antes de gravar para não apagar o que outra aba acabou de salvar. */
function mudar(fn) {
  carregar();
  const antes = JSON.stringify(DB);
  const r = fn(DB);
  try { localStorage.setItem(CHAVE_DB, JSON.stringify(DB)); return r ?? true; }
  catch {
    DB = JSON.parse(antes);
    aviso('O espaço deste navegador acabou. Apague algumas fotos e tente de novo.', 'erro');
    return false;
  }
}
const loja = id => DB.lojas.find(l => l.id === id);
const usuario = id => DB.usuarios.find(u => u.id === id);
const tamanhoKB = v => Math.round(JSON.stringify(v).length / 1024);

/* ---------- Sessão: cada aba pode estar em uma conta diferente ---------- */
function eu() {
  let id = null;
  try { id = sessionStorage.getItem(CHAVE_SESSAO) ?? localStorage.getItem(CHAVE_SESSAO); } catch { /* sem armazenamento */ }
  const u = id && usuario(id);
  return u && !u.bloqueado ? u : null;
}
const minhaLoja = () => { const u = eu(); return u && u.lojaId ? loja(u.lojaId) : null; };
function abrirSessao(id, manter) {
  const visita = eu() ? { itens: [] } : lerSacola();
  sessionStorage.setItem(CHAVE_SESSAO, id);
  if (manter) localStorage.setItem(CHAVE_SESSAO, id);
  if (visita.itens.length) { gravarSacola(visita); localStorage.removeItem('marago:sacola:visita'); }
}
function fecharSessao() {
  const u = eu();
  if (u && localStorage.getItem(CHAVE_SESSAO) === u.id) localStorage.removeItem(CHAVE_SESSAO);
  sessionStorage.setItem(CHAVE_SESSAO, '');
}
const deHex = h => new Uint8Array(h.match(/../g).map(x => parseInt(x, 16)));
const paraHex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
async function hashSenha(senha, salt) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(senha), 'PBKDF2', false, ['deriveBits']);
  return paraHex(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: deHex(salt), iterations: 120000, hash: 'SHA-256' }, k, 256));
}
async function novaSenha(senha) {
  const salt = paraHex(crypto.getRandomValues(new Uint8Array(12)));
  return { salt, hash: await hashSenha(senha, salt) };
}

/* ---------- Sacola ---------- */
const chaveSacola = () => 'marago:sacola:' + (eu()?.id || 'visita');
function lerSacola() {
  try { const s = JSON.parse(localStorage.getItem(chaveSacola())); if (s && Array.isArray(s.itens)) return s; } catch { /* vazia */ }
  return { lojaId: '', itens: [], cupom: '' };
}
function gravarSacola(s) {
  if (!s.itens.length) s = { lojaId: '', itens: [], cupom: '' };
  localStorage.setItem(chaveSacola(), JSON.stringify(s));
}
/* sel é uma lista de { g: nome do grupo, i: nome do item } */
function precoUnit(prod, sel) {
  let t = prod.preco;
  for (const gr of prod.grupos) {
    const v = sel.filter(s => s.g === gr.nome).map(s => gr.itens.find(i => i.nome === s.i)?.preco || 0).sort((a, b) => b - a);
    t += gr.modo === 'maior' ? (v[0] || 0) : v.slice(gr.gratis || 0).reduce((a, b) => a + b, 0);
  }
  return Math.round(t * 100) / 100;
}
function selecaoValida(prod, sel) {
  return sel.every(s => prod.grupos.some(gr => gr.nome === s.g && gr.itens.some(i => i.nome === s.i))) &&
    prod.grupos.every(gr => { const n = sel.filter(s => s.g === gr.nome).length; return n >= gr.min && n <= gr.max; });
}
/* Menor preço possível: base mais o mais barato de cada grupo obrigatório. */
function precoInicial(prod) {
  return prod.preco + prod.grupos.filter(gr => gr.min > 0).reduce((t, gr) => {
    const v = gr.itens.map(i => i.preco).sort((a, b) => a - b);
    return t + (gr.modo === 'maior' ? (v[gr.min - 1] || 0) : v.slice(0, Math.max(0, gr.min - (gr.gratis || 0))).reduce((a, b) => a + b, 0));
  }, 0);
}
const variaPreco = prod => prod.grupos.some(gr => gr.min > 0 && gr.itens.some(i => i.preco > 0));

function contaSacola(s, modo = 'entrega') {
  const l = loja(s.lojaId);
  if (!l) return { l: null, linhas: [], sub: 0, frete: 0, desc: 0, total: 0, qtd: 0 };
  const linhas = s.itens.map(it => {
    const prod = l.produtos.find(x => x.id === it.pid);
    const ok = !!prod && prod.ativo && selecaoValida(prod, it.sel);
    return { ...it, prod, ok, unit: ok ? precoUnit(prod, it.sel) : 0 };
  });
  const soma = linhas.reduce((t, x) => t + x.unit * x.qtd, 0);
  const sub = Math.round(soma * 100) / 100;
  let frete = modo === 'retirada' ? 0 : l.frete, desc = 0, erroCupom = '';
  const c = s.cupom && DB.cupons.find(c => c.lojaId === l.id && c.codigo === s.cupom && c.ativo);
  if (s.cupom && !c) erroCupom = 'Este cupom não vale mais.';
  else if (c && sub < c.min) erroCupom = `Faltam ${brl(c.min - sub)} para usar o cupom ${c.codigo}.`;
  else if (c) desc = c.tipo === 'pct' ? Math.round(sub * c.valor) / 100 : c.tipo === 'fixo' ? Math.min(c.valor, sub) : frete;
  return { l, linhas, sub, frete, desc, cupom: c && !erroCupom ? c : null, erroCupom, total: Math.round((sub + frete - desc) * 100) / 100, qtd: linhas.reduce((t, x) => t + x.qtd, 0) };
}

/* ---------- Lojas ---------- */
function aberta(l) {
  if (l.modo !== 'auto') return l.modo === 'aberta';
  const d = new Date(), m = d.getHours() * 60 + d.getMinutes();
  const [a, f] = [l.abre, l.fecha].map(h => { const [x, y] = h.split(':').map(Number); return x * 60 + y; });
  return a <= f ? m >= a && m <= f : m >= a || m <= f;
}
function nota(lojaId) {
  const v = DB.avaliacoes.filter(a => a.lojaId === lojaId);
  return { n: v.length, media: v.length ? v.reduce((t, a) => t + a.nota, 0) / v.length : 0 };
}
const notaHTML = id => { const x = nota(id); return x.n ? `<span class="nota">${ico('estrela')}${x.media.toFixed(1).replace('.', ',')}<span class="sr"> de 5</span></span>` : '<span class="nota nova">Nova</span>'; };
const anuncioNoAr = a => a.status === 'ativo' && a.fim >= hoje() && loja(a.lojaId)?.status === 'ativa';
const patrocinada = id => DB.anuncios.some(a => a.plano === 'topo' && a.lojaId === id && anuncioNoAr(a));
const visiveis = () => DB.lojas.filter(l => l.status === 'ativa');

const STATUS = {
  pendente: 'Aguardando a loja', preparo: 'Em preparo', saiu: 'Saiu para entrega', pronto: 'Pronto para retirar',
  entregue: 'Entregue', cancelado: 'Cancelado', recusado: 'Recusado pela loja'
};
const emAndamento = s => ['pendente', 'preparo', 'saiu', 'pronto'].includes(s);

/* ---------- Conversas ---------- */
const naoLidas = (c, lado) => c.msgs.filter(m => (lado === 'loja' ? m.de === 'cliente' : m.de !== 'cliente') && m.em > (lado === 'loja' ? c.lidoLoja : c.lidoCliente)).length;
function totalNaoLidas(lado) {
  const u = eu(); if (!u) return 0;
  return DB.conversas.filter(c => lado === 'loja' ? c.lojaId === u.lojaId : c.userId === u.id).reduce((t, c) => t + naoLidas(c, lado), 0);
}

/* ---------- Ícones e logos ---------- */
const TRACO = {
  casa: '<path d="M4 11v10h16V11M2 12l10-9 10 9"/><path d="M10 21v-6h4v6"/>',
  busca: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  sacola: '<path d="M5 8h14l1 13H4z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/>',
  recibo: '<path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  chat: '<path d="M4 4h16v12H10l-5 4v-4H4z"/>',
  pessoa: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 4-7 8-7s8 2 8 7"/>',
  pino: '<path d="M12 21s7-7 7-12a7 7 0 0 0-14 0c0 5 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  coracao: '<path d="M12 20S3 14 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500C21 14 12 20 12 20z"/>',
  estrela: '<path d="m12 3 2.700 5.800 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3.100 1.200-6.200L3 9.600l6.300-.8z"/>',
  mais: '<path d="M12 5v14M5 12h14"/>', menos: '<path d="M5 12h14"/>', x: '<path d="m6 6 12 12M18 6 6 18"/>',
  voltar: '<path d="m14 5-7 7 7 7"/>', avancar: '<path d="m10 5 7 7-7 7"/>',
  lixo: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>', lapis: '<path d="m4 20 1-5L16 4l4 4L9 19z"/>',
  camera: '<path d="M4 7h4l2-3h4l2 3h4v13H4z"/><circle cx="12" cy="13" r="4"/>',
  enviar: '<path d="m4 12 16-8-5 16-3-7z"/>', check: '<path d="m5 12 5 5 9-11"/>', relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  moto: '<circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/><path d="M9 17h6l1-7h-4M16 10l-1-4h-3M4 12h6"/>',
  loja: '<path d="M4 10v11h16V10M3 10l2-6h14l2 6z"/><path d="M10 21v-6h4v6"/>',
  cardapio: '<path d="M5 3h14v18H5z"/><path d="M9 8h6M9 12h6M9 16h3"/>', cupom: '<path d="M3 7h18v4a2 2 0 0 0 0 3v4H3v-4a2 2 0 0 0 0-3z"/><path d="m10 15 4-5"/>',
  mega: '<path d="M4 10v5h4l9 5V5l-9 5z"/><path d="M20 10v5"/>', ajuste: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  sair: '<path d="M10 4H4v16h6M9 12h11m-4-4 4 4-4 4"/>'
};
const ico = n => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${TRACO[n]}</svg>`;
const GLIFOS = {
  pizza: '<path d="M8 13c10-6 22-6 32 0L24 42z"/><circle cx="20" cy="20" r="2.500"/><circle cx="28" cy="21" r="2.500"/><circle cx="24" cy="30" r="2.500"/>',
  burger: '<path d="M9 21c0-16 30-16 30 0zM9 33h30c0 8-4 8-8 8H17c-4 0-8 0-8-8z"/><path d="M8 27q4 4 8 0t8 0 8 0 8 0"/>',
  bowl: '<path d="M7 24h34c0 10-7 17-17 17S7 34 7 24z"/><circle cx="17" cy="18" r="4"/><circle cx="27" cy="16" r="4"/><path d="m33 20 6-12"/>',
  acaraje: '<path d="M8 27c0-18 32-18 32 0M8 27c0 16 32 16 32 0"/><path d="M8 27q4-5 8 0t8 0 8 0 8 0"/>',
  fish: '<path d="M6 24c8-13 21-13 28 0-7 13-20 13-28 0zM34 24l8-8v16z"/><circle cx="14" cy="22" r="1.500"/>',
  sushi: '<circle cx="24" cy="24" r="16"/><circle cx="24" cy="24" r="10"/><path d="M20 21h8v6h-8z"/>',
  cake: '<path d="M8 25h32v16H8z"/><path d="M8 31q4 5 8 0t8 0 8 0 8 0M24 25v-9"/><path d="M24 7q5 5 0 8-5-3 0-8z"/>',
  pastel: '<path d="M7 32C7 14 41 14 41 32z"/><path d="M7 32q3 5 6 0 3 5 6 0 2 5 5 0 3 5 6 0 2 5 5 0 3 5 6 0"/>',
  fire: '<path d="M24 5c3 9 13 13 13 24a13 13 0 0 1-26 0c0-6 4-9 6-13 2 3 3 4 5 5 2-5 2-10 2-16z"/><path d="M24 41c-8-5-4-10 0-14 4 4 8 9 0 14z"/>',
  glass: '<path d="M10 9h28L24 26zM24 26v14M15 41h18"/><path d="M15 15h18"/>',
  loja: '<path d="M9 21v20h30V21M6 21l4-13h28l4 13z"/><path d="M19 41V30h10v11"/>'
};
function logo(l, cls = '') {
  const foto = imgOk(l.logo);
  return `<span class="logo ${cls}" style="${varCor(l.cor)}">${foto ? `<img src="${foto}" alt="">` : `<svg viewBox="0 0 48 48" aria-hidden="true">${GLIFOS[l.glifo] || GLIFOS.loja}</svg>`}</span>`;
}
function avatar(u, cls = '') {
  if (u.tipo === 'empresa' && loja(u.lojaId) && !u.foto) return logo(loja(u.lojaId), 'redondo ' + cls);
  const f = imgOk(u.foto);
  return `<span class="avatar ${cls}">${f ? `<img src="${f}" alt="">` : esc((u.nome || '?').trim()[0].toUpperCase())}</span>`;
}
function foto(src, alt = '', tamanho = '200px') {
  const s = imgOk(src), m = s.match(/^img\/(p|capa)\/([\w-]+\.webp)$/);
  if (!s) return `<span class="semfoto">${ico('camera')}</span>`;
  const jogo = m ? ` srcset="img/${m[1]}/m/${m[2]} ${m[1] === 'p' ? 560 : 1000}w, ${s} ${m[1] === 'p' ? 1280 : 2400}w" sizes="${tamanho}"` : '';
  return `<img src="${s}"${jogo} alt="${esc(alt)}" loading="lazy" decoding="async">`;
}

/* ---------- Fotos: corta, reduz e comprime até caber no limite ---------- */
async function comprimir(arquivo, proporcao = 4 / 3, lado = DB.config.fotoLado, limiteKB = DB.config.fotoKB) {
  if (!arquivo || !arquivo.type.startsWith('image/')) throw new Error('Escolha um arquivo de imagem.');
  const url = URL.createObjectURL(arquivo);
  try {
    const im = new Image();
    im.src = url;
    try { await im.decode(); } catch { throw new Error('Não deu para abrir essa foto. Tente uma em JPG ou PNG.'); }
    let sw = im.naturalWidth, sh = im.naturalHeight;
    if (sw / sh > proporcao) sw = sh * proporcao; else sh = sw / proporcao;
    const sx = (im.naturalWidth - sw) / 2, sy = (im.naturalHeight - sh) / 2;
    let w = Math.min(lado, sw), saida = '';
    for (let volta = 0; volta < 6; volta++, w *= .8) {
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(w / proporcao));
      const x = c.getContext('2d');
      x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
      x.drawImage(im, sx, sy, sw, sh, 0, 0, c.width, c.height);
      for (const q of [.82, .7, .58, .46]) {
        saida = c.toDataURL('image/webp', q);
        if (!saida.startsWith('data:image/webp')) saida = c.toDataURL('image/jpeg', q);
        if (saida.length <= limiteKB * 1024) return saida;
      }
    }
    return saida;
  } finally { URL.revokeObjectURL(url); }
}
/* Campo de foto reutilizável: guarda o resultado em um input oculto. */
function campoFoto(nome, valor, rotulo, proporcao, forma = '') {
  return `<div class="campofoto ${forma}" data-prop="${proporcao}">
    <span class="previa">${foto(valor)}</span>
    <div><b>${rotulo}</b><div class="linha">
      <label class="btn claro peq">${ico('camera')} Escolher foto<input class="sr" type="file" accept="image/*" data-foto></label>
      <button type="button" class="btn texto peq" data-ac="tirar-foto">Remover</button></div>
      <small data-info>A foto é reduzida automaticamente para até ${DB.config.fotoKB} KB.</small></div>
    <input type="hidden" name="${nome}" value="${esc(valor)}"></div>`;
}

/* ---------- Avisos e janelas ---------- */
function aviso(txt, tipo = '') {
  $$('.aviso').slice(0, -1).forEach(x => x.remove());
  const d = document.createElement('div');
  d.className = 'aviso ' + tipo; d.textContent = txt;
  const j = $('#janela');
  (j.open ? j : document.body).append(d);
  setTimeout(() => d.remove(), 4200);
}
function janela(html, cls = '') {
  const j = $('#janela');
  j.className = cls; j.innerHTML = `<button class="fechar" data-ac="fechar" aria-label="Fechar">${ico('x')}</button>${html}`;
  if (!j.open) j.showModal();
  j.scrollTop = 0;
  return j;
}
const fecharJanela = () => { const j = $('#janela'); if (j.open) j.close(); };
function confirmar(titulo, texto, botao, perigo = true) {
  return new Promise(ok => {
    const j = janela(`<div class="jcorpo"><h2>${esc(titulo)}</h2><p>${esc(texto)}</p><div class="acoes"><button class="btn claro" data-ac="fechar">Voltar</button><button class="btn ${perigo ? 'perigo' : ''}" id="sim">${esc(botao)}</button></div></div>`, 'pequena');
    let r = false;
    $('#sim').onclick = () => { r = true; j.close(); };
    j.addEventListener('close', () => ok(r), { once: true });
  });
}
const vazio = (titulo, texto, botao = '') => `<div class="vazio"><svg viewBox="0 0 48 48" aria-hidden="true">${GLIFOS.loja}</svg><h2>${titulo}</h2><p>${texto}</p>${botao}</div>`;

/* ---------- Eventos: data-ac em cliques, data-form em formulários ---------- */
const ACOES = {}, FORMS = {}, MUDANCAS = {};
const dadosForm = f => Object.fromEntries(new FormData(f));
document.addEventListener('click', e => {
  const el = e.target.closest('[data-ac]');
  if (el && ACOES[el.dataset.ac]) { if (el.tagName !== 'INPUT') e.preventDefault(); ACOES[el.dataset.ac](el, e); }
});
document.addEventListener('submit', async e => {
  const f = e.target.closest('[data-form]'); if (!f) return;
  e.preventDefault();
  if (f.dataset.ocupado) return;
  f.dataset.ocupado = 1;
  try { await FORMS[f.dataset.form](dadosForm(f), f); }
  catch (er) { console.error(er); aviso(er.message || 'Não deu certo. Tente de novo.', 'erro'); }
  finally { delete f.dataset.ocupado; }
});
document.addEventListener('change', async e => {
  const m = e.target.closest('[data-mu]');
  if (m) MUDANCAS[m.dataset.mu]?.(m, e);
  if (e.target.matches('[data-foto]')) {
    const c = e.target.closest('.campofoto'), prop = +c.dataset.prop;
    try {
      const s = await comprimir(e.target.files[0], prop, prop > 2 ? 1600 : prop === 1 ? 400 : DB.config.fotoLado);
      $('input[type=hidden]', c).value = s; $('.previa', c).innerHTML = foto(s);
      $('[data-info]', c).textContent = `Foto pronta: ${Math.round(s.length / 1024)} KB.`;
    } catch (er) { aviso(er.message, 'erro'); }
    e.target.value = '';
  }
});
ACOES.fechar = fecharJanela;
ACOES['tirar-foto'] = el => { const c = el.closest('.campofoto'); $('input[type=hidden]', c).value = ''; $('.previa', c).innerHTML = foto(''); };
