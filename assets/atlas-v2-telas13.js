/* Atlas v2 · páginas próprias de desafios e programas (inovação aberta), compras públicas e itens internacionais.
   Rotas: #/ecossistema/<id>, #/compras/<id>, #/internacional/<id>. Só usa dados já registrados no Atlas. */
(function () {
  'use strict';
  var T = window.AV2_TELAS, D = window.ATLAS2;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); }
  function sem(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function slug(s) { return sem(s).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); }
  function host(u) { return String(u || '').replace(/^https?:\/\/(www\.)?/, '').split(/[\/?#]/)[0]; }
  function https(u) { u = String(u || ''); return /^www\./i.test(u) ? 'https://' + u : /^https?:\/\//i.test(u) ? u : ''; }
  var ROT_ECO = {'pdi-aneel': 'P&D&I ANEEL (portal de empresa)', desafio: 'Desafio de inovação aberta', premio: 'Prêmio', aceleracao: 'Aceleração', outros: 'Programa', edital: 'Edital', investimento: 'Investimento', incubacao: 'Incubação', concurso: 'Concurso', mentoria: 'Mentoria', 'pre-aceleracao': 'Pré-aceleração'};
  var ESF = {federal: 'Federal', estadual: 'Estadual', municipal: 'Municipal', 'empresa-publica': 'Empresa pública', 'sociedade-economia-mista': 'Sociedade de economia mista', autarquia: 'Autarquia', 'sistema-s': 'Sistema S', consorcio: 'Consórcio'};
  var FIXAS = {ecossistema: [], compras: ['oportunidades', 'quem', 'historico', 'radar'], internacional: ['chamadas', 'programas', 'incentivos']};
  var NOME = {ecossistema: 'Inovação aberta', compras: 'Compras públicas', internacional: 'Internacional'};

  /* ---------- índices ---------- */
  var ECO = {}, CP = {}, INT = {}, INT_ID = new Map();
  D.ecossistema.forEach(function (e) { ECO[e.id] = e; });
  (((D.compras || {}).ATLAS_COMPRAS || {}).itens || []).forEach(function (x) { CP[x.id] = x; });
  [['programas', 'programa'], ['incentivos', 'nome_oficial']].forEach(function (g) {
    ((D.internacional || {})[g[0]] || []).forEach(function (x) {
      var b = (slug(x.pais) + '-' + slug(x[g[1]] || x.nome_pt)).slice(0, 80).replace(/-+$/, ''), id = b, n = 2;
      while (INT[id]) id = b + '-' + n++;
      INT[id] = {tipo: g[0], x: x}; INT_ID.set(x, id);
    });
  });
  var PAG = window.AV2_PAG = {
    eco: function (id) { return '#/ecossistema/' + encodeURIComponent(id); },
    compra: function (id) { return '#/compras/' + encodeURIComponent(id); },
    intl: function (x) { var id = INT_ID.get(x); return id ? '#/internacional/' + encodeURIComponent(id) : '#/internacional'; }
  };

  /* ---------- situação do prazo: uma só regra para as três frentes ---------- */
  function prazo(A, ab, enc, semPrazo) {
    var d = enc ? A.dias(enc) : null;
    if (d !== null && d < 0) return {k: 'enc', cls: '', rot: 'Encerrado'};
    if (ab && A.dias(ab) > 0) return {k: 'breve', cls: 'cont', rot: 'Abre em ' + A.fdata(ab)};
    if (d === null) return {k: 'cont', cls: 'cont', rot: semPrazo || 'Sem prazo definido'};
    if (d === 0) return {k: 'ab', cls: 'urg', rot: 'Encerra hoje'};
    if (d > 60) return {k: 'ab', cls: 'ab', rot: 'Aberto até ' + A.fdata(enc), longo: true};
    return {k: 'ab', cls: d <= 15 ? 'urg' : 'ab', rot: 'Encerra em ' + d + ' dia' + (d === 1 ? '' : 's')};
  }

  /* ---------- peças ---------- */
  function svg(p) { return '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">' + p + '</svg>'; }
  var ICO = {
    quem: svg('<circle cx="10" cy="6.5" r="3"/><path d="M4 17c.8-3.4 3.2-5 6-5s5.2 1.6 6 5"/>'),
    tema: svg('<path d="M10 2.5l6.5 3.7v7.6L10 17.5l-6.5-3.7V6.2z"/><path d="M10 10l6.5-3.8M10 10v7.5M10 10L3.5 6.2"/>'),
    quanto: svg('<rect x="2.5" y="5" width="15" height="10" rx="2"/><circle cx="10" cy="10" r="2.4"/>'),
    regra: svg('<path d="M5 2.5h7l3.5 3.5v11.5H5z"/><path d="M8 9h5M8 12.5h5"/>'),
    onde: svg('<path d="M10 17.5s5.5-5 5.5-9a5.5 5.5 0 0 0-11 0c0 4 5.5 9 5.5 9z"/><circle cx="10" cy="8.5" r="2"/>'),
    acesso: svg('<path d="M4 10h11M11 5.5l4.5 4.5-4.5 4.5"/>'),
    alerta: svg('<path d="M10 3l7.5 13h-15z"/><path d="M10 8.5v3.5M10 14.2v.3"/>')
  };
  var COR = {quem: '#2563EB', tema: '#7C3AED', quanto: '#0E7A4B', regra: '#0891B2', onde: '#D97706', acesso: '#DB2777'};
  function item(ico, rot, texto, html) { texto = texto || ''; return texto || html ? '<div class="tl-item" style="--c:' + COR[ico] + '"><span class="tl-ico">' + ICO[ico] + '</span><div><p class="tl-rot">' + esc(rot) + '</p>' + (texto ? '<p class="' + (texto.length <= 70 ? 'tl-man' : 'tl-det pg-det') + '">' + esc(texto) + '</p>' : '') + (html || '') + '</div></div>' : ''; }
  function chips(l) { return l && l.length ? '<div class="tl-chips">' + l.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div>' : ''; }
  function fato(rot, v, peq, urg) { return '<div class="cab-fato pg-fato"><span>' + esc(rot) + '</span><b' + (String(v).length > 22 ? ' class="longo"' : '') + '>' + esc(v) + '</b>' + (peq ? '<small class="' + (urg ? 'urg' : '') + '">' + esc(peq) + '</small>' : '') + '</div>'; }
  function doc(rot, u) { u = https(u); if (!u) return ''; var p = /\.pdf($|\?|#)/i.test(u); return '<a class="acesso-card" href="' + esc(u) + '" target="_blank" rel="noopener"><i class="' + (p ? 'pdf' : '') + '">' + (p ? 'PDF' : 'WEB') + '</i><div><b>' + esc(rot) + '</b><small>' + esc(host(u)) + '</small></div><span>↗</span></a>'; }
  function atlas(rot, sub, h) { return '<a class="acesso-card" href="' + esc(h) + '"><i>ATLAS</i><div><b>' + esc(rot) + '</b><small>' + esc(sub) + '</small></div><span>→</span></a>'; }
  function linha(h, t, s, st) { return '<a class="linha-l" href="' + esc(h) + '"><b>' + esc(t) + '</b><small>' + esc(s) + '</small>' + (st ? '<span class="status ' + st.cls + '">' + esc(st.rot) + '</span>' : '') + '</a>'; }
  function bloco(t, linhas) { return linhas.length ? '<div class="bloco pg-rel"><h4>' + esc(t) + '</h4><div class="linhas-l">' + linhas.join('') + '</div></div>' : ''; }
  function crono(A, l) {
    l = l.filter(function (e) { return e[1]; }); if (!l.length) return '';
    return '<div class="bloco"><h4>Cronograma</h4><ol class="crono">' + l.map(function (e) { return '<li class="' + (A.dias(e[1]) < 0 ? 'passou' : '') + '"><b>' + esc(A.fdata(e[1])) + '</b><span>' + esc(e[0]) + '</span></li>'; }).join('') + '</ol></div>';
  }
  function tabela(l) { l = l.filter(function (r) { return r[1]; }); return l.length ? '<div class="bloco regras-ed"><h4>Regras e condições</h4>' + l.map(function (r) { return '<div class="reg-l"><span>' + esc(r[0]) + '</span><div><p>' + esc(r[1]) + '</p></div></div>'; }).join('') + '</div>' : ''; }

  /* ---------- conteúdo aprofundado, lido na fonte oficial (assets/atlas-v2-paginas-dados.js) ---------- */
  var APR = window.ATLAS2_PAG || {};
  function ul(l) { return '<ul class="tl-lista">' + l.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'; }
  function reg(rot, v) { return v && v.length ? '<div class="reg-l"><span>' + esc(rot) + '</span><div>' + (Array.isArray(v) ? ul(v) : '<p>' + esc(v) + '</p>') + '</div></div>' : ''; }
  function aprofunda(p, a) {
    if (!a) return p;
    var esc1 = reg('Escopo da solução', a.escopo) + reg('Resultados esperados', a.resultados) + reg('Já testado ou em desenvolvimento', a.testado);
    p.escopo = (a.problema ? '<div class="bloco objetivo-lead"><h4>Problema a resolver</h4><p>' + esc(a.problema) + '</p></div>' : '') + (esc1 ? '<div class="bloco regras-ed"><h4>Escopo técnico</h4>' + esc1 + '</div>' : '');
    var falta = [['requisitos', 'requisitos da proposta'], ['criterios', 'critérios de seleção'], ['financeiro', 'condições financeiras'], ['pi', 'propriedade intelectual']].filter(function (c) { return !a[c[0]] || !a[c[0]].length; }).map(function (c) { return c[1]; });
    var rg = reg('Requisitos', a.requisitos) + reg('Critérios de seleção', a.criterios) + reg('Condições financeiras', a.financeiro) + reg('Propriedade intelectual', a.pi);
    p.regras = rg ? '<div class="bloco regras-ed"><h4>Regras e condições</h4>' + rg + (falta.length ? '<p class="tldr-fonte" style="padding:12px 0 0;border:0">Sem informação pública localizada sobre: ' + esc(falta.join(', ')) + '.</p>' : '') + '</div>' : '';
    if (a.etapas && a.etapas.length) p.crono = '<div class="bloco"><h4>Etapas</h4><ol class="crono pg-etapas">' + a.etapas.map(function (e) { return '<li><b>' + esc(e.quando || 'Data não informada') + '</b><span>' + esc(e.etapa) + '</span></li>'; }).join('') + '</ol></div>';
    p.docs = p.docs.filter(Boolean); p.docs.splice.apply(p.docs, [1, 0].concat((a.docs || []).filter(function (d) { return https(d.url) !== https(p.url); }).map(function (d) { return doc(d.rotulo, d.url); })));
    p.alertas = a.alertas || [];
    if (a.sem_nota) p.nota = '';
    if (a.escopo && a.escopo.length) { var n = a.escopo.length - 3; p.itens.splice(1, 0, item('regra', 'O que a solução deve entregar', '', ul(a.escopo.slice(0, 3)) + (n > 0 ? '<a class="tl-mais" data-ca="escopo" href="' + p.rota + '?aba=escopo">Mais ' + n + (n > 1 ? ' itens' : ' item') + ' em Escopo técnico</a>' : ''))); }
    if (a.lido_em) p.conferido = a.lido_em.split('-').reverse().join('/');
    return p;
  }

  /* ---------- montagem comum ---------- */
  var ultLista = {}, volta = null;
  function pagina(A, box, base, id, q, p) {
    var rota = '#/' + base + '/' + encodeURIComponent(id), url = https(p.url); p.rota = rota; p = aprofunda(p, APR[id]);
    var abas = [['resumo', 'Resumo executivo', '<section class="tldr" aria-label="Resumo executivo"><div class="tldr-cab"><div><p class="olho">Resumo executivo</p><h2>' + esc(p.chamada) + '</h2></div><div class="tldr-selos"><span class="status ' + p.st.cls + '">' + esc(p.st.rot) + '</span></div></div>' +
      (p.objetivo ? '<div class="pg-obj"><p>' + esc(p.objetivo) + '</p></div>' : '') + '<div class="tldr-grade">' + p.itens.join('') + '</div>' +
      (p.nota || (p.alertas || []).length ? '<div class="tldr-alerta"><span class="tl-ico">' + ICO.alerta + '</span><div><b>Pontos de atenção</b>' + [p.nota].concat(p.alertas || []).filter(Boolean).map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('') + '</div></div>' : '') +
      '<p class="tldr-fonte">' + (p.conferido ? 'Conferido na fonte oficial em ' + esc(p.conferido) + '. ' : '') + esc(p.aviso) + '</p></section>']];
    if (p.escopo) abas.push(['escopo', 'Escopo técnico', p.escopo]);
    if (p.regras) abas.push(['regras', 'Regras e condições', p.regras]);
    abas.push(['fonte', p.crono ? 'Cronograma e documentos' : 'Documentos e fonte', p.crono + '<section class="acesso-edital"><div class="secao-tit"><h2 class="tit-md">Documentos e canais oficiais</h2></div><div class="acesso-grade">' + p.docs.join('') + '</div></section>']);
    if (p.rel) abas.push(['rel', 'Relacionados', p.rel]);
    box.innerHTML = '<div class="wrap pg" style="padding-bottom:110px"><div class="ficha-acoes"><p class="migalha"><a href="#/' + base + '">' + NOME[base] + '</a> / ' + esc(p.migalha) + '</p><div class="barra-esq">' +
      (p.ics ? '<button type="button" class="btn-linha peq" data-pg-ics>Adicionar ao calendário</button>' : '') + '<button type="button" class="btn-linha peq" data-pg-link>Copiar link</button>' +
      '<a class="btn-linha peq" href="' + esc(ultLista[base] || '#/' + base) + '">← Voltar à lista</a>' + (url ? '<a class="btn-azul peq" href="' + esc(url) + '" target="_blank" rel="noopener">Abrir no site oficial ↗</a>' : '') + '</div></div>' +
      '<div class="bloco ficha-cab cab-cham"><div class="cab-esq"><p class="olho">' + esc(p.olho) + '</p><h1 class="tit-cham">' + esc(p.titulo) + '</h1><p class="ag">' + esc(p.quem) + '</p>' + (p.orig ? '<p class="ag pg-orig">' + esc(p.orig) + '</p>' : '') + '<div class="tags">' + (p.tags || '') + '</div></div><div class="cab-dir">' + p.fatos.join('') + '</div></div>' +
      '<nav class="fin-abas ins-abas cham-abas" aria-label="Seções da página">' + abas.map(function (a) { return '<a href="' + rota + '?aba=' + a[0] + '" data-ca="' + a[0] + '">' + esc(a[1]) + '</a>'; }).join('') + '</nav>' +
      abas.map(function (a) { return '<div class="ins-painel cham-painel" data-painel="' + a[0] + '">' + a[2] + '</div>'; }).join('') + '</div>';
    function ativa(k) {
      if (!abas.some(function (a) { return a[0] === k; })) k = 'resumo';
      [].forEach.call(box.querySelectorAll('[data-painel]'), function (x) { x.hidden = x.getAttribute('data-painel') !== k; });
      [].forEach.call(box.querySelectorAll('[data-ca]'), function (x) { if (x.classList.contains('tl-mais')) return; var on = x.getAttribute('data-ca') === k; x.classList.toggle('ativa', on); if (on) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
      return k;
    }
    var m = /(?:^|&)aba=([^&]+)/.exec(q || ''); ativa(m ? m[1] : 'resumo');
    box.oninput = box.onchange = box.onkeydown = null;
    box.onclick = function (e) {
      var a = e.target.closest('[data-ca]');
      if (a) { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); var k = ativa(a.getAttribute('data-ca')); try { history.replaceState(null, '', rota + (k === 'resumo' ? '' : '?aba=' + k)); } catch (er) {} if (a.classList.contains('tl-mais')) { var nv = box.querySelector('.cham-abas'); window.scrollTo(0, nv.getBoundingClientRect().top + window.scrollY - 80); } return; }
      if (e.target.closest('[data-pg-ics]')) { A.baixaIcs([{id: id, d: p.ics, t: 'Prazo: ' + p.titulo, desc: p.quem + (url ? ' · ' + url : ''), url: url}], 'atlas-' + id.slice(0, 40)); return; }
      var b = e.target.closest('[data-pg-link]');
      if (b) {
        var u = location.href.split('#')[0] + rota, ok = function () { b.textContent = 'Link copiado ✓'; setTimeout(function () { b.textContent = 'Copiar link'; }, 1800); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(ok, function () { window.prompt('Copie o link da página:', u); }); else window.prompt('Copie o link da página:', u);
      }
    };
  }
  function naoAchei(box, base) { box.innerHTML = '<div class="wrap pg" style="padding-bottom:110px"><p class="migalha"><a href="#/' + base + '">' + NOME[base] + '</a></p><div class="bloco ficha-cab"><h1>Página não encontrada</h1><p class="ag">O item pode ter saído do Atlas. <a href="#/' + base + '">Ver a lista atual</a></p></div></div>'; box.onclick = null; }
  var AVISO = 'Confirme regras, valores e prazos na página oficial antes de submeter.';
  function porPrazo(a, b) { var x = a.encerramento || '9999', y = b.encerramento || '9999'; return x < y ? -1 : x > y ? 1 : 0; }

  /* ---------- inovação aberta ---------- */
  function marca(p) { return sem(String(p || '').split(/\s*[(,:;]\s*|\s+e\s+|\s+com\s+|\s+x\s+/)[0]).trim(); }
  function stEco(A, e) { return prazo(A, e.abertura, e.prazoTipo === 'data' ? e.encerramento : '', e.prazoTipo === 'fluxo-continuo' ? 'Fluxo contínuo' : 'Sem prazo definido'); }
  function pgEco(A, box, e, q) {
    var st = stEco(A, e), comData = e.prazoTipo === 'data' && e.encerramento, aneel = e.tipo === 'pdi-aneel', mk = marca(e.promotor);
    var cpsi = /cpsi|contrato p[uú]blico (de|para) solu/i.test([e.nome, e.resumo, e.nota, e.valor].join(' '));
    function mesmoDom(x) { return (x.dominios || []).some(function (k) { return (e.dominios || []).indexOf(k) >= 0; }); }
    var vivos = D.ecossistema.filter(function (x) { return x !== e && stEco(A, x).k !== 'enc'; }).sort(porPrazo);
    var mesma = mk ? vivos.filter(function (x) { return marca(x.promotor) === mk; }) : [];
    var tema = aneel ? [] : vivos.filter(function (x) { return mesma.indexOf(x) < 0 && x.tipo === e.tipo && mesmoDom(x); }).slice(0, 5);
    var ch = A.ABERTAS.filter(mesmoDom).slice(0, 4);
    function l(x) { return linha(PAG.eco(x.id), x.nome, x.promotor || '', stEco(A, x)); }
    var onde = e.abrangencia ? (D.ufNomes[e.abrangencia] || e.abrangencia) : (e.ufs || []).length ? e.ufs.join(', ') : 'Não informada';
    var ap = {sim: 'Há aporte financeiro', nao: 'Sem aporte financeiro', 'empresa-paga': 'A empresa paga para participar'}[e.aporte] || 'Aporte sem confirmação na fonte', lido = (APR[e.id] || {}).recurso; if (lido) ap = lido;
    pagina(A, box, 'ecossistema', e.id, q, {
      url: e.url, titulo: e.nome, olho: ROT_ECO[e.tipo] || e.tipo, quem: e.promotor || '', migalha: ROT_ECO[e.tipo] || e.tipo, st: st, tags: lido ? '' : A.natTag(e.nat),
      chamada: aneel ? 'Porta de entrada para projetos de P&D&I' : e.tipo === 'desafio' ? 'O desafio e as condições de participação' : 'A oportunidade e as condições de participação', objetivo: e.resumo,
      fatos: [fato('Prazo', comData ? A.fdata(e.encerramento) : st.rot, comData && !st.longo ? st.rot : '', st.cls === 'urg'), fato(aneel ? 'Histórico na ANEEL' : 'Valor', e.valor || 'Não informado'), fato('Abrangência', onde)],
      itens: [item('quem', 'Quem pode participar', e.publico || 'Não informado'), item('tema', 'Domínios tecnológicos', '', chips((e.dominios || []).map(function (k) { return A.dom(k); }))), item('quanto', 'Recurso', ap)].concat(cpsi ? [item('regra', 'Forma de contratação', 'Contrato Público para Solução Inovadora (CPSI)')] : []),
      nota: e.nota, conferido: e.verificadoEm ? A.fdata(e.verificadoEm) : '', aviso: AVISO, ics: comData && st.k !== 'enc' ? e.encerramento : '',
      crono: crono(A, [['Abertura das inscrições', e.abertura], ['Encerramento das inscrições', comData ? e.encerramento : '']]),
      docs: [doc('Página oficial', e.url), aneel ? atlas('P&D ANEEL', 'Instrumento: regras do programa regulado', '#/instrumentos/aneel-pd') : '', cpsi ? atlas('Compras públicas de inovação', 'Instrumento: CPSI e encomenda tecnológica', '#/instrumentos/compras-publicas') : ''],
      rel: bloco('Do mesmo promotor', mesma.slice(0, 12).map(l)) + bloco('Mesmo tipo e domínio tecnológico', tema.map(l)) + bloco('Chamadas de fomento abertas no mesmo domínio', ch.map(function (c) { return linha('#/radar/' + encodeURIComponent(c.id), c.titulo, c.agenciaNome || '', A.estado(c)); }))
    });
  }

  /* ---------- compras públicas ---------- */
  function limpa(s) { return sem(s).replace(/\s*\(.*\)\s*/g, ' ').trim(); }
  function pgCompra(A, box, x, q) {
    var C = D.compras, st = prazo(A, '', x.encerramento, 'Aberta'), val = typeof x.valorEstimado === 'number' && x.valorEstimado > 0 ? 'R$ ' + x.valorEstimado.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2}) : '';
    var esf = ESF[x.esfera] || x.esfera || '', sig = sem(String(x.titulo).split(':')[0]).trim();
    var comp = ((C.ATLAS_COMPRADORES || {}).entidades || []).filter(function (e) { return !e.aVerificar && e.canalCompras && (limpa(e.nome) === limpa(x.orgao) || (e.sigla && sem(e.sigla) === sig)); })[0];
    var out = C.ATLAS_COMPRAS.itens.filter(function (y) { return y !== x; }), mesmoOrg = out.filter(function (y) { return sem(y.orgao) === sem(x.orgao); });
    var ab = out.filter(function (y) { return mesmoOrg.indexOf(y) < 0 && prazo(A, '', y.encerramento).k !== 'enc'; }).sort(porPrazo);
    var cls = out.filter(function (y) { return mesmoOrg.indexOf(y) < 0 && ab.indexOf(y) < 0 && y.classe === x.classe; }).sort(function (a, b) { return -porPrazo(a, b); }).slice(0, 5);
    function l(y) { return linha(PAG.compra(y.id), y.titulo, (y.orgao || '') + (y.encerramento ? ' · prazo ' + A.fdata(y.encerramento) : ''), prazo(A, '', y.encerramento, 'Aberta')); }
    pagina(A, box, 'compras', x.id, q, {
      url: x.link, titulo: x.titulo, olho: 'Compra pública de tecnologia', quem: x.orgao || '', migalha: x.orgao || '', st: st, tags: x.classe ? '<span class="tag">' + esc(x.classe) + '</span>' : '',
      chamada: 'Objeto da contratação e condições de venda', objetivo: x.objeto,
      fatos: [fato('Prazo da proposta', x.encerramento ? A.fdata(x.encerramento) : 'Sem prazo definido', x.encerramento && !st.longo ? st.rot : '', st.cls === 'urg'), fato('Valor estimado', val || (/sigilos/i.test(x.valor || '') ? 'Sigiloso' : x.valor ? 'Ver o resumo' : 'Não informado')), fato('Onde', x.uf ? (D.ufNomes[x.uf] || x.uf) : 'Não informado', esf)],
      itens: [item('regra', 'Modalidade', x.modalidade), item('quanto', 'Valor', x.valor && x.valor !== val ? x.valor : val), item('acesso', 'Natureza da relação', 'Venda ao poder público, não fomento')],
      nota: x.nota, conferido: x.verificadoEm ? A.fdata(x.verificadoEm) : '', aviso: 'Confirme edital, anexos e horário da sessão no portal oficial antes de enviar proposta.', ics: st.k !== 'enc' ? x.encerramento : '',
      crono: crono(A, [['Abertura', x.abertura], ['Prazo final da proposta', x.encerramento]]),
      docs: [doc('Publicação oficial da compra', x.link), comp ? doc('Canal de compras: ' + (comp.sigla || comp.nome), comp.canalCompras) : '', comp && comp.regulamentoLink ? doc(comp.regulamentoNome || 'Regulamento de compras', comp.regulamentoLink) : '', atlas('Compras públicas de inovação', 'Instrumento: regras e modalidades', '#/instrumentos/compras-publicas')],
      rel: bloco('Do mesmo órgão', mesmoOrg.map(l)) + bloco('Outras oportunidades abertas', ab.map(l)) + bloco('Compras encerradas da mesma classe', cls.map(l))
    });
  }

  /* ---------- internacional ---------- */
  function pgIntl(A, box, id, g, q) {
    var x = g.x, prog = g.tipo === 'programas', vm = /at[ée]\s+(\d{1,2}\/\d{1,2}\/\d{4}|\d{4})/.exec(String(x.vigencia || '')), st = prazo(A, x.abertura, x.encerramento, prog ? 'Sem prazo publicado' : vm ? 'Vigente até ' + vm[1] : 'Em vigor'), I = D.internacional;
    var nome = x.nome_pt || x.programa || x.nome_oficial, orig = x.programa || x.nome_oficial, reg = x.regiao && x.regiao !== 'Nacional' ? x.regiao : '', campo = prog ? 'tipo' : 'categoria';
    function l(y) { var p = !y.nome_oficial; return linha(PAG.intl(y), y.nome_pt || y.programa || y.nome_oficial, y.pais + ' · ' + (p ? 'programa de financiamento' : 'incentivo fiscal') + (y.orgao ? ' · ' + y.orgao : ''), p ? prazo(A, y.abertura, y.encerramento, 'Sem prazo publicado') : null); }
    function vivo(y) { return y !== x && !(y.encerramento && A.dias(y.encerramento) < 0); }
    pagina(A, box, 'internacional', id, q, {
      url: x.url_oficial, titulo: nome, orig: orig !== nome ? orig : '', olho: prog ? 'Programa de financiamento' : 'Incentivo fiscal de P&D', quem: x.orgao || '', migalha: x.pais, st: st, tags: A.natTag(x.nat),
      chamada: prog ? 'O programa e o acesso a partir do Brasil' : 'O incentivo e o acesso a partir do Brasil', objetivo: x.resumo_pt,
      fatos: [fato('País ou bloco', x.pais, reg), fato(prog ? 'Tipo de apoio' : 'Tipo de incentivo', x[campo] || 'Não informado'), fato(prog ? 'Prazo' : 'Situação', x.encerramento ? A.fdata(x.encerramento) : st.rot, x.encerramento && !st.longo ? st.rot : '', st.cls === 'urg')],
      itens: [item('acesso', 'Acesso a partir do Brasil', x.acesso_brasil || 'Não confirmado'), item('quem', 'Quem pode participar', x.quem_pode), item('quanto', prog ? 'Valor' : 'Benefício', x.valor || x.beneficio)],
      regras: tabela([['Como acessar', x.como_acessar], ['Base legal', x.base_legal], ['Vigência', x.vigencia], ['Periodicidade', x.modalidade], ['Setores', (x.setores || []).join(', ')], ['TRL', x.trl ? String(x.trl) : '']]),
      nota: '', conferido: I.conferidoEm || '', aviso: 'As regras mudam a cada orçamento: confirme a vigência na fonte oficial.', ics: x.encerramento && st.k !== 'enc' ? x.encerramento : '',
      crono: crono(A, [['Abertura', x.abertura], ['Encerramento', x.encerramento]]),
      docs: [doc('Página oficial', x.url_oficial), x.url_documento !== x.url_oficial ? doc('Guia ou regulamento', x.url_documento) : ''],
      rel: bloco('No mesmo país ou bloco', I.programas.concat(I.incentivos).filter(function (y) { return vivo(y) && y.pais === x.pais; }).slice(0, 12).map(l)) + bloco(prog ? 'Mesmo tipo de apoio em outros países' : 'Mesmo tipo de incentivo em outros países', I[g.tipo].filter(function (y) { return vivo(y) && y.pais !== x.pais && y[campo] === x[campo]; }).slice(0, 6).map(l))
    });
  }

  /* ---------- rotas: a lista continua como estava; com id, abre a página ---------- */
  function partes(h) { var m = /#\/([^\/?]+)\/?([^?]*)/.exec(h || ''); return m ? {b: m[1], s: decodeURIComponent(m[2])} : {b: '', s: ''}; }
  function ehPag(b, s) { return !!(FIXAS[b] && s && FIXAS[b].indexOf(s) < 0); }
  function hash(u) { return '#' + (String(u).split('#')[1] || ''); }
  /* guarda filtros e posição da lista para o retorno; este ouvinte roda antes do roteador */
  var pos = {};
  window.addEventListener('hashchange', function (e) {
    var o = partes(e.oldURL), n = partes(e.newURL); volta = null;
    if (FIXAS[o.b] && !ehPag(o.b, o.s)) { ultLista[o.b] = hash(e.oldURL); pos[o.b] = window.scrollY; }
    if (ehPag(o.b, o.s) && n.b === o.b && !ehPag(n.b, n.s) && hash(e.newURL) === ultLista[o.b]) volta = pos[o.b];
  });
  ['ecossistema', 'compras', 'internacional'].forEach(function (b) {
    var lista = T[b];
    T[b] = function (A, sub, q, box, mesma) {
      if (!ehPag(b, sub)) {
        var r = lista(A, sub, q, box, mesma);
        if (volta !== null) { var y = volta; volta = null; setTimeout(function () { window.scrollTo(0, y); }, 60); }
        return r;
      }
      var x = b === 'ecossistema' ? ECO[sub] : b === 'compras' ? CP[sub] : INT[sub];
      if (!x) naoAchei(box, b); else if (b === 'ecossistema') pgEco(A, box, x, q); else if (b === 'compras') pgCompra(A, box, x, q); else pgIntl(A, box, sub, x, q);
      if (!mesma) window.scrollTo(0, 0);
    };
  });
})();
