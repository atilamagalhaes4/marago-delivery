/* Rotas, cabeçalho e sincronização entre abas. */
const rota = () => {
  const r = location.hash.replace(/^#\/?/, '').split('/').map(x => { try { return decodeURIComponent(x); } catch { return x; } });
  return r[0] ? r : ['inicio'];
};
function topo() {
  const u = eu(), s = contaSacola(lerSacola()), r = rota()[0], msg = totalNaoLidas('cliente');
  const e = u?.enderecos[0];
  $('#endereco').innerHTML = `${ico('pino')}<span>${e ? `${esc(e.rua)}, ${esc(e.num)}` : 'Maragogipe, BA'}</span>`;
  $('#endereco').href = u ? '#/conta' : '#/entrar';
  const item = (h, i, t, n, cls = '') => `<a href="#/${h}" class="${cls} ${r === (h || 'inicio') || (h === 'pedidos' && r === 'pedido') || (h === 'conversas' && r === 'conversa') ? 'on' : ''}">${ico(i)}<span>${t}</span>${n ? `<b class="bola">${n}</b>` : ''}</a>`;
  const novos = u?.lojaId ? DB.pedidos.filter(x => x.lojaId === u.lojaId && x.status === 'pendente').length + totalNaoLidas('loja') : 0;
  $('#menu').innerHTML = item('', 'casa', 'Início', 0, 'somobile') + item('pedidos', 'recibo', 'Pedidos') + item('conversas', 'chat', 'Conversas', msg) +
    (u?.tipo === 'empresa' ? item('painel', 'loja', 'Minha loja', novos) : '') + (u?.tipo === 'admin' ? item('admin', 'ajuste', 'Admin') : '') +
    (u ? `<a href="#/conta" class="perfil ${r === 'conta' ? 'on' : ''}">${avatar(u)}<span>Conta</span></a>` : item('entrar', 'pessoa', 'Entrar'));
  $('#sacola').innerHTML = `${ico('sacola')}<span>${s.qtd ? brl(s.sub) : 'Sacola'}</span>${s.qtd ? `<b class="bola">${s.qtd}</b>` : ''}`;
  $('#sacola').setAttribute('aria-label', s.qtd ? `Sacola, ${s.qtd} itens, ${brl(s.sub)}` : 'Sacola vazia');
  $('#sacola').classList.toggle('cheia', s.qtd > 0);
}
let ultima = '';
function desenhar() {
  const [nome, ...args] = rota(), y = scrollY, mesma = ultima === location.hash;
  const vista = Object.hasOwn(VISTAS, nome) ? VISTAS[nome] : () => `<div class="largura">${vazio('Página não encontrada', 'O endereço pode ter mudado.', '<a class="btn" href="#/">Início</a>')}</div>`;
  $('#app').innerHTML = vista(...args);
  topo();
  document.body.dataset.rota = nome;
  if (nome !== 'buscar') $('#busca').value = '';
  const h = $('#app h1')?.textContent;
  document.title = h && nome !== 'inicio' ? `${h} | Maragogipe Food` : 'Maragogipe Food: delivery na sua cidade';
  scrollTo(0, mesma ? y : 0);
  if (!mesma && ultima) $('#app').focus({ preventScroll: true });
  ultima = location.hash;
  fimDoPapo();
}
addEventListener('hashchange', () => { fecharJanela(); desenhar(); });

/* Outra aba gravou: avisa pedido novo e mensagem, e redesenha sem atrapalhar quem digita. */
addEventListener('storage', e => {
  if (e.key && !e.key.startsWith('marago:')) return;
  if (e.key !== CHAVE_DB && e.key !== null) return topo();
  const u = eu(), antes = DB;
  carregar();
  if (u?.lojaId) {
    const novo = DB.pedidos.find(x => x.lojaId === u.lojaId && x.status === 'pendente' && !antes.pedidos.some(y => y.id === x.id));
    if (novo) aviso(`Pedido ${novo.num} chegou: ${brl(novo.total)}`, 'novo');
  }
  if (u) for (const x of DB.pedidos) {
    const y = x.userId === u.id && antes.pedidos.find(y => y.id === x.id);
    if (y && y.status !== x.status && x.status !== 'cancelado') aviso(`Pedido ${x.num}: ${STATUS[x.status]}`, 'novo');
  }
  if (atualizarPapo()) return;
  const digitando = document.activeElement?.matches('input:not([type=radio]):not([type=checkbox]),textarea,select');
  const form = rota()[0] === 'painel' && ['loja', 'divulgacao', 'cupons'].includes(rota()[1]) || rota()[0] === 'conta' || rota()[1] === 'ajustes';
  if ($('#janela').open || digitando || form) topo(); else desenhar();
});

/* Puxar a tela para baixo recarrega a página, como nos aplicativos. */
(() => {
  const el = $('#puxar'), LIMITE = 70;
  let y0 = null, x0 = 0, puxando = false, dist = 0;
  const soltar = () => { y0 = null; puxando = false; dist = 0; el.classList.remove('vai', 'pronto'); el.style.translate = ''; };
  addEventListener('touchstart', e => {
    const livre = scrollY <= 0 && e.touches.length === 1 && !$('#janela').open && !e.target.closest('.msgs, .clista, input, textarea, select');
    y0 = livre ? e.touches[0].clientY : null; x0 = e.touches[0].clientX; puxando = false; dist = 0;
  }, { passive: true });
  addEventListener('touchmove', e => {
    if (y0 === null) return;
    const dy = e.touches[0].clientY - y0, dx = Math.abs(e.touches[0].clientX - x0);
    if (!puxando) {
      if (dy < -5 || dx > 10 && dx > dy || e.touches.length > 1) { y0 = null; return; }
      if (dy < 10) return;
      puxando = true; el.classList.add('vai');
    }
    if (e.cancelable) e.preventDefault();
    dist = Math.max(0, Math.min(110, dy * .5));
    el.style.translate = `-50% ${dist}px`; el.style.setProperty('--giro', dist * 3 + 'deg');
    el.classList.toggle('pronto', dist >= LIMITE);
  }, { passive: false });
  addEventListener('touchend', () => {
    if (!puxando || dist < LIMITE) return soltar();
    y0 = null; el.classList.add('girando'); el.style.translate = `-50% ${LIMITE}px`;
    setTimeout(() => location.reload(), 350);
  });
  addEventListener('touchcancel', soltar);
})();

FORMS.buscar = d => { location.hash = '#/buscar/' + encodeURIComponent(d.q.trim()); };
$('#janela').addEventListener('click', e => { if (e.target.id === 'janela') fecharJanela(); });
carregar();
desenhar();
