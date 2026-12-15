/* LEXDESK — modelos de minutas. Cada modelo: campos e função que gera o texto. */
function _v(x, ph) { x = (x || '').trim(); return x ? x : '[' + ph + ']'; }
function _linhas(t) { return (t || '').split('\n').map(function (s) { return s.trim(); }).filter(Boolean); }
function _hoje() {
  var m = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  var d = new Date(); return d.getDate() + ' de ' + m[d.getMonth()] + ' de ' + d.getFullYear();
}
function _euros(v) {
  var n = Number(String(v || '').replace(/\./g, '').replace(',', '.'));
  if (!isFinite(n) || !String(v || '').trim()) return '[VALOR]';
  return n.toLocaleString('pt-PT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
}
function _ident(p, pre) {
  var parts = [];
  parts.push(_v(p[pre + 'nome'], 'NOME'));
  if ((p[pre + 'estado'] || '').trim()) parts.push(p[pre + 'estado'].trim());
  if ((p[pre + 'prof'] || '').trim()) parts.push(p[pre + 'prof'].trim());
  parts.push('titular do documento de identificação civil n.º ' + _v(p[pre + 'cc'], 'N.º IDENTIFICAÇÃO CIVIL'));
  parts.push('contribuinte fiscal n.º ' + _v(p[pre + 'nif'], 'NIF'));
  if ((p[pre + 'trab'] || '').trim()) parts.push('com local de trabalho em ' + p[pre + 'trab'].trim());
  parts.push('residente em ' + _v(p[pre + 'morada'], 'MORADA'));
  return parts.join(', ');
}

var MINUTAS = [
  {
    id: 'procuracao', nome: 'Procuração forense', area: 'Geral',
    desc: 'Mandato forense a favor de advogado, com ou sem poderes especiais.',
    base: 'Mandato judicial: arts. 43.º e seguintes do CPC. Os poderes para confessar, desistir ou transigir exigem menção expressa.',
    campos: [
      { k: 'm_nome', l: 'Nome do mandante' }, { k: 'm_estado', l: 'Estado civil', ph: 'solteiro(a)' }, { k: 'm_prof', l: 'Profissão' },
      { k: 'm_cc', l: 'N.º de identificação civil' }, { k: 'm_nif', l: 'NIF' }, { k: 'm_morada', l: 'Morada' },
      { k: 'adv', l: 'Nome do advogado' }, { k: 'ced', l: 'N.º da cédula profissional' }, { k: 'advmorada', l: 'Domicílio profissional' },
      { k: 'especiais', l: 'Incluir poderes especiais para confessar, desistir e transigir', t: 'check' },
      { k: 'local', l: 'Local', ph: 'Porto' }
    ],
    gerar: function (p) {
      return [
        'PROCURAÇÃO', '',
        _ident(p, 'm_') + ', constitui seu bastante procurador o(a) Senhor(a) Dr.(a) ' + _v(p.adv, 'NOME DO ADVOGADO') + ', advogado(a), titular da cédula profissional n.º ' + _v(p.ced, 'CÉDULA') + ', com domicílio profissional em ' + _v(p.advmorada, 'DOMICÍLIO PROFISSIONAL') + ', a quem confere os mais amplos poderes forenses em direito permitidos' + (p.especiais ? ', incluindo os poderes especiais para confessar, desistir e transigir' : '') + '.', '',
        _v(p.local, 'LOCAL') + ', ' + _hoje() + '.', '',
        'O(A) Mandante,', '', '_______________________________'
      ].join('\n');
    }
  },
  {
    id: 'requerimento', nome: 'Requerimento ao processo', area: 'Processo Civil',
    desc: 'Requerimento simples dirigido ao juiz num processo pendente.',
    base: 'Prazo supletivo para requerer: 10 dias (art. 149.º, n.º 1, do CPC).',
    campos: [
      { k: 'tribunal', l: 'Tribunal', ph: 'Tribunal Judicial da Comarca do Porto' }, { k: 'juizo', l: 'Juízo', ph: 'Juízo Local Cível do Porto — Juiz 1' },
      { k: 'proc', l: 'N.º do processo' }, { k: 'parte', l: 'Nome da parte' },
      { k: 'qual', l: 'Qualidade', t: 'select', o: ['Autor', 'Ré', 'Réu', 'Autora', 'Requerente', 'Requerido'] },
      { k: 'corpo', l: 'Exposição (um parágrafo por linha)', t: 'area' },
      { k: 'pedido', l: 'O que se requer', ph: 'a junção aos autos do documento que se anexa' },
      { k: 'local', l: 'Local', ph: 'Porto' }
    ],
    gerar: function (p) {
      var corpo = _linhas(p.corpo);
      var out = ['Exmo.(a) Senhor(a) Juiz(a) de Direito', _v(p.tribunal, 'TRIBUNAL'), _v(p.juizo, 'JUÍZO'), 'Processo n.º ' + _v(p.proc, 'N.º DO PROCESSO'), '',
        _v(p.parte, 'NOME DA PARTE') + ', ' + (p.qual || 'Autor') + ' nos autos à margem referenciados, vem, respeitosamente, expor e requerer a V. Ex.ª o seguinte:', ''];
      if (corpo.length) { corpo.forEach(function (c, i) { out.push((i + 1) + '.º ' + c); }); out.push(''); }
      out.push('Termos em que requer a V. Ex.ª ' + _v(p.pedido, 'PEDIDO') + '.', '', 'Pede deferimento.', '', _v(p.local, 'LOCAL') + ', ' + _hoje() + '.', '', 'O(A) Advogado(a),', '', '_______________________________');
      return out.join('\n');
    }
  },
  {
    id: 'pi', nome: 'Petição inicial', area: 'Processo Civil',
    desc: 'Ação declarativa sob a forma de processo comum, estruturada segundo o art. 552.º do CPC.',
    base: 'Requisitos: art. 552.º do CPC (tribunal e juízo, identificação das partes, domicílio profissional do mandatário, forma do processo, factos essenciais e razões de direito, pedido, valor da causa, prova). Recusa pela secretaria: art. 558.º. Ineptidão: art. 186.º.',
    campos: [
      { k: 'tribunal', l: 'Tribunal', ph: 'Tribunal Judicial da Comarca do Porto' }, { k: 'juizo', l: 'Juízo', ph: 'Juízo Local Cível do Porto' },
      { k: 'a_nome', l: 'Autor — nome' }, { k: 'a_estado', l: 'Autor — estado civil' }, { k: 'a_prof', l: 'Autor — profissão' }, { k: 'a_trab', l: 'Autor — local de trabalho' },
      { k: 'a_cc', l: 'Autor — n.º de identificação civil' }, { k: 'a_nif', l: 'Autor — NIF' }, { k: 'a_morada', l: 'Autor — morada' },
      { k: 'r_nome', l: 'Réu — nome' }, { k: 'r_estado', l: 'Réu — estado civil' }, { k: 'r_prof', l: 'Réu — profissão' }, { k: 'r_trab', l: 'Réu — local de trabalho' },
      { k: 'r_cc', l: 'Réu — n.º de identificação civil' }, { k: 'r_nif', l: 'Réu — NIF' }, { k: 'r_morada', l: 'Réu — morada' },
      { k: 'especie', l: 'Espécie de ação (art. 10.º CPC)', t: 'select', o: ['de condenação', 'de simples apreciação', 'constitutiva'] },
      { k: 'factos', l: 'Factos essenciais (um artigo por linha)', t: 'area' },
      { k: 'direito', l: 'Razões de direito (um artigo por linha)', t: 'area' },
      { k: 'pedido', l: 'Pedido', t: 'area', ph: 'ser o Réu condenado a pagar ao Autor a quantia de 20.000,00 €, acrescida de juros de mora à taxa legal desde a citação até integral pagamento' },
      { k: 'valor', l: 'Valor da causa (€)', ph: '20000' },
      { k: 'docs', l: 'N.º de documentos juntos', ph: '3' },
      { k: 'testemunhas', l: 'Rol de testemunhas (uma por linha)', t: 'area' },
      { k: 'advmorada', l: 'Domicílio profissional do mandatário' },
      { k: 'local', l: 'Local', ph: 'Porto' }
    ],
    gerar: function (p) {
      var factos = _linhas(p.factos), dir = _linhas(p.direito), test = _linhas(p.testemunhas), n = 0;
      var out = ['Exmo.(a) Senhor(a) Juiz(a) de Direito do', _v(p.tribunal, 'TRIBUNAL'), _v(p.juizo, 'JUÍZO'), '',
        _ident(p, 'a_') + ',', '', 'vem propor contra', '', _ident(p, 'r_') + ',', '',
        'AÇÃO DECLARATIVA ' + (p.especie || 'de condenação').toUpperCase() + ', SOB A FORMA DE PROCESSO COMUM,', '',
        'pelos motivos de facto e de direito expostos a seguir:', '', 'I — DOS FACTOS', ''];
      if (factos.length) factos.forEach(function (f) { n++; out.push(n + '.º', f, ''); }); else { n++; out.push(n + '.º', '[EXPOSIÇÃO DOS FACTOS ESSENCIAIS QUE CONSTITUEM A CAUSA DE PEDIR]', ''); }
      out.push('II — DO DIREITO', '');
      if (dir.length) dir.forEach(function (f) { n++; out.push(n + '.º', f, ''); }); else { n++; out.push(n + '.º', '[RAZÕES DE DIREITO QUE SERVEM DE FUNDAMENTO À AÇÃO]', ''); }
      out.push('Nestes termos e nos melhores de direito, que V. Ex.ª doutamente suprirá, deve a presente ação ser julgada procedente, por provada, e, em consequência:', '',
        _v(p.pedido, 'PEDIDO') + '.', '', 'Valor da causa: ' + _euros(p.valor) + '.', '',
        'Junta: ' + (p.docs ? p.docs + ' documento(s), ' : '') + 'procuração forense e comprovativo do pagamento da taxa de justiça.', '', 'PROVA', '', 'Rol de testemunhas:');
      if (test.length) test.forEach(function (t, i) { out.push((i + 1) + '. ' + t); }); else out.push('1. [NOME, PROFISSÃO E MORADA]');
      out.push('', 'Requer-se ainda a produção dos demais meios de prova admitidos em direito.', '', _v(p.local, 'LOCAL') + ', ' + _hoje() + '.', '', 'O(A) Advogado(a),', 'com domicílio profissional em ' + _v(p.advmorada, 'DOMICÍLIO PROFISSIONAL'), '', '_______________________________');
      return out.join('\n');
    }
  },
  {
    id: 'contestacao', nome: 'Contestação (com reconvenção)', area: 'Processo Civil',
    desc: 'Defesa do réu no processo comum: exceções dilatórias, perentórias, impugnação e, se for o caso, reconvenção.',
    base: 'Prazo: 30 dias a contar da citação (art. 569.º, n.º 1, do CPC). Elementos: art. 572.º (exceções especificadas separadamente). Ónus de impugnação: art. 574.º. Concentração da defesa: art. 573.º. Reconvenção: arts. 266.º e 583.º (pedido e valor próprios).',
    campos: [
      { k: 'tribunal', l: 'Tribunal e juízo', ph: 'Tribunal Judicial da Comarca do Porto — Juízo Local Cível do Porto' }, { k: 'proc', l: 'N.º do processo' },
      { k: 'reu', l: 'Nome do Réu' }, { k: 'autor', l: 'Nome do Autor' },
      { k: 'excecoes', l: 'Exceções dilatórias (um artigo por linha; vazio se não houver)', t: 'area', ph: 'O Réu é casado e o locado é a casa de morada de família…' },
      { k: 'perentorias', l: 'Exceções perentórias (um artigo por linha; vazio se não houver)', t: 'area' },
      { k: 'impugnacao', l: 'Defesa por impugnação (um artigo por linha)', t: 'area' },
      { k: 'reconv', l: 'Reconvenção — fundamentos (um artigo por linha; vazio se não houver)', t: 'area' },
      { k: 'reconvped', l: 'Pedido reconvencional', ph: 'ser o Autor condenado a pagar ao Réu a quantia de 8.000,00 €, acrescida de juros' },
      { k: 'reconvval', l: 'Valor da reconvenção (€)' },
      { k: 'testemunhas', l: 'Rol de testemunhas (uma por linha)', t: 'area' },
      { k: 'local', l: 'Local', ph: 'Porto' }
    ],
    gerar: function (p) {
      var dil = _linhas(p.excecoes), per = _linhas(p.perentorias), imp = _linhas(p.impugnacao), rec = _linhas(p.reconv), test = _linhas(p.testemunhas), n = 0, cap = 0, R = ['I', 'II', 'III', 'IV', 'V'];
      var out = ['Exmo.(a) Senhor(a) Juiz(a) de Direito', _v(p.tribunal, 'TRIBUNAL E JUÍZO'), 'Processo n.º ' + _v(p.proc, 'N.º DO PROCESSO'), '',
        _v(p.reu, 'RÉU') + ', Réu nos autos de ação declarativa, sob a forma de processo comum, que lhe move ' + _v(p.autor, 'AUTOR') + ', tendo sido citado para o efeito, vem apresentar a sua', '',
        'CONTESTAÇÃO' + (rec.length ? ' E RECONVENÇÃO' : '') + ',', '', 'pelos motivos de facto e de direito expostos a seguir:', ''];
      var bloco = function (tit, l) { out.push(R[cap++] + ' — ' + tit, ''); l.forEach(function (f) { n++; out.push(n + '.º', f, ''); }); };
      if (dil.length) bloco('POR EXCEÇÃO DILATÓRIA', dil);
      if (per.length) bloco('POR EXCEÇÃO PERENTÓRIA', per);
      bloco('POR IMPUGNAÇÃO', imp.length ? imp : ['[POSIÇÃO DEFINIDA SOBRE CADA FACTO ALEGADO PELO AUTOR: ACEITA, NEGA OU DESCONHECE, COM A VERSÃO DO RÉU]']);
      if (rec.length) bloco('RECONVENÇÃO', rec);
      out.push('Termos em que, e nos melhores de direito que V. Ex.ª doutamente suprirá:', '');
      var al = 'abcdefgh'.split(''), k = 0;
      if (dil.length) out.push(al[k++] + ') Deve a exceção dilatória ser julgada procedente e o Réu absolvido da instância;', '', 'Caso assim não se entenda,', '');
      if (per.length) out.push(al[k++] + ') Deve a exceção perentória ser julgada procedente, absolvendo-se o Réu do pedido, total ou parcialmente;', '');
      out.push(al[k++] + ') Deve, em qualquer caso, a ação ser julgada improcedente, por não provada, absolvendo-se o Réu do pedido;', '');
      if (rec.length) out.push(al[k++] + ') Deve a reconvenção ser julgada procedente e, em consequência, ' + _v(p.reconvped, 'PEDIDO RECONVENCIONAL') + '.', '', 'Valor da reconvenção: ' + _euros(p.reconvval) + '.', '');
      out.push('Junta: procuração forense e comprovativo do pagamento da taxa de justiça.', '', 'PROVA', '', 'Rol de testemunhas (a notificar):');
      if (test.length) test.forEach(function (t, i) { out.push((i + 1) + '. ' + t); }); else out.push('1. [NOME, PROFISSÃO E MORADA]');
      out.push('', _v(p.local, 'LOCAL') + ', ' + _hoje() + '.', '', 'O(A) Advogado(a),', '', '_______________________________');
      return out.join('\n');
    }
  }
];

/* LEXDESK — minutas de prática judiciária: resposta às exceções, acusações e pedido de indemnização civil (modelos originais) */
(function () {
  if (typeof MINUTAS === 'undefined') return;
  var art = function (l, out, n) { l.forEach(function (f) { n.v++; out.push(n.v + '.º', f, ''); }); };
  var rol = function (l, out, vazio) { if (l.length) l.forEach(function (t, i) { out.push((i + 1) + '. ' + t); }); else out.push('1. ' + (vazio || '[NOME, PROFISSÃO E MORADA]')); };

  MINUTAS.push({
    id: 'resposta', nome: 'Resposta às exceções / Réplica', area: 'Processo Civil',
    desc: 'Tomada de posição do autor sobre as exceções e os factos novos da contestação; réplica quando houve reconvenção.',
    base: 'Réplica só para a defesa contra a reconvenção ou nas ações de simples apreciação negativa (art. 584.º do CPC), em 30 dias (art. 585.º). Resposta às exceções: audiência prévia ou início da audiência final (art. 3.º, n.º 4), salvo convite do juiz (arts. 6.º e 547.º). Alteração do requerimento probatório: art. 552.º, n.º 6. Depoimento de parte com factos discriminados: art. 452.º, n.º 2.',
    campos: [
      { k: 'tribunal', l: 'Tribunal e juízo' }, { k: 'proc', l: 'N.º do processo' }, { k: 'autor', l: 'Nome do Autor' },
      { k: 'tipo', l: 'Peça', t: 'select', o: ['Resposta à matéria de exceção', 'Réplica (defesa contra a reconvenção)'] },
      { k: 'corpo', l: 'Resposta às exceções / factos novos (um artigo por linha)', t: 'area' },
      { k: 'reconv', l: 'Defesa contra a reconvenção (um artigo por linha; só na réplica)', t: 'area' },
      { k: 'dep', l: 'Depoimento de parte do Réu — factos (ex.: artigos 8.º a 11.º da petição)', ph: 'artigos 8.º a 11.º da petição e 5.º a 9.º desta peça' },
      { k: 'testemunhas', l: 'Testemunhas a aditar (uma por linha)', t: 'area' }, { k: 'docs', l: 'N.º de documentos juntos' },
      { k: 'local', l: 'Local', ph: 'Porto' }
    ],
    gerar: function (p) {
      var rep = /^Réplica/.test(p.tipo || ''), c = _linhas(p.corpo), r = _linhas(p.reconv), t = _linhas(p.testemunhas), n = { v: 0 };
      var out = ['Exmo.(a) Senhor(a) Juiz(a) de Direito', _v(p.tribunal, 'TRIBUNAL E JUÍZO'), 'Processo n.º ' + _v(p.proc, 'N.º DO PROCESSO'), '',
        _v(p.autor, 'AUTOR') + ', Autor nos autos à margem identificados, ' + (rep ? 'notificado da contestação com reconvenção, vem apresentar a sua' : 'notificado para o efeito, vem apresentar a sua'), '',
        (rep ? 'RÉPLICA' : 'RESPOSTA À MATÉRIA DE EXCEÇÃO') + ',', '', 'nos termos e com os fundamentos seguintes:', ''];
      out.push('I — ' + (rep ? 'DA MATÉRIA DE EXCEÇÃO E DOS FACTOS NOVOS' : 'DAS EXCEÇÕES DEDUZIDAS PELO RÉU'), '');
      art(c.length ? c : ['[POSIÇÃO SOBRE CADA EXCEÇÃO E SOBRE OS FACTOS NOVOS ALEGADOS PELO RÉU, COM A VERSÃO DO AUTOR]'], out, n);
      if (rep) { out.push('II — DA RECONVENÇÃO', ''); art(r.length ? r : ['[IMPUGNAÇÃO DOS FUNDAMENTOS DO PEDIDO RECONVENCIONAL E EXCEÇÕES QUE LHE SEJAM OPONÍVEIS]'], out, n); }
      out.push('Termos em que devem as exceções deduzidas ser julgadas improcedentes' + (rep ? ' e a reconvenção julgada improcedente, por não provada, absolvendo-se o Autor do pedido reconvencional' : '') + ', prosseguindo a ação os seus termos.', '');
      out.push('ALTERAÇÃO DO REQUERIMENTO PROBATÓRIO (art. 552.º, n.º 6, do CPC)', '');
      if ((p.dep || '').trim()) out.push('— Depoimento de parte do Réu, sobre a matéria dos ' + p.dep.trim() + '.');
      if (t.length) { out.push('— Aditamento ao rol de testemunhas (a notificar):'); rol(t, out); }
      if ((p.docs || '').trim()) out.push('— Prova documental: ' + p.docs.trim() + ' documento(s).');
      if (!(p.dep || '').trim() && !t.length && !(p.docs || '').trim()) out.push('— [NOVOS MEIOS DE PROVA, SE OS HOUVER]');
      out.push('', _v(p.local, 'LOCAL') + ', ' + _hoje() + '.', '', 'O(A) Advogado(a),', '', '_______________________________');
      return out.join('\n');
    }
  });

  MINUTAS.push({
    id: 'acusacao_mp', nome: 'Acusação do Ministério Público', area: 'Processo Penal',
    desc: 'Despacho de acusação no fim do inquérito, com os requisitos do art. 283.º, n.º 3, do CPP (modelo de estudo).',
    base: 'Indícios suficientes: art. 283.º, n.os 1 e 2, do CPP. Conteúdo, sob pena de nulidade: art. 283.º, n.º 3 (identificação, factos por artigos, circunstâncias da pena, normas, prova com até 20 testemunhas). Tribunal: arts. 14.º e 16.º do CPP.',
    campos: [
      { k: 'diap', l: 'DIAP / Secção', ph: 'DIAP de Aveiro — 1.ª Secção' }, { k: 'proc', l: 'N.º do inquérito' },
      { k: 'trib', l: 'Tribunal de julgamento', t: 'select', o: ['tribunal singular', 'tribunal coletivo', 'tribunal do júri'] },
      { k: 'arg', l: 'Identificação do arguido (nome, filiação, nascimento, naturalidade, profissão, residência)', t: 'area' },
      { k: 'factos', l: 'Factos (um artigo por linha: tempo, lugar, modo)', t: 'area' },
      { k: 'dolo', l: 'Incluir o parágrafo do elemento subjetivo (dolo e consciência da ilicitude)', t: 'check' },
      { k: 'crime', l: 'Qualificação jurídica', ph: 'um crime de falsificação de documento, previsto e punido pelo art. 256.º, n.os 1, al. e), e 3, do Código Penal' },
      { k: 'test', l: 'Prova testemunhal (uma por linha)', t: 'area' }, { k: 'doc', l: 'Prova documental (uma por linha)', t: 'area' }, { k: 'per', l: 'Prova pericial (uma por linha)', t: 'area' },
      { k: 'coacao', l: 'Medida de coação', ph: 'O arguido aguarda os ulteriores termos do processo sujeito a termo de identidade e residência.' },
      { k: 'perda', l: 'Requerimento de perda (opcional)', ph: 'Requer-se que o documento apreendido seja declarado perdido a favor do Estado.' },
      { k: 'local', l: 'Local', ph: 'Aveiro' }
    ],
    gerar: function (p) {
      var f = _linhas(p.factos), out = [_v(p.diap, 'DIAP'), 'Inquérito n.º ' + _v(p.proc, 'N.º DO INQUÉRITO'), '', 'Declaro encerrado o inquérito.', '',
        'O Ministério Público acusa, para julgamento em processo comum e com intervenção do ' + (p.trib || 'tribunal singular') + ':', '', _v(p.arg, 'IDENTIFICAÇÃO COMPLETA DO ARGUIDO'), '', 'porquanto:', ''], n = { v: 0 };
      art(f.length ? f : ['[NO DIA …, PELAS … HORAS, EM …, O ARGUIDO …]'], out, n);
      if (p.dolo) { n.v++; out.push(n.v + '.º', 'O arguido agiu de forma livre, deliberada e consciente, querendo realizar os factos descritos e ciente de que tal conduta é proibida e criminalmente punida.', ''); }
      out.push('Praticou, assim, o arguido, como autor material e de forma consumada, ' + _v(p.crime, 'CRIME E NORMAS APLICÁVEIS') + '.', '', 'PROVA:', '');
      var b = function (tit, l) { var x = _linhas(l); if (!x.length) return; out.push(tit); x.forEach(function (y) { out.push('— ' + y); }); out.push(''); };
      b('Testemunhal:', p.test); b('Documental:', p.doc); b('Pericial:', p.per);
      if (!_linhas(p.test).length && !_linhas(p.doc).length && !_linhas(p.per).length) out.push('[INDICAÇÃO DAS PROVAS, COM REMISSÃO PARA AS FOLHAS DOS AUTOS]', '');
      out.push('MEDIDAS DE COAÇÃO:', _v(p.coacao, 'O arguido aguarda os ulteriores termos do processo sujeito a termo de identidade e residência'), '');
      if ((p.perda || '').trim()) out.push(p.perda.trim(), '');
      out.push('Notifique o arguido, o defensor, o assistente e os lesados, estes para os efeitos do art. 77.º do CPP.', '', _v(p.local, 'LOCAL') + ', ' + _hoje() + '.', '', 'O(A) Procurador(a) da República,', '', '_______________________________');
      return out.join('\n');
    }
  });

  MINUTAS.push({
    id: 'acusacao_assistente', nome: 'Acusação do assistente', area: 'Processo Penal',
    desc: 'Acusação do assistente nos crimes públicos e semipúblicos, por adesão ou com desenvolvimento dos factos.',
    base: 'Prazo: 10 dias após a notificação da acusação do Ministério Público (art. 284.º, n.º 1, do CPP). Pode limitar-se a mera adesão e só indica provas novas (art. 284.º, n.º 2). Sem alteração substancial dos factos (art. 1.º, al. f)). Pedido civil na acusação ou no mesmo prazo (art. 77.º, n.º 1).',
    campos: [
      { k: 'trib', l: 'Tribunal / DIAP', ph: 'Tribunal Judicial da Comarca de Lisboa — DIAP de Lisboa' }, { k: 'proc', l: 'N.º do processo' },
      { k: 'ass', l: 'Nome do assistente' }, { k: 'arg', l: 'Nome do arguido' },
      { k: 'modo', l: 'Modalidade', t: 'select', o: ['Adesão à acusação do Ministério Público', 'Acusação com desenvolvimento dos factos'] },
      { k: 'factos', l: 'Factos acrescentados ou desenvolvidos (um artigo por linha)', t: 'area' },
      { k: 'crime', l: 'Crime', ph: 'um crime de furto, previsto e punido pelo art. 203.º, n.º 1, do Código Penal' },
      { k: 'test', l: 'Provas novas — testemunhas (uma por linha)', t: 'area' },
      { k: 'pic', l: 'Deduz pedido de indemnização civil em requerimento autónomo, no mesmo prazo', t: 'check' },
      { k: 'local', l: 'Local', ph: 'Lisboa' }
    ],
    gerar: function (p) {
      var ad = /^Adesão/.test(p.modo || 'Adesão'), f = _linhas(p.factos), n = { v: 0 };
      var out = ['Exmo.(a) Senhor(a) Juiz(a) de Direito', _v(p.trib, 'TRIBUNAL'), 'Processo n.º ' + _v(p.proc, 'N.º DO PROCESSO'), '',
        _v(p.ass, 'ASSISTENTE') + ', assistente nos autos à margem referenciados, notificado(a) da acusação do Ministério Público, deduz, nos termos do art. 284.º do Código de Processo Penal, a sua', '', 'ACUSAÇÃO', '', 'contra ' + _v(p.arg, 'ARGUIDO') + ', melhor identificado(a) nos autos, nos termos seguintes:', ''];
      if (ad) out.push('1.º', 'O(A) assistente adere integralmente à acusação deduzida pelo Ministério Público, cujos factos, qualificação jurídica e prova aqui se dão por reproduzidos (art. 284.º, n.º 2, al. a), do CPP).', '');
      else { out.push('1.º', 'Dá-se por reproduzida a factualidade constante da acusação do Ministério Público.', ''); n.v = 1; art(f.length ? f : ['[FACTOS DESENVOLVIDOS OU ACRESCENTADOS, SEM ALTERAÇÃO SUBSTANCIAL]'], out, n); }
      out.push('Termos em que deve a presente acusação ser recebida e o(a) arguido(a) julgado(a) em processo comum e, a final, condenado(a) como autor(a) material de ' + _v(p.crime, 'CRIME E NORMAS') + '.', '');
      var t = _linhas(p.test); out.push('PROVA (para além da indicada na acusação do Ministério Público):'); if (t.length) rol(t, out); else out.push('— Nenhuma prova adicional.');
      if (p.pic) out.push('', 'Mais informa que deduz, em requerimento autónomo apresentado no mesmo prazo, pedido de indemnização civil (art. 77.º, n.º 1, do CPP).');
      out.push('', _v(p.local, 'LOCAL') + ', ' + _hoje() + '.', '', 'O(A) Advogado(a),', '', '_______________________________');
      return out.join('\n');
    }
  });

  MINUTAS.push({
    id: 'acusacao_particular', nome: 'Acusação particular (injúria / difamação)', area: 'Processo Penal',
    desc: 'Acusação do assistente nos crimes particulares, com requerimento de julgamento e, se quiser, pedido de indemnização civil.',
    base: 'Crimes particulares: art. 188.º do CP; art. 50.º do CPP. Prazo: 10 dias após a notificação do Ministério Público (art. 285.º, n.º 1, do CPP), ou nos três dias úteis seguintes com multa (art. 107.º-A). Requisitos do art. 283.º, n.º 3, por remissão do art. 285.º, n.º 3. Pedido civil: art. 77.º, n.º 1.',
    campos: [
      { k: 'diap', l: 'DIAP', ph: 'DIAP de Aveiro' }, { k: 'proc', l: 'N.º do inquérito' },
      { k: 'ass', l: 'Nome do assistente' }, { k: 'arg', l: 'Nome do arguido' },
      { k: 'crime', l: 'Crime', t: 'select', o: ['injúria (art. 181.º do CP)', 'difamação (art. 180.º do CP)', 'injúria e difamação (arts. 180.º e 181.º do CP)'] },
      { k: 'agr', l: 'Agravação por publicidade e/ou calúnia (art. 183.º, n.º 1, do CP)', t: 'check' },
      { k: 'factos', l: 'Factos: data, hora, local, presentes e expressões exatas (um artigo por linha)', t: 'area' },
      { k: 'test', l: 'Testemunhas (uma por linha)', t: 'area' }, { k: 'docs', l: 'Documentos (uma por linha)', t: 'area' },
      { k: 'pic', l: 'Deduzir também pedido de indemnização civil', t: 'check' },
      { k: 'danos', l: 'Danos não patrimoniais (um artigo por linha)', t: 'area' }, { k: 'valor', l: 'Indemnização pedida (€)' },
      { k: 'local', l: 'Local', ph: 'Aveiro' }
    ],
    gerar: function (p) {
      var f = _linhas(p.factos), n = { v: 0 }, cr = p.crime || 'injúria (art. 181.º do CP)';
      var out = ['Ex.mo(a) Sr.(a) Procurador(a) da República', _v(p.diap, 'DIAP'), 'Inquérito n.º ' + _v(p.proc, 'N.º DO INQUÉRITO'), '',
        _v(p.ass, 'ASSISTENTE') + ', assistente nos autos à margem identificados, notificado(a) ao abrigo do n.º 1 do art. 285.º do Código de Processo Penal, deduz', '', 'ACUSAÇÃO PARTICULAR' + (p.pic ? '' : ', REQUERENDO JULGAMENTO,'), (p.pic ? 'E PEDIDO DE INDEMNIZAÇÃO CIVIL' : ''), '',
        'contra ' + _v(p.arg, 'ARGUIDO') + ', melhor identificado(a) nos autos, para julgamento em processo comum e com intervenção do tribunal singular, nos termos seguintes:', '', 'I — DOS FACTOS', ''];
      art(f.length ? f : ['No dia [DATA], pelas [HORA], em [LOCAL], na presença de [PESSOAS PRESENTES], o(a) arguido(a), dirigindo-se ao(à) assistente, disse-lhe em voz alta: «[EXPRESSÕES EXATAS]».'], out, n);
      n.v++; out.push(n.v + '.º', 'O(A) arguido(a) atuou livre e conscientemente, com a intenção de atingir a honra e a consideração do(a) assistente, ciente de que tal conduta é proibida e criminalmente punida.', '');
      out.push('II — DO DIREITO', ''); n.v++;
      out.push(n.v + '.º', 'Praticou, assim, o(a) arguido(a), como autor(a) material e de forma consumada, ' + (/e difama/.test(cr) ? 'um crime de injúria e um crime de difamação' : 'um crime de ' + cr.split(' (')[0]) + ', previsto(s) e punido(s) pelo(s) ' + cr.replace(/^[^(]*\(|\)$/g, '') + (p.agr ? ', agravado(s) nos termos do art. 183.º, n.º 1, do mesmo Código' : '') + '.', '');
      if (p.pic) {
        out.push('III — DO PEDIDO DE INDEMNIZAÇÃO CIVIL', '', (n.v + 1) + '.º', 'Dá-se por reproduzida a matéria de facto supra alegada.', ''); n.v++;
        art(_linhas(p.danos).length ? _linhas(p.danos) : ['[DESCRIÇÃO CONCRETA DOS DANOS NÃO PATRIMONIAIS: SOFRIMENTO, VEXAME, PERTURBAÇÃO NA VIDA PESSOAL, FAMILIAR E PROFISSIONAL]'], out, n);
        n.v++; out.push(n.v + '.º', 'Tais danos, pela sua gravidade, merecem a tutela do direito e devem ser compensados pelo(a) demandado(a) (artigos 483.º e 496.º do CC).', '');
      }
      out.push('Termos em que requer que a presente acusação seja recebida, designando-se data para julgamento, e que o(a) arguido(a) seja, a final, condenado(a) pela prática do(s) crime(s) imputado(s)' + (p.pic ? ' e no pagamento ao(à) demandante da quantia de ' + _euros(p.valor) + ', a título de danos não patrimoniais, acrescida de juros de mora à taxa legal desde a notificação até integral pagamento' : '') + '.', '');
      out.push('PROVA', '', 'Declarações do(a) assistente.', '', 'Testemunhas (a notificar):'); rol(_linhas(p.test), out);
      var d = _linhas(p.docs); if (d.length) { out.push('', 'Documental:'); d.forEach(function (x) { out.push('— ' + x); }); }
      out.push('', 'Junta: comprovativo do pagamento da taxa de justiça e duplicados legais.', '', _v(p.local, 'LOCAL') + ', ' + _hoje() + '.', '', 'O(A) Advogado(a),', '', '_______________________________');
      return out.filter(function (x, i, l) { return !(x === '' && l[i - 1] === ''); }).join('\n');
    }
  });

  MINUTAS.push({
    id: 'pic', nome: 'Pedido de indemnização civil', area: 'Processo Penal',
    desc: 'Pedido do lesado no processo penal: danos patrimoniais discriminados, danos não patrimoniais e juros.',
    base: 'Princípio de adesão: art. 71.º do CPP (exceções: art. 72.º). Lesado: art. 74.º. Prazo: na acusação ou no seu prazo, pelo assistente; 20 dias, pelo lesado notificado (art. 77.º). Provas com o articulado; até 10 ou 5 testemunhas (art. 79.º). Danos: arts. 483.º, 496.º e 562.º e seguintes do CC.',
    campos: [
      { k: 'trib', l: 'Tribunal / DIAP' }, { k: 'proc', l: 'N.º do processo' },
      { k: 'dem', l: 'Demandante (lesado)' }, { k: 'qual', l: 'Qualidade', t: 'select', o: ['assistente', 'lesado'] }, { k: 'reu', l: 'Demandado(s)' },
      { k: 'arts', l: 'Artigos da acusação que se dão por reproduzidos', ph: '1.º a 9.º' },
      { k: 'patr', l: 'Danos patrimoniais — «descrição; valor» (um por linha)', t: 'area', ph: 'Óculos partidos; 350\nConsultas médicas; 120' },
      { k: 'npatr', l: 'Danos não patrimoniais (um artigo por linha)', t: 'area' }, { k: 'npv', l: 'Valor pedido por danos não patrimoniais (€)' },
      { k: 'test', l: 'Testemunhas (uma por linha)', t: 'area' }, { k: 'local', l: 'Local', ph: 'Porto' }
    ],
    gerar: function (p) {
      var pt = _linhas(p.patr).map(function (l) { var x = l.split(';'); return { d: x[0].trim(), v: Number(String(x[1] || '').replace(/\./g, '').replace(',', '.')) || 0 }; }), tp = pt.reduce(function (s, x) { return s + x.v; }, 0), npv = Number(String(p.npv || '').replace(/\./g, '').replace(',', '.')) || 0, n = { v: 0 };
      var out = ['Exmo.(a) Senhor(a) Juiz(a) de Direito', _v(p.trib, 'TRIBUNAL'), 'Processo n.º ' + _v(p.proc, 'N.º DO PROCESSO'), '',
        _v(p.dem, 'DEMANDANTE') + ', ' + (p.qual || 'assistente') + ' nos autos à margem identificados, vem, nos termos dos arts. 71.º e 77.º do Código de Processo Penal, deduzir', '', 'PEDIDO DE INDEMNIZAÇÃO CIVIL', '', 'contra ' + _v(p.reu, 'DEMANDADO'), '', 'nos termos e com os fundamentos seguintes:', '', 'I — DOS FACTOS', ''];
      art(['Dá-se aqui por integralmente reproduzida a matéria de facto constante dos artigos ' + _v(p.arts, 'ARTIGOS') + ' da acusação.', 'Em consequência direta e necessária da conduta do(a) demandado(a), o(a) demandante sofreu os danos que seguem.'], out, n);
      out.push('II — DOS DANOS PATRIMONIAIS', '');
      if (pt.length) { pt.forEach(function (x) { n.v++; out.push(n.v + '.º', x.d + ', no valor de ' + _euros(String(x.v).replace('.', ',')) + '.', ''); }); n.v++; out.push(n.v + '.º', 'Os danos patrimoniais ascendem, assim, a ' + _euros(String(tp).replace('.', ',')) + '.', ''); }
      else art(['[DANOS PATRIMONIAIS DISCRIMINADOS, COM O VALOR DE CADA UM E O DOCUMENTO QUE O PROVA]'], out, n);
      out.push('III — DOS DANOS NÃO PATRIMONIAIS', '');
      art(_linhas(p.npatr).length ? _linhas(p.npatr) : ['[FACTOS CONCRETOS QUE MOSTRAM O SOFRIMENTO, O VEXAME E A PERTURBAÇÃO DA VIDA DO(A) DEMANDANTE]'], out, n);
      n.v++; out.push(n.v + '.º', 'Tais danos, pela sua gravidade, merecem a tutela do direito (art. 496.º, n.º 1, do Código Civil), sendo adequada a compensação de ' + _euros(p.npv) + '.', '');
      out.push('IV — DO DIREITO', ''); n.v++;
      out.push(n.v + '.º', 'O(A) demandado(a) atuou de forma ilícita e culposa, constituindo-se na obrigação de indemnizar todos os danos causados (arts. 483.º, 562.º e 566.º do Código Civil).', '');
      out.push('Termos em que deve o presente pedido ser julgado procedente e o(a) demandado(a) condenado(a) a pagar ao(à) demandante a quantia global de ' + (tp + npv ? _euros(String(tp + npv).replace('.', ',')) : '[VALOR]') + ', acrescida de juros de mora à taxa legal desde a notificação deste pedido até integral pagamento.', '',
        'Valor do pedido: ' + (tp + npv ? _euros(String(tp + npv).replace('.', ',')) : '[VALOR]') + '.', '', 'PROVA', '', 'Testemunhas (a notificar):');
      rol(_linhas(p.test), out); out.push('', 'Documental: os documentos que se juntam.', '', _v(p.local, 'LOCAL') + ', ' + _hoje() + '.', '', 'O(A) Advogado(a),', '', '_______________________________');
      return out.join('\n');
    }
  });
})();

/* LEXDESK — minutas para a prática profissional: cobrança, execução, cautelares, recursos, penal e cartas (modelos originais) */
(function () {
  if (typeof MINUTAS === 'undefined') return;
  var A = function (l, out, n, vazio) { (l.length ? l : [vazio]).forEach(function (f) { n.v++; out.push(n.v + '.º', f, ''); }); };
  var L = function (l, out, vazio) { if (l.length) l.forEach(function (t, i) { out.push((i + 1) + '. ' + t); }); else out.push('1. ' + (vazio || '[NOME, PROFISSÃO E MORADA]')); };
  var fecho = function (p, out, quem) { out.push('', _v(p.local, 'LOCAL') + ', ' + _hoje() + '.', '', quem || 'O(A) Advogado(a),', '', '_______________________________'); return out.join('\n'); };
  var cab = function (p, juiz) { var c = [juiz === false ? 'Ex.mo(a) Sr.(a) Procurador(a) da República' : 'Exmo.(a) Senhor(a) Juiz(a) de Direito', _v(p.tribunal, 'TRIBUNAL E JUÍZO')]; if ((p.proc || '').trim()) c.push('Processo n.º ' + p.proc.trim()); c.push(''); return c; };
  var T = { k: 'tribunal', l: 'Tribunal e juízo' }, P = { k: 'proc', l: 'N.º do processo' }, LOC = { k: 'local', l: 'Local' };
  var ident = function (pre, quem) { return [{ k: pre + 'nome', l: quem + ' — nome' }, { k: pre + 'estado', l: quem + ' — estado civil' }, { k: pre + 'prof', l: quem + ' — profissão' }, { k: pre + 'cc', l: quem + ' — n.º de identificação civil' }, { k: pre + 'nif', l: quem + ' — NIF' }, { k: pre + 'morada', l: quem + ' — morada ou sede' }]; };

  /* ===== COBRANÇA E EXECUÇÃO ===== */
  MINUTAS.push({
    id: 'injuncao', nome: 'Requerimento de injunção (guião)', area: 'Cobrança e execução',
    desc: 'Dados e exposição dos factos para o formulário de injunção: obrigações contratuais até 15 000 € ou transações comerciais.',
    base: 'Regime anexo ao DL n.º 269/98: obrigações pecuniárias emergentes de contratos até 15 000 € e, sem limite, transações comerciais (DL n.º 62/2013). Requisitos do requerimento: art. 10.º do regime anexo. Oposição: 15 dias. Sem oposição, aposição de fórmula executória; execução em processo sumário (art. 550.º, n.º 2, al. b), do CPC).',
    campos: ident('a_', 'Requerente').concat(ident('r_', 'Requerido')).concat([
      { k: 'contrato', l: 'Contrato (tipo e data)', ph: 'contrato de prestação de serviços de 3 de março de 2026' },
      { k: 'factos', l: 'Exposição sucinta dos factos (uma frase por linha)', t: 'area' },
      { k: 'capital', l: 'Capital em dívida (€)' }, { k: 'juros', l: 'Juros de mora vencidos (€)' }, { k: 'outras', l: 'Outras quantias (€, ex.: indemnização do DL n.º 62/2013)' },
      { k: 'taxa', l: 'Taxa de juro aplicada', ph: 'taxa supletiva comercial em vigor' },
      { k: 'tc', l: 'Trata-se de transação comercial (DL n.º 62/2013)', t: 'check' },
      { k: 'tribunal', l: 'Tribunal competente se houver oposição', ph: 'Juízo Local Cível do Porto' },
      { k: 'distrib', l: 'Pretende a distribuição como ação se a notificação se frustrar', t: 'check' }, LOC]),
    gerar: function (p) {
      var f = _linhas(p.factos), num = function (x) { return Number(String(x || '').replace(/\./g, '').replace(',', '.')) || 0; }, tot = num(p.capital) + num(p.juros) + num(p.outras);
      var out = ['REQUERIMENTO DE INJUNÇÃO — DADOS PARA O FORMULÁRIO', '', 'REQUERENTE: ' + _ident(p, 'a_') + '.', '', 'REQUERIDO: ' + _ident(p, 'r_') + '.', '', 'NATUREZA: ' + (p.tc ? 'transação comercial (DL n.º 62/2013).' : 'obrigação pecuniária emergente de contrato de valor não superior a 15 000 €.'), '', 'EXPOSIÇÃO SUCINTA DOS FACTOS:'];
      (f.length ? f : ['No âmbito de ' + _v(p.contrato, 'CONTRATO') + ', o requerente forneceu/prestou [BENS OU SERVIÇOS] ao requerido.', 'O preço, no valor de [VALOR], venceu-se em [DATA], sem que o requerido o tenha pago, apesar de interpelado.']).forEach(function (x, i) { out.push((i + 1) + '. ' + x); });
      out.push('', 'PEDIDO:', '— Capital: ' + _euros(p.capital), '— Juros de mora vencidos (' + _v(p.taxa, 'TAXA') + '): ' + _euros(p.juros), '— Outras quantias: ' + _euros(p.outras || '0'), '— Total: ' + (tot ? _euros(String(tot).replace('.', ',')) : '[TOTAL]'), '— Juros vincendos até integral pagamento.', '',
        'TRIBUNAL COMPETENTE EM CASO DE OPOSIÇÃO: ' + _v(p.tribunal, 'TRIBUNAL'), 'DISTRIBUIÇÃO SE FRUSTRADA A NOTIFICAÇÃO: ' + (p.distrib ? 'Sim' : 'Não'), '', 'Nota: o requerimento é apresentado por via eletrónica no Balcão Nacional de Injunções, com o pagamento da taxa de justiça (Tabela II do RCP).');
      return fecho(p, out);
    }
  });

  MINUTAS.push({
    id: 'req_exec', nome: 'Requerimento executivo', area: 'Cobrança e execução',
    desc: 'Execução para pagamento de quantia certa com base em sentença, injunção com fórmula executória ou título extrajudicial.',
    base: 'Requerimento executivo: art. 724.º do CPC. Títulos executivos: art. 703.º. Forma sumária ou ordinária: art. 550.º. Juros de mora abrangidos pelo título: art. 703.º, n.º 2.',
    campos: [T].concat(ident('a_', 'Exequente')).concat(ident('r_', 'Executado')).concat([
      { k: 'titulo', l: 'Título executivo', t: 'select', o: ['sentença condenatória', 'requerimento de injunção com fórmula executória', 'documento autenticado que importa reconhecimento de obrigação', 'título de crédito (letra, livrança ou cheque)'] },
      { k: 'forma', l: 'Forma do processo', t: 'select', o: ['sumária', 'ordinária'] },
      { k: 'factos', l: 'Factos que fundamentam o pedido, se não constarem do título (um por linha)', t: 'area' },
      { k: 'capital', l: 'Capital (€)' }, { k: 'juros', l: 'Juros vencidos (€)' },
      { k: 'bens', l: 'Bens que indica à penhora (um por linha)', t: 'area', ph: 'Saldo de contas bancárias\nVencimento auferido junto de…' },
      { k: 'ae', l: 'Agente de execução designado' }, LOC]),
    gerar: function (p) {
      var n = { v: 0 }, num = function (x) { return Number(String(x || '').replace(/\./g, '').replace(',', '.')) || 0; }, tot = num(p.capital) + num(p.juros);
      var out = cab(p).concat([_ident(p, 'a_') + ',', '', 'vem instaurar', '', 'EXECUÇÃO PARA PAGAMENTO DE QUANTIA CERTA, SOB A FORMA ' + (p.forma || 'sumária').toUpperCase() + ',', '', 'contra ' + _ident(p, 'r_') + ',', '', 'com os fundamentos seguintes:', '']);
      A(['O exequente é titular de ' + (p.titulo || 'sentença condenatória') + ', que se junta e constitui título executivo (art. 703.º do CPC).'].concat(_linhas(p.factos)).concat(['A obrigação é certa, exigível e líquida, ascendendo o capital a ' + _euros(p.capital) + ' e os juros de mora vencidos a ' + _euros(p.juros) + '.', 'O executado não pagou, apesar de interpelado para o efeito.']), out, n, '');
      out.push('PEDIDO: pagamento de ' + (tot ? _euros(String(tot).replace('.', ',')) : '[TOTAL]') + ', acrescido dos juros vincendos à taxa legal até integral pagamento e das custas.', '', 'BENS À PENHORA:');
      var b = _linhas(p.bens); if (b.length) b.forEach(function (x) { out.push('— ' + x); }); else out.push('— [BENS CONHECIDOS DO EXECUTADO, COM AS INDICAÇÕES NECESSÁRIAS]');
      out.push('', 'AGENTE DE EXECUÇÃO: ' + _v(p.ae, 'NOME E N.º DE CÉDULA'), '', 'Valor: ' + (tot ? _euros(String(tot).replace('.', ',')) : '[VALOR]') + '.', '', 'Junta: título executivo, procuração forense e comprovativo do pagamento da taxa de justiça.');
      return fecho(p, out);
    }
  });

  MINUTAS.push({
    id: 'embargos', nome: 'Embargos de executado', area: 'Cobrança e execução',
    desc: 'Oposição à execução, por apenso, com os fundamentos admitidos para o tipo de título.',
    base: 'Prazo: 20 dias a contar da citação (art. 728.º, n.º 1, do CPC). Fundamentos: sentença (art. 729.º), injunção com fórmula executória (art. 857.º), outros títulos (art. 731.º: qualquer defesa admissível no processo de declaração). Indeferimento liminar e contestação do exequente em 20 dias: art. 732.º.',
    campos: [T, P, { k: 'exec', l: 'Nome do executado (embargante)' }, { k: 'exeq', l: 'Nome do exequente (embargado)' },
      { k: 'titulo', l: 'Título da execução', t: 'select', o: ['sentença', 'requerimento de injunção com fórmula executória', 'outro título (documento ou título de crédito)'] },
      { k: 'fund', l: 'Fundamentos da oposição (um artigo por linha)', t: 'area', ph: 'A obrigação exequenda foi integralmente paga em…' },
      { k: 'susp', l: 'Requerer a suspensão da execução mediante caução', t: 'check' },
      { k: 'testemunhas', l: 'Rol de testemunhas (uma por linha)', t: 'area' }, LOC],
    gerar: function (p) {
      var n = { v: 0 }, out = cab(p).concat([_v(p.exec, 'EXECUTADO') + ', executado nos autos de execução que lhe move ' + _v(p.exeq, 'EXEQUENTE') + ', citado para o efeito, deduz', '', 'OPOSIÇÃO À EXECUÇÃO MEDIANTE EMBARGOS DE EXECUTADO,', '', 'a autuar por apenso, pelos motivos seguintes:', '']);
      A(_linhas(p.fund), out, n, '[FUNDAMENTOS ADMITIDOS PARA O TÍTULO: ' + (/^senten/.test(p.titulo || 'senten') ? 'ART. 729.º DO CPC' : /injun/.test(p.titulo || '') ? 'ARTS. 857.º E 729.º DO CPC' : 'ART. 731.º DO CPC — QUALQUER DEFESA ADMISSÍVEL NA AÇÃO DECLARATIVA') + ']');
      out.push('Termos em que devem os embargos ser recebidos e julgados procedentes, declarando-se extinta a execução' + (p.susp ? ', requerendo-se desde já a suspensão da execução mediante a prestação de caução' : '') + '.', '', 'Junta: procuração forense e comprovativo do pagamento da taxa de justiça.', '', 'Rol de testemunhas:');
      L(_linhas(p.testemunhas), out); return fecho(p, out);
    }
  });

  MINUTAS.push({
    id: 'cautelar', nome: 'Procedimento cautelar (comum ou arresto)', area: 'Cobrança e execução',
    desc: 'Requerimento inicial de providência cautelar não especificada ou de arresto, com prova sumária.',
    base: 'Providência comum: fundado receio de lesão grave e dificilmente reparável (art. 362.º do CPC); prova sumária e justificação do receio com a petição (art. 365.º); contraditório, salvo risco para a eficácia (art. 366.º). Arresto: justificado receio de perda da garantia patrimonial (art. 391.º); factos que tornam provável o crédito e relação dos bens (art. 392.º).',
    campos: [T].concat(ident('a_', 'Requerente')).concat(ident('r_', 'Requerido')).concat([
      { k: 'tipo', l: 'Providência', t: 'select', o: ['providência cautelar não especificada', 'arresto'] },
      { k: 'direito', l: 'O direito (ou o crédito) do requerente — factos (um por linha)', t: 'area' },
      { k: 'receio', l: 'O receio de lesão (ou de perda da garantia patrimonial) — factos (um por linha)', t: 'area' },
      { k: 'medida', l: 'Providência concreta pedida / bens a arrestar', t: 'area' },
      { k: 'semaudiencia', l: 'Requerer o decretamento sem audição prévia do requerido', t: 'check' },
      { k: 'valor', l: 'Valor (€)' }, { k: 'testemunhas', l: 'Testemunhas (uma por linha)', t: 'area' }, LOC]),
    gerar: function (p) {
      var arr = /arresto/.test(p.tipo || ''), n = { v: 0 }, out = cab(p).concat([_ident(p, 'a_') + ',', '', 'vem requerer', '', (arr ? 'ARRESTO' : 'PROCEDIMENTO CAUTELAR COMUM') + ',', '', 'contra ' + _ident(p, 'r_') + ',', '', 'com os fundamentos seguintes:', '', 'I — ' + (arr ? 'DO CRÉDITO' : 'DO DIREITO AMEAÇADO'), '']);
      A(_linhas(p.direito), out, n, arr ? '[FACTOS QUE TORNAM PROVÁVEL A EXISTÊNCIA DO CRÉDITO]' : '[FACTOS QUE MOSTRAM A EXISTÊNCIA PROVÁVEL DO DIREITO]');
      out.push('II — ' + (arr ? 'DO JUSTIFICADO RECEIO DE PERDA DA GARANTIA PATRIMONIAL' : 'DO FUNDADO RECEIO DE LESÃO GRAVE E DIFICILMENTE REPARÁVEL'), '');
      A(_linhas(p.receio), out, n, '[FACTOS CONCRETOS QUE JUSTIFICAM O RECEIO: ALIENAÇÃO DE BENS, OCULTAÇÃO, DANO IMINENTE]');
      out.push('III — DO DIREITO', ''); n.v++;
      out.push(n.v + '.º', arr ? 'Verificam-se os pressupostos do arresto: probabilidade do crédito e justificado receio de perda da garantia patrimonial (arts. 391.º e 392.º do CPC; art. 619.º do CC).' : 'Verificam-se os pressupostos da providência: probabilidade séria do direito, fundado receio de lesão grave e dificilmente reparável e adequação da medida requerida (arts. 362.º e 368.º do CPC).', '');
      if (p.semaudiencia) { n.v++; out.push(n.v + '.º', 'A audição prévia do requerido poria em risco sério o fim e a eficácia da providência, pelo que se requer que seja decretada sem a sua audição (art. 366.º, n.º 1, do CPC).', ''); }
      out.push('Termos em que requer que seja decretada a seguinte providência:', _v(p.medida, arr ? 'ARRESTO DOS BENS RELACIONADOS, COM AS INDICAÇÕES NECESSÁRIAS À DILIGÊNCIA' : 'PROVIDÊNCIA CONCRETA'), '', 'Valor: ' + _euros(p.valor) + '.', '', 'Prova: documentos juntos e testemunhas, a apresentar:'); L(_linhas(p.testemunhas), out);
      out.push('', 'Junta: documentos, procuração forense e comprovativo do pagamento da taxa de justiça.'); return fecho(p, out);
    }
  });

  MINUTAS.push({
    id: 'recurso_civil', nome: 'Alegações de recurso (apelação)', area: 'Recursos',
    desc: 'Requerimento de interposição e alegações com conclusões; impugnação da matéria de facto, se a houver.',
    base: 'Prazo: 30 dias (15 nos processos urgentes e nas apelações do art. 644.º, n.º 2) a contar da notificação (art. 638.º, n.º 1, do CPC), com acréscimo de 10 dias se se reapreciar prova gravada (n.º 7). Conclusões: art. 639.º. Impugnação da matéria de facto, sob pena de rejeição: art. 640.º.',
    campos: [T, P, { k: 'rec', l: 'Recorrente' }, { k: 'qual', l: 'Qualidade', t: 'select', o: ['Autor', 'Réu'] }, { k: 'decisao', l: 'Decisão recorrida', ph: 'sentença de 10 de novembro de 2026' },
      { k: 'efeito', l: 'Efeito pretendido', t: 'select', o: ['devolutivo', 'suspensivo (mediante caução)'] },
      { k: 'factos', l: 'Impugnação da matéria de facto: pontos, provas e passagens da gravação (um por linha; vazio se não houver)', t: 'area' },
      { k: 'direito', l: 'Alegações de direito (um parágrafo por linha)', t: 'area' },
      { k: 'concl', l: 'Conclusões (uma por linha)', t: 'area' },
      { k: 'pedido', l: 'O que se pede ao tribunal superior', ph: 'revogar a sentença recorrida e substituí-la por outra que julgue a ação procedente' }, LOC],
    gerar: function (p) {
      var f = _linhas(p.factos), d = _linhas(p.direito), c = _linhas(p.concl);
      var out = cab(p).concat([_v(p.rec, 'RECORRENTE') + ', ' + (p.qual || 'Autor') + ' nos autos, não se conformando com a ' + _v(p.decisao, 'DECISÃO') + ', vem dela interpor recurso de APELAÇÃO para o Tribunal da Relação, com subida imediata, nos próprios autos e efeito ' + (p.efeito || 'devolutivo') + ', juntando as respetivas alegações.', '', 'Junta: alegações e comprovativo do pagamento da taxa de justiça.', '', '— — —', '', 'ALEGAÇÕES', '', 'Venerandos Juízes Desembargadores,', '']);
      if (f.length) { out.push('I — DA IMPUGNAÇÃO DA MATÉRIA DE FACTO (art. 640.º do CPC)', ''); f.forEach(function (x) { out.push('— ' + x); }); out.push(''); }
      out.push((f.length ? 'II' : 'I') + ' — DO DIREITO', ''); (d.length ? d : ['[ERRO DE JULGAMENTO, NORMAS VIOLADAS E INTERPRETAÇÃO DEFENDIDA]']).forEach(function (x) { out.push(x, ''); });
      out.push('CONCLUSÕES', ''); (c.length ? c : ['[SÍNTESE DOS FUNDAMENTOS: NORMAS VIOLADAS, SENTIDO EM QUE DEVIAM SER APLICADAS]']).forEach(function (x, i) { out.push(String.fromCharCode(65 + (i % 26)) + (i >= 26 ? Math.floor(i / 26) : '') + ') ' + x); });
      out.push('', 'Termos em que deve o recurso ser julgado procedente e, em consequência, ' + _v(p.pedido, 'PEDIDO') + '.', '', 'Assim se fará JUSTIÇA.'); return fecho(p, out);
    }
  });

  /* ===== PROCESSO PENAL ===== */
  MINUTAS.push({
    id: 'queixa', nome: 'Queixa-crime', area: 'Processo Penal',
    desc: 'Queixa ao Ministério Público, com declaração de que pretende constituir-se assistente.',
    base: 'Legitimidade e forma: arts. 49.º e 246.º do CPP. Prazo: 6 meses a contar do conhecimento do facto e dos autores (art. 115.º, n.º 1, do CP). Declaração de constituição de assistente na denúncia: art. 246.º, n.º 4, do CPP. Nos crimes particulares, a constituição de assistente é obrigatória (art. 50.º).',
    campos: [{ k: 'tribunal', l: 'DIAP / Procuradoria', ph: 'DIAP de Braga' }].concat(ident('a_', 'Queixoso')).concat([{ k: 'denunciado', l: 'Denunciado (nome e elementos conhecidos)', ph: 'desconhecido' },
      { k: 'factos', l: 'Factos (um por linha: data, hora, local, o que aconteceu)', t: 'area' }, { k: 'crime', l: 'Crime(s) que entende verificar-se', ph: 'ameaça (art. 153.º do CP)' },
      { k: 'assist', l: 'Declara que pretende constituir-se assistente', t: 'check' }, { k: 'pic', l: 'Declara que pretende deduzir pedido de indemnização civil', t: 'check' },
      { k: 'testemunhas', l: 'Testemunhas (uma por linha)', t: 'area' }, { k: 'docs', l: 'Documentos juntos (uma por linha)', t: 'area' }, LOC]),
    gerar: function (p) {
      var n = { v: 0 }, out = ['Ex.mo(a) Sr.(a) Procurador(a) da República', _v(p.tribunal, 'DIAP'), '', _ident(p, 'a_') + ',', '', 'vem apresentar', '', 'QUEIXA-CRIME', '', 'contra ' + _v(p.denunciado, 'DENUNCIADO') + ', pelos factos seguintes:', ''];
      A(_linhas(p.factos), out, n, '[NO DIA …, PELAS … HORAS, EM …, O DENUNCIADO …]');
      out.push('Tais factos são suscetíveis de integrar a prática de ' + _v(p.crime, 'CRIME') + ', pelo que se requer a instauração do respetivo procedimento criminal.', '');
      if (p.assist) out.push('O(A) queixoso(a) declara que pretende constituir-se assistente (art. 246.º, n.º 4, do CPP).');
      if (p.pic) out.push('Mais declara que pretende deduzir pedido de indemnização civil (art. 75.º, n.º 2, do CPP).');
      out.push('', 'Prova testemunhal:'); L(_linhas(p.testemunhas), out);
      var d = _linhas(p.docs); if (d.length) { out.push('', 'Documentos:'); d.forEach(function (x) { out.push('— ' + x); }); }
      return fecho(p, out, p.assist ? 'O(A) Queixoso(a) / O(A) Advogado(a),' : 'O(A) Queixoso(a),');
    }
  });

  MINUTAS.push({
    id: 'req_assistente', nome: 'Requerimento de constituição de assistente', area: 'Processo Penal',
    desc: 'Pedido de admissão como assistente, com indicação da legitimidade e do momento processual.',
    base: 'Quem pode ser assistente: art. 68.º, n.º 1, do CPP. Momento: art. 68.º, n.º 3 (até 5 dias antes do debate instrutório ou do julgamento; no prazo dos arts. 284.º e 287.º, n.º 1, al. b); no prazo de recurso). Representação por advogado: art. 70.º. Taxa de justiça: art. 519.º.',
    campos: [T, P, { k: 'nome', l: 'Nome do requerente' }, { k: 'leg', l: 'Fundamento da legitimidade', t: 'select', o: ['ofendido, titular dos interesses protegidos pela incriminação (art. 68.º, n.º 1, al. a))', 'pessoa de cuja queixa ou acusação particular depende o procedimento (art. 68.º, n.º 1, al. b))', 'familiar do ofendido falecido (art. 68.º, n.º 1, al. c))'] },
      { k: 'fim', l: 'Finalidade imediata (opcional)', ph: 'deduzir acusação nos termos do art. 284.º do CPP' }, LOC],
    gerar: function (p) {
      var out = cab(p).concat([_v(p.nome, 'REQUERENTE') + ', nos autos à margem referenciados, vem requerer a sua admissão a intervir como', '', 'ASSISTENTE,', '', 'nos termos seguintes:', '', '1.º', 'O(A) requerente tem legitimidade, na qualidade de ' + (p.leg || 'ofendido(a)') + '.', '', '2.º', 'O requerimento é tempestivo, nos termos do art. 68.º, n.º 3, do CPP' + ((p.fim || '').trim() ? ', visando ' + p.fim.trim() : '') + '.', '', '3.º', 'Está representado(a) por advogado, conforme procuração que se junta (art. 70.º do CPP), e junta o comprovativo do pagamento da taxa de justiça devida (art. 519.º).', '', 'Termos em que requer a V. Ex.ª que, ouvidos o Ministério Público e o arguido, seja admitido(a) a intervir nos autos como assistente.', '', 'Pede deferimento.']);
      return fecho(p, out);
    }
  });

  MINUTAS.push({
    id: 'rai', nome: 'Requerimento de abertura de instrução', area: 'Processo Penal',
    desc: 'Pelo arguido (contra a acusação) ou pelo assistente (contra o arquivamento), com atos de instrução e prova.',
    base: 'Prazo: 20 dias a contar da notificação da acusação ou do arquivamento (art. 287.º, n.º 1, do CPP). Conteúdo: razões de facto e de direito, atos de instrução, meios de prova e factos a provar; até 20 testemunhas (n.º 2). O requerimento do assistente deve narrar os factos e indicar as normas, como uma acusação (art. 283.º, n.º 3, als. b) e d), por remissão do n.º 2).',
    campos: [{ k: 'tribunal', l: 'Juízo de instrução criminal' }, P, { k: 'nome', l: 'Requerente' }, { k: 'qual', l: 'Qualidade', t: 'select', o: ['arguido', 'assistente'] },
      { k: 'contra', l: 'Decisão contra a qual reage', ph: 'despacho de acusação de 4 de novembro de 2026' },
      { k: 'razoes', l: 'Razões de facto e de direito da discordância (um artigo por linha)', t: 'area' },
      { k: 'factos', l: 'Só o assistente: factos imputados ao arguido (um artigo por linha)', t: 'area' }, { k: 'normas', l: 'Só o assistente: crime e normas aplicáveis' },
      { k: 'atos', l: 'Atos de instrução requeridos (um por linha)', t: 'area', ph: 'Inquirição das testemunhas abaixo indicadas\nJunção de documentos' },
      { k: 'testemunhas', l: 'Testemunhas (até 20; uma por linha)', t: 'area' }, LOC],
    gerar: function (p) {
      var ass = (p.qual || 'arguido') === 'assistente', n = { v: 0 };
      var out = ['Exmo.(a) Senhor(a) Juiz(a) de Instrução Criminal', _v(p.tribunal, 'JUÍZO DE INSTRUÇÃO CRIMINAL'), 'Processo n.º ' + _v(p.proc, 'N.º DO PROCESSO'), '', _v(p.nome, 'REQUERENTE') + ', ' + (p.qual || 'arguido') + ' nos autos, notificado(a) do ' + _v(p.contra, 'DESPACHO') + ' e com ele não se conformando, vem requerer a', '', 'ABERTURA DA INSTRUÇÃO,', '', 'nos termos do art. 287.º do Código de Processo Penal e com os fundamentos seguintes:', '', 'I — DAS RAZÕES DE DISCORDÂNCIA', ''];
      A(_linhas(p.razoes), out, n, ass ? '[POR QUE RAZÃO OS INDÍCIOS RECOLHIDOS IMPUNHAM A ACUSAÇÃO]' : '[POR QUE RAZÃO OS INDÍCIOS NÃO SÃO SUFICIENTES OU OS FACTOS NÃO CONSTITUEM CRIME]');
      if (ass) { out.push('II — DOS FACTOS IMPUTADOS AO ARGUIDO', ''); A(_linhas(p.factos), out, n, '[NARRAÇÃO, POR ARTIGOS, DOS FACTOS COM TEMPO, LUGAR E MODO, E DO ELEMENTO SUBJETIVO]'); n.v++; out.push(n.v + '.º', 'Com tal conduta, praticou o arguido ' + _v(p.normas, 'CRIME E NORMAS APLICÁVEIS') + '.', ''); }
      out.push((ass ? 'III' : 'II') + ' — DOS ATOS DE INSTRUÇÃO E DA PROVA', ''); var at = _linhas(p.atos); (at.length ? at : ['[ATOS DE INSTRUÇÃO E FACTOS QUE COM ELES SE PRETENDE PROVAR]']).forEach(function (x) { out.push('— ' + x); });
      out.push('', 'Testemunhas:'); L(_linhas(p.testemunhas), out);
      out.push('', 'Termos em que requer a abertura da instrução e, a final, a prolação de despacho de ' + (ass ? 'pronúncia do arguido pelos factos e crime acima descritos' : 'não pronúncia do arguido') + '.'); return fecho(p, out);
    }
  });

  MINUTAS.push({
    id: 'contestacao_penal', nome: 'Contestação criminal e rol de testemunhas', area: 'Processo Penal',
    desc: 'Defesa escrita do arguido antes do julgamento, com indicação da prova.',
    base: 'Prazo: 20 dias a contar da notificação do despacho para apresentação de contestação (arts. 311.º-A e 311.º-B, n.º 1, do CPP). Deduzida por artigos e acompanhada da prova, aplicando-se o art. 283.º, n.º 3, al. e) (até 20 testemunhas).',
    campos: [T, P, { k: 'arg', l: 'Nome do arguido' }, { k: 'defesa', l: 'Defesa (um artigo por linha)', t: 'area', ph: 'O arguido não se encontrava no local à hora indicada…' },
      { k: 'abono', l: 'Factos sobre a personalidade e condições de vida (um por linha)', t: 'area' },
      { k: 'testemunhas', l: 'Testemunhas de factos (uma por linha)', t: 'area' }, { k: 'abonatorias', l: 'Testemunhas abonatórias (até 5; uma por linha)', t: 'area' }, LOC],
    gerar: function (p) {
      var n = { v: 0 }, out = cab(p).concat([_v(p.arg, 'ARGUIDO') + ', arguido nos autos à margem identificados, notificado para o efeito, vem apresentar a sua', '', 'CONTESTAÇÃO,', '', 'nos termos seguintes:', '']);
      A(_linhas(p.defesa), out, n, 'O arguido oferece o merecimento dos autos, reservando a sua defesa para a audiência de julgamento.');
      var ab = _linhas(p.abono); if (ab.length) { out.push('DAS CONDIÇÕES PESSOAIS DO ARGUIDO', ''); A(ab, out, n, ''); }
      out.push('Termos em que deve o arguido ser absolvido do crime de que vem acusado.', '', 'PROVA', '', 'Testemunhas (a notificar):'); L(_linhas(p.testemunhas), out);
      var abt = _linhas(p.abonatorias); if (abt.length) { out.push('', 'Testemunhas que depõem apenas sobre a personalidade e o caráter do arguido:'); L(abt, out); }
      return fecho(p, out, 'O(A) Defensor(a),');
    }
  });

  MINUTAS.push({
    id: 'recurso_penal', nome: 'Motivação de recurso penal', area: 'Recursos',
    desc: 'Requerimento de interposição com motivação e conclusões, incluindo impugnação da matéria de facto.',
    base: 'Prazo: 30 dias a contar da notificação ou do depósito da sentença (art. 411.º, n.º 1, do CPP); o requerimento é sempre motivado (n.º 3). Motivação e conclusões: art. 412.º, n.os 1 e 2. Matéria de facto: pontos, provas e passagens da gravação (n.os 3 e 4).',
    campos: [T, P, { k: 'rec', l: 'Recorrente' }, { k: 'qual', l: 'Qualidade', t: 'select', o: ['arguido', 'assistente'] }, { k: 'decisao', l: 'Decisão recorrida' },
      { k: 'factos', l: 'Matéria de facto: pontos, provas e passagens (um por linha; vazio se não houver)', t: 'area' },
      { k: 'direito', l: 'Motivação de direito (um parágrafo por linha)', t: 'area' }, { k: 'concl', l: 'Conclusões (uma por linha)', t: 'area' },
      { k: 'pedido', l: 'Pedido', ph: 'revogar a sentença e absolver o arguido' }, LOC],
    gerar: function (p) {
      var f = _linhas(p.factos), d = _linhas(p.direito), c = _linhas(p.concl);
      var out = cab(p).concat([_v(p.rec, 'RECORRENTE') + ', ' + (p.qual || 'arguido') + ' nos autos, não se conformando com a ' + _v(p.decisao, 'DECISÃO') + ', vem dela interpor recurso para o Tribunal da Relação, com a motivação seguinte.', '', '— — —', '', 'MOTIVAÇÃO', '', 'Venerandos Juízes Desembargadores,', '']);
      if (f.length) { out.push('I — DA MATÉRIA DE FACTO (art. 412.º, n.os 3 e 4, do CPP)', ''); f.forEach(function (x) { out.push('— ' + x); }); out.push(''); }
      out.push((f.length ? 'II' : 'I') + ' — DO DIREITO', ''); (d.length ? d : ['[ERRO DE DIREITO, NORMAS VIOLADAS E INTERPRETAÇÃO DEFENDIDA]']).forEach(function (x) { out.push(x, ''); });
      out.push('CONCLUSÕES', ''); (c.length ? c : ['[NORMAS VIOLADAS; SENTIDO EM QUE FORAM INTERPRETADAS E SENTIDO EM QUE O DEVIAM TER SIDO]']).forEach(function (x, i) { out.push((i + 1) + '. ' + x); });
      out.push('', 'Termos em que deve o recurso ser julgado procedente e, em consequência, ' + _v(p.pedido, 'PEDIDO') + '.'); return fecho(p, out, p.qual === 'arguido' ? 'O(A) Defensor(a),' : 'O(A) Advogado(a),');
    }
  });

  /* ===== CARTAS E COMUNICAÇÕES ===== */
  MINUTAS.push({
    id: 'carta_interpelacao', nome: 'Carta de interpelação (constituição em mora)', area: 'Cartas e comunicações',
    desc: 'Interpelação extrajudicial para pagamento, com prazo admonitório opcional.',
    base: 'Constituição em mora por interpelação: art. 805.º, n.º 1, do CC. Juros de mora: art. 806.º. Prazo admonitório: decorrido sem cumprimento, a obrigação considera-se definitivamente não cumprida (art. 808.º, n.º 1). Enviar por carta registada com aviso de receção.',
    campos: [{ k: 'remet', l: 'Remetente (cliente)' }, { k: 'dest', l: 'Destinatário' }, { k: 'destmorada', l: 'Morada do destinatário' },
      { k: 'origem', l: 'Origem da dívida', ph: 'fatura n.º 123, de 2 de setembro de 2026, relativa a serviços de consultoria' }, { k: 'valor', l: 'Valor em dívida (€)' },
      { k: 'prazo', l: 'Prazo para pagar (dias)', ph: '8' }, { k: 'iban', l: 'IBAN para pagamento' },
      { k: 'adm', l: 'Prazo admonitório: o não pagamento leva à resolução do contrato (art. 808.º do CC)', t: 'check' },
      { k: 'mand', l: 'Enviada pelo advogado, em representação do cliente', t: 'check' }, LOC],
    gerar: function (p) {
      var out = [_v(p.dest, 'DESTINATÁRIO'), _v(p.destmorada, 'MORADA'), '', 'Carta registada com aviso de receção', '', _v(p.local, 'LOCAL') + ', ' + _hoje(), '', 'Assunto: Interpelação para pagamento', '', 'Ex.mo(a) Senhor(a),', '',
        (p.mand ? 'Na qualidade de mandatário(a) de ' + _v(p.remet, 'CLIENTE') + ', e em sua representação, ' : '') + 'vimos interpelar V. Ex.ª para o pagamento da quantia de ' + _euros(p.valor) + ', referente a ' + _v(p.origem, 'ORIGEM DA DÍVIDA') + ', que se encontra vencida e por pagar.', '',
        'Solicitamos que o pagamento seja efetuado no prazo de ' + _v(p.prazo, 'N.º') + ' dias a contar da receção desta carta, por transferência para o IBAN ' + _v(p.iban, 'IBAN') + '.', '',
        'A partir da receção da presente interpelação, V. Ex.ª fica constituído(a) em mora, sendo devidos juros à taxa legal até integral pagamento (arts. 805.º e 806.º do Código Civil).', ''];
      if (p.adm) out.push('Mais se comunica que, decorrido aquele prazo sem pagamento, a obrigação se considerará definitivamente incumprida, para todos os efeitos do art. 808.º do Código Civil, com a consequente resolução do contrato.', '');
      out.push('Na falta de pagamento, serão desencadeados os meios judiciais adequados à cobrança do crédito, com os inerentes encargos.', '', 'Com os melhores cumprimentos,', '', '_______________________________', p.mand ? _v(p.adv, 'ADVOGADO(A)') + ((p.ced || '').trim() ? ', cédula profissional n.º ' + p.ced.trim() : '') : _v(p.remet, 'REMETENTE'));
      return out.join('\n');
    }
  });

  MINUTAS.push({
    id: 'carta_resolucao', nome: 'Carta de resolução de contrato', area: 'Cartas e comunicações',
    desc: 'Declaração de resolução por incumprimento definitivo ou perda de interesse, com pedido de restituição.',
    base: 'Resolução fundada na lei ou em convenção (art. 432.º do CC), por declaração à outra parte (art. 436.º, n.º 1). Incumprimento definitivo: impossibilidade culposa (art. 801.º, n.º 2), perda objetiva do interesse ou prazo admonitório (art. 808.º). Efeitos restitutivos: arts. 433.º e 289.º.',
    campos: [{ k: 'remet', l: 'Remetente' }, { k: 'dest', l: 'Destinatário' }, { k: 'destmorada', l: 'Morada do destinatário' },
      { k: 'contrato', l: 'Contrato', ph: 'contrato de empreitada celebrado em 5 de maio de 2026' },
      { k: 'fund', l: 'Fundamento', t: 'select', o: ['decurso do prazo admonitório fixado (art. 808.º do CC)', 'perda objetiva do interesse na prestação (art. 808.º do CC)', 'cláusula resolutiva expressa do contrato', 'impossibilidade culposa da prestação (art. 801.º do CC)'] },
      { k: 'factos', l: 'Factos do incumprimento (um por linha)', t: 'area' }, { k: 'rest', l: 'O que se pede que seja restituído', ph: 'a quantia de 5.000,00 € paga a título de adiantamento' },
      { k: 'prazo', l: 'Prazo para restituir (dias)', ph: '10' }, LOC],
    gerar: function (p) {
      var f = _linhas(p.factos), out = [_v(p.dest, 'DESTINATÁRIO'), _v(p.destmorada, 'MORADA'), '', 'Carta registada com aviso de receção', '', _v(p.local, 'LOCAL') + ', ' + _hoje(), '', 'Assunto: Resolução do ' + _v(p.contrato, 'CONTRATO'), '', 'Ex.mo(a) Senhor(a),', ''];
      (f.length ? f : ['[DESCRIÇÃO DO INCUMPRIMENTO: O QUE DEVIA SER FEITO, ATÉ QUANDO, E O QUE NÃO FOI FEITO]']).forEach(function (x) { out.push(x, ''); });
      out.push('Verificando-se o fundamento de ' + (p.fund || 'decurso do prazo admonitório fixado (art. 808.º do CC)') + ', comunico, nos termos do art. 436.º, n.º 1, do Código Civil, a RESOLUÇÃO do ' + _v(p.contrato, 'CONTRATO') + ', com efeitos a partir da receção desta carta.', '',
        'Em consequência, solicito a restituição de ' + _v(p.rest, 'PRESTAÇÕES A RESTITUIR') + ' no prazo de ' + _v(p.prazo, 'N.º') + ' dias, sem prejuízo da indemnização pelos danos sofridos.', '', 'Com os melhores cumprimentos,', '', '_______________________________', _v(p.remet, 'REMETENTE'));
      return out.join('\n');
    }
  });

  MINUTAS.push({
    id: 'carta_arrendamento', nome: 'Comunicação ao arrendatário', area: 'Cartas e comunicações',
    desc: 'Resolução por falta de pagamento de rendas ou oposição à renovação do contrato pelo senhorio.',
    base: 'Resolução por mora igual ou superior a três meses (art. 1083.º, n.º 3, do CC), por comunicação ao arrendatário (art. 1084.º, n.º 2); fica sem efeito se este puser fim à mora num mês, uma única vez por contrato (n.os 3 e 4). Esta comunicação faz-se por notificação judicial avulsa ou contacto pessoal de advogado, solicitador ou agente de execução (art. 9.º, n.º 7, da Lei n.º 6/2006, NRAU). Oposição à renovação: antecedência do art. 1097.º do CC, por carta registada com aviso de receção.',
    campos: [{ k: 'senh', l: 'Senhorio' }, { k: 'arr', l: 'Arrendatário' }, { k: 'imovel', l: 'Imóvel arrendado' }, { k: 'data', l: 'Data e prazo do contrato', ph: 'contrato de 1 de janeiro de 2022, pelo prazo de cinco anos' },
      { k: 'tipo', l: 'Comunicação', t: 'select', o: ['Resolução por falta de pagamento de rendas', 'Oposição à renovação pelo senhorio'] },
      { k: 'rendas', l: 'Rendas em dívida (meses e valores)', ph: 'setembro, outubro e novembro de 2026, de 650,00 € cada' }, { k: 'total', l: 'Total em dívida (€)' },
      { k: 'termo', l: 'Data do termo do contrato (oposição à renovação)' }, { k: 'entrega', l: 'Prazo para entrega do locado' }, LOC],
    gerar: function (p) {
      var res = /^Resolu/.test(p.tipo || 'Resolu'), out = [_v(p.arr, 'ARRENDATÁRIO'), _v(p.imovel, 'IMÓVEL'), '', res ? '(Comunicação a efetuar por notificação judicial avulsa ou contacto pessoal de advogado, solicitador ou agente de execução)' : 'Carta registada com aviso de receção', '', _v(p.local, 'LOCAL') + ', ' + _hoje(), '', 'Assunto: ' + (res ? 'Resolução do contrato de arrendamento por falta de pagamento de rendas' : 'Oposição à renovação do contrato de arrendamento'), '', 'Ex.mo(a) Senhor(a),', ''];
      if (res) out.push('Na qualidade de senhorio do imóvel acima identificado, objeto do ' + _v(p.data, 'CONTRATO') + ', comunico que se encontram por pagar as rendas de ' + _v(p.rendas, 'MESES E VALORES') + ', no total de ' + _euros(p.total) + ', numa mora igual ou superior a três meses.', '',
        'Nos termos dos arts. 1083.º, n.º 3, e 1084.º, n.º 2, do Código Civil, declaro RESOLVIDO o contrato de arrendamento, devendo o locado ser entregue livre de pessoas e bens até ' + _v(p.entrega, 'DATA') + '.', '',
        'Mais informo que a resolução fica sem efeito se, no prazo de um mês, puser fim à mora, pagando as rendas em dívida (art. 1084.º, n.º 3, do Código Civil).');
      else out.push('Na qualidade de senhorio do imóvel acima identificado, objeto do ' + _v(p.data, 'CONTRATO') + ', comunico, nos termos do art. 1097.º do Código Civil, a minha oposição à renovação do contrato, que cessa assim no seu termo, em ' + _v(p.termo, 'DATA DO TERMO') + '.', '',
        'Nessa data, o locado deverá ser entregue livre de pessoas e bens e no estado em que foi recebido, ressalvadas as deteriorações inerentes a uma prudente utilização.');
      out.push('', 'Com os melhores cumprimentos,', '', '_______________________________', _v(p.senh, 'SENHORIO'));
      return out.join('\n');
    }
  });
})();

/* LEXDESK — minutas profissionais, lote 2: trabalho, família e sucessões, contratos e sociedades (modelos originais) */
(function () {
  if (typeof MINUTAS === 'undefined') return;
  var LOC = { k: 'local', l: 'Local' };
  var ident = function (pre, quem) { return [{ k: pre + 'nome', l: quem + ' — nome ou firma' }, { k: pre + 'estado', l: quem + ' — estado civil (se pessoa singular)' }, { k: pre + 'prof', l: quem + ' — profissão (se pessoa singular)' }, { k: pre + 'cc', l: quem + ' — n.º de identificação civil ou de matrícula' }, { k: pre + 'nif', l: quem + ' — NIF / NIPC' }, { k: pre + 'morada', l: quem + ' — morada ou sede' }]; };
  var num = function (x) { return Number(String(x || '').replace(/\./g, '').replace(',', '.')) || 0; };
  var assinar = function (p, out, quem) { out.push('', _v(p.local, 'LOCAL') + ', ' + _hoje() + '.', ''); quem.forEach(function (q) { out.push(q, '', '_______________________________', ''); }); return out.join('\n').replace(/\n+$/, ''); };
  /* contrato: lista de cláusulas [epígrafe, texto] */
  var contrato = function (p, titulo, papeis, intro, cl, notas) {
    var out = [titulo, '', 'Entre:', ''];
    papeis.forEach(function (x, i) { out.push((i === 0 ? 'PRIMEIRO' : i === 1 ? 'SEGUNDO' : 'TERCEIRO') + ' OUTORGANTE (' + x[1] + '): ' + _ident(p, x[0]) + ';', ''); });
    out.push(intro, '');
    cl.filter(Boolean).forEach(function (c, i) { out.push('Cláusula ' + (i + 1) + '.ª — ' + c[0], c[1], ''); });
    if (notas) out.push(notas, '');
    out.push('Feito em ' + (papeis.length === 2 ? 'dois' : 'três') + ' exemplares de igual valor, ficando cada outorgante com um.');
    return assinar(p, out, papeis.map(function (x) { return 'O ' + x[1] + ','; }));
  };

  /* ===================== TRABALHO ===================== */
  MINUTAS.push({
    id: 'nota_culpa', nome: 'Comunicação de intenção de despedimento e nota de culpa', area: 'Trabalho',
    desc: 'Abertura do procedimento disciplinar com vista ao despedimento por facto imputável ao trabalhador.',
    base: 'Nota de culpa e comunicação da intenção de despedir: art. 353.º do CT (cópia à comissão de trabalhadores e, sendo o caso, à associação sindical). O procedimento tem de começar nos 60 dias seguintes ao conhecimento da infração e o poder disciplinar prescreve um ano após a sua prática: art. 329.º. Suspensão preventiva: art. 354.º. Justa causa: art. 351.º.',
    prazo: { d: 60, tipo: 'subst', ev: 'Data em que o empregador soube da infração', base: 'art. 329.º, n.º 2, do CT', nota: 'Prazo para iniciar o procedimento disciplinar.' },
    campos: ident('e_', 'Empregador').concat([
      { k: 't_nome', l: 'Trabalhador — nome' }, { k: 't_cat', l: 'Categoria profissional e local de trabalho' },
      { k: 'factos', l: 'Factos imputados, com data, hora e local (um por linha)', t: 'area', ph: 'No dia 4 de setembro de 2026, cerca das 10h00, no armazém de Gaia, o trabalhador…' },
      { k: 'deveres', l: 'Deveres violados', ph: 'deveres de assiduidade e de lealdade — art. 128.º, n.º 1, als. b) e f), do CT' },
      { k: 'conhec', l: 'Data em que o empregador teve conhecimento dos factos' },
      { k: 'susp', l: 'Determinar a suspensão preventiva do trabalhador (sem perda de retribuição)', t: 'check' },
      { k: 'ct', l: 'Existe comissão de trabalhadores ou associação sindical a notificar', t: 'check' }, LOC]),
    gerar: function (p) {
      var f = _linhas(p.factos), out = ['Exmo.(a) Senhor(a)', _v(p.t_nome, 'NOME DO TRABALHADOR'), '', 'ASSUNTO: Comunicação da intenção de proceder ao despedimento com justa causa e nota de culpa', '',
        _ident(p, 'e_') + ', na qualidade de entidade empregadora de V. Ex.ª, que exerce funções de ' + _v(p.t_cat, 'CATEGORIA E LOCAL DE TRABALHO') + ', comunica, nos termos do art. 353.º do Código do Trabalho, que é sua intenção proceder ao despedimento de V. Ex.ª com justa causa, pelos factos descritos na nota de culpa que se segue.', '', 'NOTA DE CULPA', ''];
      (f.length ? f : ['[DESCRIÇÃO DE CADA FACTO, COM INDICAÇÃO DO DIA, HORA, LOCAL E DAS PESSOAS ENVOLVIDAS]']).forEach(function (x, i) { out.push((i + 1) + '.º', x, ''); });
      var n = Math.max(f.length, 1);
      out.push((n + 1) + '.º', 'Os factos chegaram ao conhecimento da entidade empregadora em ' + _v(p.conhec, 'DATA') + '.', '',
        (n + 2) + '.º', 'Com a conduta descrita, V. Ex.ª violou ' + _v(p.deveres, 'DEVERES LABORAIS VIOLADOS E RESPETIVAS NORMAS') + '.', '',
        (n + 3) + '.º', 'Atenta a sua gravidade e os efeitos produzidos, este comportamento compromete de forma definitiva a confiança necessária à manutenção do vínculo, o que integra justa causa de despedimento (art. 351.º, n.º 1, do CT).', '',
        'Dispõe V. Ex.ª de 10 dias úteis para consultar o processo e responder por escrito a esta nota de culpa, podendo juntar documentos e requerer as diligências de prova que entenda pertinentes (art. 355.º do CT). O processo pode ser consultado em ' + _v(p.e_morada, 'LOCAL DE CONSULTA') + ', nos dias úteis, em horário de expediente.');
      if (p.susp) out.push('', 'Mais se comunica que, nos termos do art. 354.º do CT, fica V. Ex.ª preventivamente suspenso(a) a partir da receção desta comunicação, mantendo o direito à retribuição, por se considerar a sua presença inconveniente para a averiguação dos factos.');
      if (p.ct) out.push('', 'Cópia desta comunicação e da nota de culpa é remetida, nesta data, à comissão de trabalhadores e, sendo o trabalhador representante sindical, à respetiva associação sindical (art. 353.º, n.º 2, do CT).');
      out.push('', 'Entrega por mão própria, com assinatura de recebido, ou por carta registada com aviso de receção.');
      return assinar(p, out, ['A entidade empregadora,']);
    }
  });

  MINUTAS.push({
    id: 'resp_nota_culpa', nome: 'Resposta à nota de culpa', area: 'Trabalho',
    desc: 'Defesa escrita do trabalhador no procedimento disciplinar, com impugnação dos factos e pedido de diligências.',
    base: 'Prazo de 10 dias úteis para consultar o processo e responder: art. 355.º, n.º 1, do CT. Instrução e diligências requeridas: art. 356.º. Invalidade do procedimento: art. 382.º. Proporcionalidade da sanção: art. 330.º.',
    prazo: { d: 10, tipo: 'uteis', ev: 'Data de receção da nota de culpa', base: 'art. 355.º, n.º 1, do CT', nota: 'Prazo do procedimento disciplinar (dias úteis: excluem-se sábados, domingos e feriados).' },
    campos: [{ k: 'e_nome', l: 'Empregador — nome ou firma' }, { k: 't_nome', l: 'Trabalhador — nome' }, { k: 'rececao', l: 'Data de receção da nota de culpa' },
      { k: 'aceita', l: 'Factos que aceita (um por linha, indicando o artigo da nota de culpa)', t: 'area' },
      { k: 'impugna', l: 'Factos que impugna e versão do trabalhador (um por linha)', t: 'area', ph: 'Quanto ao art. 2.º: no dia indicado o trabalhador estava de baixa médica…' },
      { k: 'contexto', l: 'Circunstâncias atenuantes (antiguidade, ausência de sanções, contexto)', t: 'area' },
      { k: 'testem', l: 'Testemunhas a ouvir (uma por linha)', t: 'area' }, { k: 'docs', l: 'Documentos juntos (um por linha)', t: 'area' }, LOC],
    gerar: function (p) {
      var n = 0, out = ['Exmo.(a) Senhor(a) Instrutor(a) do procedimento disciplinar', _v(p.e_nome, 'ENTIDADE EMPREGADORA'), '', 'ASSUNTO: Resposta à nota de culpa', '',
        _v(p.t_nome, 'NOME DO TRABALHADOR') + ', trabalhador(a) da entidade acima identificada, notificado(a) da nota de culpa em ' + _v(p.rececao, 'DATA') + ', vem, ao abrigo do art. 355.º do Código do Trabalho, apresentar a sua', '', 'RESPOSTA', '', 'nos termos seguintes:', ''];
      var bl = function (t, l) { if (!l.length) return; out.push(t, ''); l.forEach(function (x) { n++; out.push(n + '.º', x, ''); }); };
      bl('I — DOS FACTOS ACEITES', _linhas(p.aceita));
      var imp = _linhas(p.impugna);
      bl('II — DOS FACTOS IMPUGNADOS', imp.length ? imp : ['O(A) respondente não praticou os factos descritos em [ARTIGOS], que impugna por não corresponderem à verdade.']);
      bl('III — DAS CIRCUNSTÂNCIAS A PONDERAR', _linhas(p.contexto).concat(['Ainda que algum facto viesse a provar-se, a sanção de despedimento seria excessiva face ao peso da falta e ao grau de culpa do(a) trabalhador(a) (art. 330.º, n.º 1, do CT), não se verificando a impossibilidade prática de manter a relação de trabalho exigida pelo art. 351.º.']));
      out.push('Termos em que se requer o arquivamento do procedimento disciplinar ou, subsidiariamente, a aplicação de sanção conservatória.', '', 'DILIGÊNCIAS DE PROVA (art. 356.º do CT): requer-se a audição das seguintes testemunhas:');
      var t = _linhas(p.testem); if (t.length) t.forEach(function (x, i) { out.push((i + 1) + '. ' + x); }); else out.push('1. [NOME E CONTACTO]');
      var d = _linhas(p.docs); if (d.length) { out.push('', 'Junta:'); d.forEach(function (x, i) { out.push('Doc. ' + (i + 1) + ' — ' + x); }); }
      return assinar(p, out, ['O(A) trabalhador(a),']);
    }
  });

  MINUTAS.push({
    id: 'decisao_desp', nome: 'Decisão de despedimento com justa causa', area: 'Trabalho',
    desc: 'Decisão final fundamentada do procedimento disciplinar, a comunicar por escrito ao trabalhador.',
    base: 'Decisão no prazo de 30 dias após os pareceres ou o fim do prazo para os emitir, sob pena de caducidade: art. 357.º, n.º 1, do CT. Fundamentação e ponderação da resposta: art. 357.º, n.os 4 e 5. Eficácia com a receção pelo trabalhador: art. 357.º, n.º 7.',
    prazo: { d: 30, tipo: 'subst', ev: 'Data da receção dos pareceres ou do fim do prazo para os emitir', base: 'art. 357.º, n.º 1, do CT', nota: 'Decorrido este prazo sem decisão, o empregador perde o direito de sancionar (caducidade).' },
    campos: [{ k: 'e_nome', l: 'Empregador — nome ou firma' }, { k: 't_nome', l: 'Trabalhador — nome' }, { k: 'dnc', l: 'Data da nota de culpa' },
      { k: 'resposta', l: 'O trabalhador respondeu?', t: 'select', o: ['sim, por escrito', 'não respondeu no prazo'] },
      { k: 'provados', l: 'Factos considerados provados (um por linha)', t: 'area' },
      { k: 'naoprov', l: 'Factos não provados (um por linha)', t: 'area' },
      { k: 'ponder', l: 'Apreciação da defesa e circunstâncias ponderadas', t: 'area' },
      { k: 'parecer', l: 'Pareceres recebidos (comissão de trabalhadores / sindicato)', ph: 'não foram emitidos pareceres' }, LOC],
    gerar: function (p) {
      var out = ['Exmo.(a) Senhor(a)', _v(p.t_nome, 'NOME DO TRABALHADOR'), '', 'ASSUNTO: Decisão final do procedimento disciplinar', '',
        'Concluída a instrução do procedimento disciplinar iniciado com a nota de culpa de ' + _v(p.dnc, 'DATA') + ', ' + _v(p.e_nome, 'ENTIDADE EMPREGADORA') + ' profere a seguinte decisão, nos termos do art. 357.º do Código do Trabalho.', '',
        'I — TRAMITAÇÃO', 'V. Ex.ª ' + (p.resposta === 'não respondeu no prazo' ? 'não apresentou resposta no prazo legal.' : 'apresentou resposta escrita, tendo sido realizadas as diligências de prova requeridas que não se mostraram dilatórias ou impertinentes.') + ' Pareceres: ' + _v(p.parecer, 'PARECERES') + '.', '', 'II — FACTOS PROVADOS'];
      var pr = _linhas(p.provados); (pr.length ? pr : ['[FACTOS PROVADOS]']).forEach(function (x, i) { out.push((i + 1) + '. ' + x); });
      var np = _linhas(p.naoprov); if (np.length) { out.push('', 'III — FACTOS NÃO PROVADOS'); np.forEach(function (x, i) { out.push((i + 1) + '. ' + x); }); }
      out.push('', (np.length ? 'IV' : 'III') + ' — FUNDAMENTAÇÃO', _v(p.ponder, 'APRECIAÇÃO DA DEFESA, DO GRAU DE CULPA, DA ANTIGUIDADE E DOS ANTECEDENTES DISCIPLINARES') + '.', 'A conduta provada, pela sua gravidade e efeitos, quebrou de forma irreparável a confiança indispensável à relação laboral, tornando imediata e praticamente impossível a sua manutenção (art. 351.º, n.º 1, do CT). Nenhuma sanção conservatória se mostra adequada.', '',
        'DECISÃO: aplica-se a V. Ex.ª a sanção de despedimento com justa causa, sem indemnização ou compensação, produzindo efeitos com a receção desta comunicação.', '',
        'Os créditos vencidos e os devidos pela cessação (retribuição, férias e subsídios proporcionais) serão pagos nos termos legais, sendo entregues o certificado de trabalho e a declaração para efeitos de proteção no desemprego.', '',
        'Cópia desta decisão é remetida à comissão de trabalhadores e, se for o caso, à associação sindical (art. 357.º, n.º 6, do CT).');
      return assinar(p, out, ['A entidade empregadora,']);
    }
  });

  MINUTAS.push({
    id: 'impug_desp', nome: 'Impugnação judicial do despedimento (guião do formulário)', area: 'Trabalho',
    desc: 'Dados para o requerimento em formulário próprio que inicia a ação especial de impugnação da regularidade e licitude do despedimento.',
    base: 'O trabalhador dispõe de 60 dias, contados desde que recebe a comunicação escrita do despedimento: art. 387.º, n.º 2, do CT. Início do processo e formulário: arts. 98.º-C e 98.º-D do CPT. Ilicitude: arts. 381.º e 382.º do CT; efeitos: arts. 389.º a 391.º. Aplica-se ao despedimento comunicado por escrito (facto imputável, extinção do posto de trabalho ou inadaptação).',
    prazo: { d: 60, tipo: 'subst', juizo: true, ev: 'Data de receção da comunicação de despedimento', base: 'art. 387.º, n.º 2, do CT', nota: 'Terminando o prazo num dia em que os tribunais estão encerrados, o último dia passa a ser o dia útil imediato (art. 279.º, al. e), do CC). Confirme a contagem aplicável ao caso.' },
    campos: [{ k: 'tribunal', l: 'Tribunal (juízo do trabalho)', ph: 'Juízo do Trabalho de Matosinhos' }].concat(ident('t_', 'Trabalhador')).concat(ident('e_', 'Empregador')).concat([
      { k: 'modal', l: 'Modalidade de despedimento', t: 'select', o: ['despedimento por facto imputável ao trabalhador', 'despedimento por extinção do posto de trabalho', 'despedimento por inadaptação'] },
      { k: 'dcom', l: 'Data de receção da comunicação de despedimento' }, { k: 'admissao', l: 'Data de admissão' }, LOC]),
    gerar: function (p) {
      var out = ['FORMULÁRIO DE OPOSIÇÃO AO DESPEDIMENTO — DADOS A PREENCHER', '', 'Tribunal: ' + _v(p.tribunal, 'JUÍZO DO TRABALHO COMPETENTE'), '', 'TRABALHADOR (requerente): ' + _ident(p, 't_') + '.', '', 'EMPREGADOR (requerido): ' + _ident(p, 'e_') + '.', '',
        'Modalidade: ' + (p.modal || 'despedimento por facto imputável ao trabalhador') + '.', 'Data de admissão: ' + _v(p.admissao, 'DATA') + '.', 'Data de receção da decisão de despedimento: ' + _v(p.dcom, 'DATA') + '.', '',
        'DECLARAÇÃO: o trabalhador declara que se opõe ao despedimento e requer que seja declarada a sua ilicitude ou irregularidade, com as legais consequências.', '',
        'Junta: cópia da decisão de despedimento comunicada por escrito.', '',
        'Notas práticas:', '— O formulário não contém articulado; os fundamentos são apresentados depois, se o empregador justificar o despedimento no articulado motivador (art. 98.º-J do CPT), cabendo ao trabalhador contestar.', '— Ponderar desde logo a opção entre reintegração e indemnização em substituição (arts. 389.º e 391.º do CT), que pode ser feita até ao termo da discussão em audiência final.', '— Pode ser requerida, em separado, a suspensão preventiva do despedimento (arts. 386.º do CT e 33.º-A e seguintes do CPT), no prazo de 5 dias úteis.'];
      return assinar(p, out, ['O(A) trabalhador(a) / O(A) Advogado(a),']);
    }
  });

  MINUTAS.push({
    id: 'contrato_termo', nome: 'Contrato de trabalho a termo certo', area: 'Trabalho',
    desc: 'Contrato escrito a termo resolutivo certo, com indicação concreta do motivo justificativo.',
    base: 'Admissibilidade (necessidades temporárias): art. 140.º do CT. Forma e menções obrigatórias: art. 141.º (a falta de indicação concreta do motivo converte o contrato em contrato sem termo — art. 147.º). Duração máxima e renovações: arts. 148.º e 149.º. Período experimental: art. 112.º, n.º 2.',
    campos: ident('e_', 'Empregador').concat(ident('t_', 'Trabalhador')).concat([
      { k: 'funcoes', l: 'Atividade / categoria profissional' }, { k: 'local_t', l: 'Local de trabalho' },
      { k: 'horario', l: 'Período normal de trabalho', ph: '40 horas semanais, de segunda a sexta-feira, das 9h00 às 18h00' },
      { k: 'retrib', l: 'Retribuição base mensal (€)' }, { k: 'inicio', l: 'Data de início' }, { k: 'duracao', l: 'Duração', ph: '6 meses' },
      { k: 'motivo', l: 'Motivo justificativo (factos concretos)', t: 'area', ph: 'Substituição da trabalhadora Marta Lopes, ausente por licença parental desde…' },
      { k: 'alinea', l: 'Fundamento legal do motivo', ph: 'art. 140.º, n.º 2, al. a), do CT' },
      { k: 'pexp', l: 'Período experimental', t: 'select', o: ['30 dias (contrato de duração igual ou superior a seis meses)', '15 dias (contrato de duração inferior a seis meses)', 'excluído por acordo'] },
      { k: 'irct', l: 'Instrumento de regulamentação coletiva aplicável', ph: 'nenhum' }, LOC]),
    gerar: function (p) {
      return contrato(p, 'CONTRATO DE TRABALHO A TERMO CERTO', [['e_', 'Empregador'], ['t_', 'Trabalhador']], 'É celebrado o presente contrato de trabalho a termo resolutivo certo, que se rege pelas cláusulas seguintes e, no omisso, pelo Código do Trabalho.', [
        ['Objeto', 'O Trabalhador é admitido para exercer as funções de ' + _v(p.funcoes, 'CATEGORIA') + ', sob a autoridade e direção do Empregador.'],
        ['Local e tempo de trabalho', 'O trabalho é prestado em ' + _v(p.local_t, 'LOCAL DE TRABALHO') + ', com o período normal de ' + _v(p.horario, 'HORÁRIO') + '.'],
        ['Retribuição', 'O Trabalhador aufere a retribuição base mensal de ' + _euros(p.retrib) + ', paga até ao último dia útil de cada mês, acrescida dos subsídios de férias e de Natal nos termos legais.'],
        ['Início e duração', 'O contrato inicia-se em ' + _v(p.inicio, 'DATA') + ' e é celebrado pelo prazo de ' + _v(p.duracao, 'DURAÇÃO') + ', renovando-se nos termos do art. 149.º do CT, salvo comunicação de caducidade.'],
        ['Motivo justificativo', 'O presente contrato é celebrado a termo para satisfação de uma necessidade temporária, nos termos do ' + _v(p.alinea, 'FUNDAMENTO LEGAL') + ', em concreto: ' + _v(p.motivo, 'FACTOS QUE INTEGRAM O MOTIVO') + '. A relação entre o motivo e o prazo estipulado resulta de a necessidade se manter apenas durante esse período.'],
        ['Período experimental', p.pexp === 'excluído por acordo' ? 'As partes acordam em excluir o período experimental.' : 'O período experimental é de ' + (p.pexp || '30 dias').replace(/ \(.*\)/, '') + '.'],
        ['Regulamentação coletiva', 'Instrumento de regulamentação coletiva aplicável: ' + _v(p.irct, 'NENHUM') + '.'],
        ['Informação', 'O Empregador presta ao Trabalhador, por escrito, a demais informação exigida pelo art. 106.º do CT, incluindo o regime de segurança social, o seguro de acidentes de trabalho e o fundo de compensação aplicável.']
      ]);
    }
  });

  MINUTAS.push({
    id: 'acordo_revog', nome: 'Acordo de revogação do contrato de trabalho', area: 'Trabalho',
    desc: 'Cessação do contrato por mútuo acordo, com compensação e menção do direito de arrependimento do trabalhador.',
    base: 'Revogação por acordo e menções obrigatórias: art. 349.º do CT. Direito do trabalhador de fazer cessar o acordo até ao 7.º dia seguinte à celebração, salvo assinaturas reconhecidas presencialmente: art. 350.º. Presunção de quitação quando se estabelece compensação global: art. 349.º, n.º 5.',
    campos: ident('e_', 'Empregador').concat(ident('t_', 'Trabalhador')).concat([
      { k: 'admissao', l: 'Data de admissão' }, { k: 'efeitos', l: 'Data em que a cessação produz efeitos' },
      { k: 'comp', l: 'Compensação pecuniária global (€)' }, { k: 'pagto', l: 'Forma e data de pagamento', ph: 'transferência bancária até 30 de novembro de 2026' },
      { k: 'creditos', l: 'Créditos vencidos ou exigíveis incluídos', t: 'check' },
      { k: 'desemp', l: 'Fundamento para efeitos de proteção no desemprego (se aplicável)', ph: 'redução de efetivos por reestruturação da empresa' }, LOC]),
    gerar: function (p) {
      return contrato(p, 'ACORDO DE REVOGAÇÃO DO CONTRATO DE TRABALHO', [['e_', 'Empregador'], ['t_', 'Trabalhador']], 'Considerando que o Trabalhador presta atividade ao Empregador desde ' + _v(p.admissao, 'DATA DE ADMISSÃO') + ', as partes celebram o presente acordo, nos termos do art. 349.º do Código do Trabalho.', [
        ['Revogação', 'As partes revogam, por mútuo acordo, o contrato de trabalho entre elas existente.'],
        ['Data de celebração e de efeitos', 'O presente acordo é celebrado em ' + _hoje() + ' e a cessação produz efeitos em ' + _v(p.efeitos, 'DATA') + '.'],
        ['Compensação', 'O Empregador paga ao Trabalhador a compensação pecuniária global de ' + _euros(p.comp) + ', por ' + _v(p.pagto, 'FORMA E DATA DE PAGAMENTO') + '.' + (p.creditos ? ' Na compensação incluem-se os créditos vencidos à data da cessação ou exigíveis em virtude desta.' : ' A compensação não inclui os créditos vencidos e exigíveis pela cessação (férias, subsídios e proporcionais), que serão pagos autonomamente.')],
        (p.desemp || '').trim() ? ['Fundamento', 'A cessação insere-se no seguinte contexto: ' + p.desemp.trim() + ', comprometendo-se o Empregador a emitir a declaração de situação de desemprego com essa menção.'] : null,
        ['Direito de fazer cessar o acordo', 'O Trabalhador pode fazer cessar o presente acordo mediante comunicação escrita ao Empregador até ao sétimo dia seguinte à data da sua celebração, entregando ou pondo à disposição a totalidade das quantias recebidas (art. 350.º do CT). Este direito não existe se as assinaturas forem objeto de reconhecimento presencial.'],
        ['Documentos', 'O Empregador entrega ao Trabalhador o certificado de trabalho e os demais documentos devidos na cessação.']
      ]);
    }
  });

  /* ===================== FAMÍLIA E SUCESSÕES ===================== */
  MINUTAS.push({
    id: 'divorcio_mc', nome: 'Divórcio por mútuo consentimento na conservatória', area: 'Família e sucessões',
    desc: 'Requerimento conjunto dos cônjuges ao conservador, com os acordos complementares.',
    base: 'Modalidades e competência da conservatória: art. 1773.º do CC. Documentos e acordos que acompanham o requerimento: art. 1775.º, n.º 1 (relação de bens comuns ou partilha, responsabilidades parentais, alimentos ao cônjuge, casa de morada de família, convenção antenupcial). Conferência e apreciação dos acordos: art. 1776.º. Envio ao Ministério Público do acordo sobre filhos menores: art. 1776.º-A.',
    campos: ident('c1_', 'Cônjuge 1').concat(ident('c2_', 'Cônjuge 2')).concat([
      { k: 'casamento', l: 'Data e local do casamento, e conservatória do assento', ph: 'celebrado em 12 de junho de 2015, no Porto (assento n.º … da Conservatória do Registo Civil do Porto)' },
      { k: 'regime', l: 'Regime de bens', t: 'select', o: ['comunhão de adquiridos', 'comunhão geral', 'separação de bens'] },
      { k: 'conserv', l: 'Conservatória a que se dirige o pedido', ph: 'Conservatória do Registo Civil de Braga' },
      { k: 'filhos', l: 'Filhos menores (nome e data de nascimento; um por linha)', t: 'area' },
      { k: 'rp', l: 'Responsabilidades parentais', t: 'select', o: ['acordo junto (ver minuta própria)', 'já reguladas judicialmente — junta certidão', 'não há filhos menores'] },
      { k: 'bens', l: 'Bens comuns e valores (um por linha)', t: 'area', ph: 'Fração autónoma «B», sita na Rua…, com o valor de 180 000 €' },
      { k: 'alim', l: 'Alimentos entre cônjuges', ph: 'ambos prescindem de alimentos' },
      { k: 'casa', l: 'Destino da casa de morada de família', ph: 'fica atribuída ao cônjuge 2, que suportará os encargos' },
      { k: 'conv', l: 'Existe convenção antenupcial', t: 'check' }, LOC]),
    gerar: function (p) {
      var out = ['Ex.mo(a) Senhor(a) Conservador(a) do Registo Civil', _v(p.conserv, 'CONSERVATÓRIA'), '', _ident(p, 'c1_') + ', e', '', _ident(p, 'c2_') + ',', '',
        'casados entre si, no regime de ' + (p.regime || 'comunhão de adquiridos') + ', por casamento ' + _v(p.casamento, 'DATA, LOCAL E ASSENTO') + ', vêm, ao abrigo dos arts. 1773.º, n.º 2, e 1775.º do Código Civil, requerer', '', 'DIVÓRCIO POR MÚTUO CONSENTIMENTO', '', 'declarando que é firme a vontade de ambos de dissolver o casamento e que estão de acordo quanto às questões seguintes:', '',
        'A) BENS COMUNS — relação especificada, com os respetivos valores:'];
      var b = _linhas(p.bens); if (p.regime === 'separação de bens' && !b.length) out.push('— Não existem bens comuns.'); else (b.length ? b : ['[BEM E VALOR]']).forEach(function (x) { out.push('— ' + x); });
      out.push('', 'B) RESPONSABILIDADES PARENTAIS — ' + (p.rp === 'não há filhos menores' ? 'não existem filhos menores do casal.' : p.rp === 'já reguladas judicialmente — junta certidão' ? 'encontram-se reguladas por decisão judicial, de que se junta certidão.' : 'quanto aos filhos menores abaixo indicados, junta-se acordo sobre o exercício das responsabilidades parentais e alimentos:'));
      if (p.rp !== 'não há filhos menores') _linhas(p.filhos).forEach(function (x) { out.push('— ' + x); });
      out.push('', 'C) ALIMENTOS ENTRE CÔNJUGES — ' + _v(p.alim, 'ACORDO SOBRE ALIMENTOS') + '.', '', 'D) CASA DE MORADA DE FAMÍLIA — ' + _v(p.casa, 'DESTINO ACORDADO') + '.', '',
        'E) CONVENÇÃO ANTENUPCIAL — ' + (p.conv ? 'junta-se certidão da escritura.' : 'não foi celebrada.'), '',
        'Requerem a marcação da conferência prevista no art. 1776.º do Código Civil.', '', 'Juntam: certidão do assento de casamento' + (p.rp === 'não há filhos menores' ? '' : ', certidões de nascimento dos filhos') + ' e os acordos referidos.');
      return assinar(p, out, ['O(A) Requerente,', 'O(A) Requerente,']);
    }
  });

  MINUTAS.push({
    id: 'acordo_rp', nome: 'Acordo de regulação das responsabilidades parentais', area: 'Família e sucessões',
    desc: 'Residência, convívios, questões de particular importância e alimentos dos filhos menores.',
    base: 'Exercício das responsabilidades parentais após o divórcio: art. 1906.º do CC (questões de particular importância exercidas em comum; atos da vida corrente pelo progenitor com quem o filho se encontra). Alimentos devidos ao filho: arts. 1905.º e 2003.º. Homologação recusada se o acordo não servir o interesse da criança: art. 1905.º, n.º 1. Processo tutelar: arts. 34.º e seguintes do RGPTC.',
    campos: [{ k: 'p1', l: 'Progenitor 1 — nome' }, { k: 'p2', l: 'Progenitor 2 — nome' }, { k: 'filhos', l: 'Filho(s) — nome e data de nascimento (um por linha)', t: 'area' },
      { k: 'resid', l: 'Residência', t: 'select', o: ['com o progenitor 1', 'com o progenitor 2', 'alternada, em semanas alternadas'] },
      { k: 'convivio', l: 'Regime de convívios com o outro progenitor', t: 'area', ph: 'Fins de semana alternados, de sexta-feira à saída da escola até domingo às 20h00…' },
      { k: 'ferias', l: 'Férias e datas festivas', t: 'area', ph: 'Metade das férias escolares de verão com cada progenitor; Natal e Ano Novo alternados…' },
      { k: 'pensao', l: 'Pensão de alimentos mensal por filho (€)' }, { k: 'devedor', l: 'Progenitor que paga a pensão', t: 'select', o: ['progenitor 1', 'progenitor 2', 'não há pensão (residência alternada com despesas repartidas)'] },
      { k: 'dia', l: 'Dia de pagamento', ph: 'até ao dia 8 de cada mês' }, { k: 'atual', l: 'Atualização anual', ph: 'de acordo com o índice de preços no consumidor publicado pelo INE' },
      { k: 'extra', l: 'Repartição de despesas extraordinárias', ph: 'metade para cada progenitor, mediante apresentação do comprovativo' }, LOC],
    gerar: function (p) {
      var nf = _linhas(p.filhos), P1 = _v(p.p1, 'PROGENITOR 1'), P2 = _v(p.p2, 'PROGENITOR 2'), dev = p.devedor === 'progenitor 2' ? P2 : P1, res = p.resid === 'com o progenitor 2' ? P2 : P1;
      var out = ['ACORDO SOBRE O EXERCÍCIO DAS RESPONSABILIDADES PARENTAIS', '', P1 + ' e ' + P2 + ', progenitores de:'];
      (nf.length ? nf : ['[NOME DO FILHO], nascido(a) em [DATA]']).forEach(function (x) { out.push('— ' + x); });
      out.push('', 'acordam no seguinte, tendo em vista o superior interesse da(s) criança(s):', '',
        '1.ª Residência — ' + (p.resid === 'alternada, em semanas alternadas' ? 'a(s) criança(s) reside(m) alternadamente com cada um dos progenitores, por períodos semanais, com troca ao ' + '[DIA E HORA]' + '.' : 'a(s) criança(s) reside(m) com ' + res + '.'), '',
        '2.ª Questões de particular importância — são decididas por ambos os progenitores, de comum acordo, salvo urgência manifesta, caso em que qualquer deles pode agir sozinho, informando o outro logo que possível. Os atos da vida corrente cabem ao progenitor com quem a criança se encontra em cada momento, que não pode contrariar as orientações educativas mais relevantes definidas por quem tem a residência habitual (art. 1906.º do CC).', '',
        '3.ª Convívios — ' + _v(p.convivio, 'REGIME DE CONVÍVIOS') + '. Fica salvaguardado o contacto regular, por telefone ou videochamada, com o progenitor ausente.', '',
        '4.ª Férias e datas festivas — ' + _v(p.ferias, 'REGIME DE FÉRIAS E DATAS FESTIVAS') + '.', '');
      if (p.devedor === 'não há pensão (residência alternada com despesas repartidas)') out.push('5.ª Alimentos — cada progenitor suporta as despesas correntes durante o período em que a criança consigo reside, sendo as restantes despesas repartidas nos termos da cláusula seguinte.', '');
      else out.push('5.ª Alimentos — ' + dev + ' entrega, a título de alimentos, a quantia mensal de ' + _euros(p.pensao) + ' por filho, ' + _v(p.dia, 'DIA DE PAGAMENTO') + ', por transferência para a conta indicada pelo outro progenitor, atualizável anualmente ' + _v(p.atual, 'CRITÉRIO DE ATUALIZAÇÃO') + '.', '');
      out.push('6.ª Despesas extraordinárias — as despesas de saúde não comparticipadas, as escolares do início do ano letivo e as atividades extracurriculares acordadas são suportadas ' + _v(p.extra, 'CRITÉRIO DE REPARTIÇÃO') + '.', '',
        '7.ª Alteração de morada — qualquer mudança de residência que interfira com este regime é comunicada ao outro progenitor com antecedência razoável.');
      return assinar(p, out, ['O(A) Progenitor(a),', 'O(A) Progenitor(a),']);
    }
  });

  MINUTAS.push({
    id: 'inventario', nome: 'Requerimento de inventário e relação de bens', area: 'Família e sucessões',
    desc: 'Inventário judicial para partilha da herança, apresentado pelo cabeça de casal, com relação de bens.',
    base: 'Requerimento inicial do cabeça de casal: art. 1097.º do CPC (identificação do autor da herança, da qualidade de cabeça de casal, dos interessados, e junção da relação de bens, testamentos e escrituras de doação). Regras de valoração na relação de bens: art. 1098.º. Cabeça de casal: arts. 2079.º e 2080.º do CC.',
    campos: [{ k: 'tribunal', l: 'Tribunal (juízo local cível do último domicílio do autor da herança)' }, { k: 'cc_nome', l: 'Cabeça de casal — identificação completa', t: 'area' },
      { k: 'falecido', l: 'Autor da herança — nome, estado civil, data e lugar do óbito, último domicílio', t: 'area' },
      { k: 'qualidade', l: 'Fundamento da qualidade de cabeça de casal', ph: 'cônjuge sobrevivo, não separado judicialmente (art. 2080.º, n.º 1, al. a), do CC)' },
      { k: 'interessados', l: 'Interessados diretos na partilha e respetivas moradas (um por linha)', t: 'area' },
      { k: 'testam', l: 'O autor da herança deixou testamento ou fez doações', t: 'check' },
      { k: 'bens', l: 'Relação de bens: um por linha no formato «descrição | valor»', t: 'area', ph: 'Prédio urbano inscrito na matriz sob o art. 1234.º de Valongo | 95 000\nSaldo da conta n.º … no Banco … | 8 450' },
      { k: 'passivo', l: 'Dívidas da herança: «descrição | valor» (um por linha)', t: 'area' }, LOC],
    gerar: function (p) {
      var rel = function (t, vazio) { var tot = 0, l = []; (_linhas(t).length ? _linhas(t) : [vazio]).forEach(function (x, i) { var s = x.split('|'); tot += num(s[1]); l.push('Verba n.º ' + (i + 1) + ' — ' + s[0].trim() + (s[1] ? ' — valor: ' + _euros(s[1].trim()) : '')); }); return { l: l, tot: tot }; };
      var a = rel(p.bens, '[DESCRIÇÃO DO BEM] | [VALOR]'), pa = rel(p.passivo, '');
      var out = ['Exmo.(a) Senhor(a) Juiz(a) de Direito', _v(p.tribunal, 'TRIBUNAL E JUÍZO'), '', _v(p.cc_nome, 'IDENTIFICAÇÃO DO CABEÇA DE CASAL') + ',', '', 'vem, nos termos dos arts. 1082.º e 1097.º do Código de Processo Civil, requerer', '', 'INVENTÁRIO', '', 'para partilha da herança aberta por óbito de ' + _v(p.falecido, 'AUTOR DA HERANÇA, DATA E LUGAR DO ÓBITO, ÚLTIMO DOMICÍLIO') + ', nos termos seguintes:', '',
        '1.º', 'O requerente exerce as funções de cabeça de casal, na qualidade de ' + _v(p.qualidade, 'FUNDAMENTO') + '.', '', '2.º', 'São interessados diretos na partilha:'];
      var it = _linhas(p.interessados); (it.length ? it : ['[NOME, RELAÇÃO COM O AUTOR DA HERANÇA E MORADA]']).forEach(function (x) { out.push('— ' + x); });
      out.push('', '3.º', p.testam ? 'O autor da herança deixou disposições de última vontade e/ou realizou doações, cujas cópias se juntam.' : 'O autor da herança não deixou testamento nem realizou doações conhecidas do requerente.', '', 'RELAÇÃO DE BENS (art. 1098.º do CPC)', '', 'ATIVO:');
      a.l.forEach(function (x) { out.push(x); });
      out.push('Total do ativo: ' + (a.tot ? _euros(String(a.tot).replace('.', ',')) : '[TOTAL]'));
      if (_linhas(p.passivo).length) { out.push('', 'PASSIVO:'); pa.l.forEach(function (x) { out.push(x); }); out.push('Total do passivo: ' + _euros(String(pa.tot).replace('.', ','))); }
      out.push('', 'Requer a citação dos interessados para os termos do processo.', '', 'Valor: ' + (a.tot ? _euros(String(Math.max(a.tot - pa.tot, 0)).replace('.', ',')) : '[VALOR DOS BENS A PARTILHAR]') + '.', '', 'Junta: certidão de óbito, documentos comprovativos da qualidade de interessados, cadernetas prediais, extratos bancários, procuração forense e comprovativo da taxa de justiça.');
      return assinar(p, out, ['O(A) Advogado(a),']);
    }
  });

  MINUTAS.push({
    id: 'testamento', nome: 'Testamento público (guião para o notário)', area: 'Família e sucessões',
    desc: 'Disposições de última vontade a transmitir ao notário, respeitando a legítima dos herdeiros legitimários.',
    base: 'Formas comuns: art. 2204.º do CC; testamento público lavrado pelo notário no seu livro de notas: art. 2205.º. Herdeiros legitimários e quotas: arts. 2156.º a 2161.º. Capacidade testamentária: arts. 2188.º e 2189.º. Revogabilidade: art. 2311.º.',
    campos: [{ k: 'test', l: 'Testador(a) — identificação completa', t: 'area' }, { k: 'legitim', l: 'Herdeiros legitimários existentes (cônjuge, descendentes, ascendentes)', t: 'area' },
      { k: 'disp', l: 'Disposições: uma por linha (herança, legados, quota disponível)', t: 'area', ph: 'Lega à sobrinha Beatriz Nunes o automóvel de matrícula …\nInstitui herdeiro da quota disponível o filho Duarte' },
      { k: 'testamenteiro', l: 'Testamenteiro (opcional)' }, { k: 'revoga', l: 'Revoga testamentos anteriores', t: 'check' }, LOC],
    gerar: function (p) {
      var d = _linhas(p.disp), out = ['TESTAMENTO PÚBLICO — DISPOSIÇÕES A DECLARAR PERANTE O NOTÁRIO', '', 'TESTADOR(A): ' + _v(p.test, 'IDENTIFICAÇÃO COMPLETA') + '.', '', 'HERDEIROS LEGITIMÁRIOS: ' + _v(p.legitim, 'INDICAR OU DECLARAR QUE NÃO EXISTEM') + '.', '', 'DISPOSIÇÕES:'];
      (d.length ? d : ['[DISPOSIÇÃO]']).forEach(function (x, i) { out.push((i + 1) + '. ' + x); });
      if ((p.testamenteiro || '').trim()) out.push((d.length || 1) + 1 + '. Nomeia testamenteiro ' + p.testamenteiro.trim() + ', a quem confere os poderes legais.');
      if (p.revoga) out.push('', 'Revoga todos os testamentos e disposições de última vontade anteriores.');
      out.push('', 'Notas para a preparação:', '— As disposições que excedam a quota disponível ficam sujeitas a redução por inoficiosidade a pedido dos legitimários (arts. 2168.º e seguintes do CC).', '— O testamento é ato pessoal, insuscetível de ser feito por representante, e pode ser revogado a todo o tempo.', '— Levar documento de identificação do testador; se o notário o entender, intervêm testemunhas nos termos do Código do Notariado.', '— O texto definitivo é lavrado pelo notário: este guião serve apenas para organizar a vontade a declarar.');
      return out.join('\n');
    }
  });

  /* ===================== CONTRATOS E SOCIEDADES ===================== */
  MINUTAS.push({
    id: 'arrendamento', nome: 'Contrato de arrendamento para habitação', area: 'Contratos e sociedades',
    desc: 'Arrendamento urbano habitacional com prazo certo, renda, caução e obras.',
    base: 'Forma escrita: art. 1069.º do CC; aptidão do locado e elementos do contrato: art. 1070.º e DL n.º 160/2006. Prazo certo (mínimo de 1 ano, salvo arrendamentos de natureza transitória): art. 1095.º. Renovação e oposição: arts. 1096.º e 1097.º. Antecipação de rendas: art. 1076.º. Comunicação à AT pelo senhorio.',
    campos: ident('s_', 'Senhorio').concat(ident('a_', 'Arrendatário')).concat([
      { k: 'locado', l: 'Locado (morada, fração, artigo matricial, licença de utilização)', t: 'area' },
      { k: 'renda', l: 'Renda mensal (€)' }, { k: 'pagar', l: 'Local / forma de pagamento', ph: 'transferência para o IBAN indicado pelo senhorio' },
      { k: 'inicio', l: 'Data de início' }, { k: 'prazo', l: 'Prazo', ph: '3 anos' },
      { k: 'caucao', l: 'Caução (€)' }, { k: 'antecip', l: 'Rendas pagas antecipadamente (n.º, máximo 3)' },
      { k: 'renov', l: 'Renovação automática por períodos sucessivos', t: 'check' },
      { k: 'animais', l: 'Regras sobre animais de companhia / sublocação', ph: 'sublocação proibida; animais de companhia permitidos' }, LOC]),
    gerar: function (p) {
      return contrato(p, 'CONTRATO DE ARRENDAMENTO PARA HABITAÇÃO COM PRAZO CERTO', [['s_', 'Senhorio'], ['a_', 'Arrendatário']], 'É celebrado o presente contrato de arrendamento urbano para habitação, que se rege pelas cláusulas seguintes e pelo disposto nos arts. 1022.º e seguintes do Código Civil.', [
        ['Objeto', 'O Senhorio dá de arrendamento ao Arrendatário o seguinte imóvel: ' + _v(p.locado, 'IDENTIFICAÇÃO DO LOCADO, ARTIGO MATRICIAL E LICENÇA DE UTILIZAÇÃO') + '.'],
        ['Fim', 'O locado destina-se exclusivamente à habitação permanente do Arrendatário e do seu agregado familiar.'],
        ['Prazo', 'O contrato tem início em ' + _v(p.inicio, 'DATA') + ' e é celebrado pelo prazo de ' + _v(p.prazo, 'PRAZO') + (p.renov ? ', renovando-se automaticamente no seu termo nos termos do art. 1096.º do CC, salvo oposição de qualquer das partes nos prazos legais.' : ', não se renovando no seu termo.')],
        ['Renda', 'A renda mensal é de ' + _euros(p.renda) + ', vencendo-se no primeiro dia útil do mês anterior àquele a que respeita, e é paga por ' + _v(p.pagar, 'FORMA DE PAGAMENTO') + '. A renda é atualizada anualmente segundo o coeficiente legal publicado.'],
        num(p.antecip) ? ['Antecipação de rendas', 'Na data da assinatura, o Arrendatário paga ' + p.antecip + ' renda(s) antecipada(s), de que o Senhorio dá quitação (art. 1076.º do CC).'] : null,
        ['Caução', 'O Arrendatário entrega a quantia de ' + _euros(p.caucao) + ' a título de caução, a restituir no fim do contrato, deduzido o valor de danos ou rendas em falta.'],
        ['Obras e conservação', 'As obras de conservação ordinária e extraordinária cabem ao Senhorio; o Arrendatário não pode fazer obras sem autorização escrita, salvo as de urgência previstas na lei.'],
        ['Uso do locado', _v(p.animais, 'REGRAS SOBRE SUBLOCAÇÃO E ANIMAIS') + '.'],
        ['Despesas', 'As despesas de consumo de água, eletricidade, gás e telecomunicações são da responsabilidade do Arrendatário; os encargos do condomínio e o IMI são do Senhorio.'],
        ['Comunicações', 'As comunicações entre as partes são feitas por escrito, por carta registada com aviso de receção, para as moradas acima indicadas.']
      ], 'O Senhorio procede à comunicação do contrato à Autoridade Tributária e ao pagamento do imposto do selo devido.');
    }
  });

  MINUTAS.push({
    id: 'cpcv', nome: 'Contrato-promessa de compra e venda de imóvel', area: 'Contratos e sociedades',
    desc: 'Promessa bilateral com sinal, prazo da escritura e, se pretendido, execução específica.',
    base: 'Regime e forma (documento assinado pelas partes, com reconhecimento presencial das assinaturas e certificação da licença): art. 410.º do CC. Presunção de sinal: art. 441.º; efeitos do sinal: art. 442.º. Execução específica e convenção em contrário: art. 830.º. Eficácia real: art. 413.º.',
    campos: ident('v_', 'Promitente-vendedor').concat(ident('c_', 'Promitente-comprador')).concat([
      { k: 'imovel', l: 'Imóvel (descrição predial, artigo matricial, licença de utilização)', t: 'area' },
      { k: 'preco', l: 'Preço (€)' }, { k: 'sinal', l: 'Sinal entregue na assinatura (€)' }, { k: 'reforco', l: 'Reforço de sinal (valor e data, opcional)' },
      { k: 'escritura', l: 'Prazo para a escritura / DPA', ph: 'até 31 de março de 2027' },
      { k: 'marca', l: 'Quem marca a escritura', t: 'select', o: ['o promitente-comprador', 'o promitente-vendedor'] },
      { k: 'onus', l: 'O imóvel será vendido livre de ónus e encargos', t: 'check' },
      { k: 'execesp', l: 'Admitir a execução específica apesar do sinal', t: 'check' },
      { k: 'tradicao', l: 'Há entrega antecipada do imóvel (tradição)', t: 'check' }, LOC]),
    gerar: function (p) {
      var resto = num(p.preco) - num(p.sinal) - num((p.reforco || '').split(/\s/)[0]);
      return contrato(p, 'CONTRATO-PROMESSA DE COMPRA E VENDA', [['v_', 'Promitente-vendedor'], ['c_', 'Promitente-comprador']], 'É celebrado o presente contrato-promessa, nos termos dos arts. 410.º e seguintes do Código Civil, que se rege pelas cláusulas seguintes.', [
        ['Objeto', 'O Promitente-vendedor promete vender ao Promitente-comprador, que lhe promete comprar, o seguinte imóvel: ' + _v(p.imovel, 'DESCRIÇÃO PREDIAL, ARTIGO MATRICIAL E LICENÇA DE UTILIZAÇÃO') + (p.onus ? ', livre de quaisquer ónus, encargos ou responsabilidades.' : '.')],
        ['Preço', 'O preço global é de ' + _euros(p.preco) + '.'],
        ['Sinal e pagamento', 'Na data da assinatura, o Promitente-comprador entrega ' + _euros(p.sinal) + ' a título de sinal e princípio de pagamento, de que é dada quitação.' + ((p.reforco || '').trim() ? ' A título de reforço de sinal, entrega ' + p.reforco.trim() + '.' : '') + ' O remanescente' + (resto > 0 ? ', no valor de ' + _euros(String(resto).replace('.', ',')) + ',' : '') + ' é pago no ato da escritura.'],
        ['Contrato prometido', 'A escritura pública ou o documento particular autenticado de compra e venda é celebrado ' + _v(p.escritura, 'PRAZO') + ', cabendo a ' + (p.marca || 'o promitente-comprador').replace(/^o /, 'o ') + ' a sua marcação, com aviso escrito à outra parte com, pelo menos, 15 dias de antecedência, indicando o dia, a hora e o local.'],
        ['Incumprimento', 'Se o incumprimento definitivo for imputável ao Promitente-comprador, o Promitente-vendedor pode fazer seu o sinal; se for imputável ao Promitente-vendedor, o Promitente-comprador pode exigir o sinal em dobro' + (p.tradicao ? ' ou, havendo tradição da coisa, o seu valor à data do incumprimento, deduzido do preço' : '') + ' (art. 442.º do CC).'],
        ['Execução específica', p.execesp ? 'As partes convencionam que, não obstante a existência de sinal, qualquer delas pode requerer a execução específica deste contrato, nos termos do art. 830.º do CC.' : 'As partes não afastam nem estipulam especialmente o regime do art. 830.º do CC, valendo a presunção legal decorrente da existência de sinal.'],
        p.tradicao ? ['Tradição', 'O imóvel é entregue ao Promitente-comprador nesta data, que o passa a utilizar a título de mera tolerância até à celebração do contrato prometido.'] : null,
        ['Forma', 'As assinaturas são reconhecidas presencialmente e certifica-se a existência da licença de utilização, nos termos do art. 410.º, n.º 3, do CC.']
      ]);
    }
  });

  MINUTAS.push({
    id: 'prest_servicos', nome: 'Contrato de prestação de serviços', area: 'Contratos e sociedades',
    desc: 'Prestação de serviços autónoma, com resultado, honorários, prazos e confidencialidade.',
    base: 'Noção: art. 1154.º do CC; aplicação das regras do mandato às modalidades não reguladas: art. 1156.º. Cuidado com indícios de laboralidade (presunção do art. 12.º do CT). Cláusulas contratuais gerais, quando aplicável: DL n.º 446/85.',
    campos: ident('c_', 'Cliente').concat(ident('p_', 'Prestador')).concat([
      { k: 'servico', l: 'Serviços / resultado a proporcionar', t: 'area' }, { k: 'prazo', l: 'Prazo de execução ou duração', ph: 'de 1 de dezembro de 2026 a 31 de maio de 2027' },
      { k: 'preco', l: 'Preço / honorários', ph: '2 400 € + IVA, pagos em três prestações mensais' }, { k: 'fatura', l: 'Prazo de pagamento das faturas', ph: '30 dias após a emissão' },
      { k: 'denuncia', l: 'Pré-aviso de denúncia', ph: '30 dias' }, { k: 'conf', l: 'Incluir cláusula de confidencialidade e de propriedade dos resultados', t: 'check' }, LOC]),
    gerar: function (p) {
      return contrato(p, 'CONTRATO DE PRESTAÇÃO DE SERVIÇOS', [['c_', 'Cliente'], ['p_', 'Prestador']], 'É celebrado o presente contrato de prestação de serviços, nos termos do art. 1154.º do Código Civil, que se rege pelas cláusulas seguintes.', [
        ['Objeto', 'O Prestador obriga-se a proporcionar ao Cliente o seguinte resultado do seu trabalho: ' + _v(p.servico, 'DESCRIÇÃO DOS SERVIÇOS') + '.'],
        ['Autonomia', 'O Prestador executa os serviços com autonomia técnica, com os seus próprios meios e sem sujeição a horário ou à direção do Cliente, que apenas define os objetivos a atingir.'],
        ['Prazo', 'Os serviços são prestados ' + _v(p.prazo, 'PRAZO') + '.'],
        ['Preço e pagamento', 'Como contrapartida, o Cliente paga ' + _v(p.preco, 'PREÇO') + ', mediante fatura, no prazo de ' + _v(p.fatura, 'PRAZO DE PAGAMENTO') + '. O atraso confere direito a juros de mora à taxa legal.'],
        p.conf ? ['Confidencialidade e resultados', 'O Prestador guarda sigilo sobre a informação do Cliente a que tenha acesso, durante a vigência e nos três anos seguintes ao termo do contrato. Os resultados e materiais produzidos no âmbito do contrato pertencem ao Cliente após o pagamento integral do preço.'] : null,
        ['Cessação', 'Qualquer das partes pode denunciar o contrato com o pré-aviso de ' + _v(p.denuncia, 'PRÉ-AVISO') + ', sendo devidos os serviços já prestados. O incumprimento grave permite a resolução imediata, por escrito.'],
        ['Proteção de dados', 'Se o Prestador tratar dados pessoais por conta do Cliente, as partes celebram acordo de subcontratação nos termos do art. 28.º do RGPD.'],
        ['Foro', 'Para os litígios emergentes deste contrato é competente o tribunal da comarca de ' + _v(p.local, 'LOCAL') + '.']
      ]);
    }
  });

  MINUTAS.push({
    id: 'mutuo', nome: 'Contrato de mútuo (empréstimo)', area: 'Contratos e sociedades',
    desc: 'Empréstimo de dinheiro entre particulares ou empresas, com plano de reembolso e juros.',
    base: 'Noção: art. 1142.º do CC. Forma: acima de 2 500 € exige documento assinado pelo mutuário; acima de 25 000 €, escritura pública ou documento particular autenticado (art. 1143.º). Juros e usura: arts. 1145.º e 1146.º. Prazo: art. 1148.º. Imposto do selo sobre a utilização de crédito.',
    campos: ident('m_', 'Mutuante').concat(ident('u_', 'Mutuário')).concat([
      { k: 'valor', l: 'Capital mutuado (€)' }, { k: 'entrega', l: 'Forma de entrega', ph: 'transferência bancária realizada nesta data' },
      { k: 'juro', l: 'Taxa de juro anual', ph: '4 %' }, { k: 'gratuito', l: 'Mútuo gratuito (sem juros)', t: 'check' },
      { k: 'plano', l: 'Plano de reembolso', ph: '24 prestações mensais e sucessivas, vencendo-se a primeira em 5 de janeiro de 2027' },
      { k: 'garantia', l: 'Garantia (opcional)', ph: 'fiança prestada por…' }, LOC]),
    gerar: function (p) {
      var v = num(p.valor), nota = v > 25000 ? 'Atenção: com capital superior a 25 000 €, a validade depende de escritura ou de documento particular autenticado (art. 1143.º do CC).' : v > 2500 ? 'Com capital superior a 2 500 €, o documento tem de ser assinado pelo mutuário (art. 1143.º do CC).' : '';
      return contrato(p, 'CONTRATO DE MÚTUO', [['m_', 'Mutuante'], ['u_', 'Mutuário']], 'É celebrado o presente contrato de mútuo, nos termos dos arts. 1142.º e seguintes do Código Civil, que se rege pelas cláusulas seguintes.', [
        ['Objeto', 'O Mutuante empresta ao Mutuário a quantia de ' + _euros(p.valor) + ', que este declara ter recebido por ' + _v(p.entrega, 'FORMA DE ENTREGA') + ', dando a respetiva quitação.'],
        ['Juros', p.gratuito ? 'O mútuo é gratuito, não vencendo juros remuneratórios.' : 'O capital vence juros à taxa anual de ' + _v(p.juro, 'TAXA') + ', dentro dos limites do art. 1146.º do CC.'],
        ['Reembolso', 'O Mutuário restitui o capital' + (p.gratuito ? '' : ' e os juros') + ' em ' + _v(p.plano, 'PLANO DE REEMBOLSO') + ', podendo antecipar total ou parcialmente o pagamento.'],
        ['Incumprimento', 'A falta de pagamento de uma prestação importa o vencimento de todas (art. 781.º do CC), se o Mutuante o comunicar por escrito, concedendo ao Mutuário um prazo de 15 dias para regularizar.'],
        (p.garantia || '').trim() ? ['Garantia', 'Em garantia do cumprimento: ' + p.garantia.trim() + '.'] : null,
        ['Encargos', 'O imposto do selo e as demais despesas do contrato são suportados pelo Mutuário.']
      ], nota);
    }
  });

  MINUTAS.push({
    id: 'ata_ag', nome: 'Ata de assembleia geral (sociedade por quotas)', area: 'Contratos e sociedades',
    desc: 'Ata de reunião de sócios com aprovação de contas, aplicação de resultados ou outras deliberações.',
    base: 'Prova das deliberações e conteúdo mínimo da ata: art. 63.º do CSC. Convocatória nas sociedades por quotas (carta registada com 15 dias de antecedência, salvo exigência de outra forma): art. 248.º, n.º 3. Assembleia universal: art. 54.º. Aprovação de contas: arts. 65.º e 263.º.',
    campos: [{ k: 'firma', l: 'Firma, sede, NIPC e capital social' }, { k: 'ata_n', l: 'N.º da ata' }, { k: 'dia', l: 'Data e hora da reunião' }, { k: 'lugar', l: 'Lugar da reunião' },
      { k: 'pres', l: 'Presidente da mesa' }, { k: 'socios', l: 'Sócios presentes e valor nominal das quotas (um por linha)', t: 'area', ph: 'Ana Reis, titular de uma quota de 2 500 €\nPedro Vaz, titular de uma quota de 2 500 €' },
      { k: 'universal', l: 'Assembleia universal (sem convocatória, todos presentes e de acordo)', t: 'check' },
      { k: 'ordem', l: 'Ordem de trabalhos (um ponto por linha)', t: 'area', ph: 'Apreciar e votar o relatório de gestão e as contas do exercício de 2025\nDeliberar sobre a aplicação de resultados' },
      { k: 'delib', l: 'Deliberação e votação de cada ponto (uma por linha, pela mesma ordem)', t: 'area', ph: 'Aprovado por unanimidade.\nResultado líquido de 12 300 € transferido para resultados transitados — aprovado por unanimidade.' }],
    gerar: function (p) {
      var o = _linhas(p.ordem), d = _linhas(p.delib), s = _linhas(p.socios);
      var out = ['ATA N.º ' + _v(p.ata_n, 'N.º'), '', 'Aos ' + _v(p.dia, 'DIA E HORA') + ', reuniu em ' + _v(p.lugar, 'LUGAR') + ' a assembleia geral da sociedade ' + _v(p.firma, 'FIRMA, SEDE, NIPC E CAPITAL SOCIAL') + ', sob a presidência de ' + _v(p.pres, 'PRESIDENTE') + ', com a presença dos seguintes sócios:'];
      (s.length ? s : ['[SÓCIO E VALOR NOMINAL DA QUOTA]']).forEach(function (x) { out.push('— ' + x); });
      out.push('', p.universal ? 'Encontrando-se presente a totalidade do capital social e tendo todos os sócios concordado em reunir e tomar deliberações sobre os pontos abaixo indicados, a reunião realizou-se sem observância das formalidades prévias, nos termos do art. 54.º do CSC.' : 'A assembleia foi regularmente convocada por carta registada expedida com a antecedência legal, com a seguinte ordem de trabalhos:', '');
      (o.length ? o : ['[PONTO DA ORDEM DE TRABALHOS]']).forEach(function (x, i) { out.push('Ponto ' + (i + 1) + ': ' + x); });
      out.push('');
      (o.length ? o : ['']).forEach(function (x, i) { out.push('Quanto ao ponto ' + (i + 1) + ', após discussão, foi deliberado: ' + (d[i] || '[TEOR DA DELIBERAÇÃO E RESULTADO DA VOTAÇÃO]')); });
      out.push('', 'Nada mais havendo a tratar, foi encerrada a sessão, da qual se lavrou a presente ata, que vai ser assinada' + (p.universal ? ' por todos os sócios presentes.' : ' pelo presidente da mesa e pelos sócios presentes.'));
      return out.concat([''], (s.length ? s : ['[SÓCIO]']).map(function (x) { return '_______________________________ (' + x.split(',')[0].trim() + ')'; })).join('\n');
    }
  });

  MINUTAS.push({
    id: 'cessao_quotas', nome: 'Contrato de cessão de quota', area: 'Contratos e sociedades',
    desc: 'Transmissão entre vivos de quota de sociedade por quotas, com consentimento da sociedade quando exigido.',
    base: 'Forma escrita e consentimento da sociedade (dispensado entre cônjuges, ascendentes e descendentes ou sócios): art. 228.º do CSC. Eficácia perante a sociedade pela comunicação escrita: art. 228.º, n.º 3. Pedido de consentimento: art. 230.º. Registo comercial obrigatório.',
    campos: ident('d_', 'Cedente').concat(ident('r_', 'Cessionário')).concat([
      { k: 'soc', l: 'Sociedade (firma, sede, NIPC, capital)' }, { k: 'quota', l: 'Quota cedida (valor nominal)' }, { k: 'preco', l: 'Preço (€)' },
      { k: 'pagto', l: 'Forma de pagamento', ph: 'pago integralmente nesta data por transferência bancária' },
      { k: 'consent', l: 'Consentimento da sociedade', t: 'select', o: ['dado por deliberação dos sócios (junta ata)', 'dispensado — cessão entre sócios', 'dispensado — cessão entre cônjuges, ascendentes ou descendentes'] },
      { k: 'renuncia', l: 'O cedente renuncia à gerência', t: 'check' }, LOC]),
    gerar: function (p) {
      return contrato(p, 'CONTRATO DE CESSÃO DE QUOTA', [['d_', 'Cedente'], ['r_', 'Cessionário']], 'É celebrado o presente contrato de cessão de quota, nos termos do art. 228.º do Código das Sociedades Comerciais, que se rege pelas cláusulas seguintes.', [
        ['Objeto', 'O Cedente é titular de uma quota com o valor nominal de ' + _euros(p.quota) + ' no capital da sociedade ' + _v(p.soc, 'FIRMA, SEDE, NIPC E CAPITAL') + ', que cede ao Cessionário, livre de ónus ou encargos, com todos os direitos e obrigações inerentes.'],
        ['Preço', 'O preço da cessão é de ' + _euros(p.preco) + ', ' + _v(p.pagto, 'FORMA DE PAGAMENTO') + '.'],
        ['Consentimento', p.consent && p.consent.indexOf('dispensado') === 0 ? 'O consentimento da sociedade é ' + p.consent + ' (art. 228.º, n.º 2, do CSC).' : 'A sociedade consentiu na cessão por deliberação dos sócios, cuja ata se anexa.'],
        ['Declarações do Cedente', 'O Cedente declara que a quota se encontra integralmente realizada e que não existem prestações suplementares ou suprimentos por regularizar, salvo os que forem indicados em anexo.'],
        p.renuncia ? ['Gerência', 'O Cedente renuncia, com efeitos imediatos, à gerência da sociedade, devendo a renúncia ser comunicada por escrito à sociedade e registada.'] : null,
        ['Comunicação e registo', 'A cessão é comunicada por escrito à sociedade e promovida, no prazo legal, a respetiva inscrição no registo comercial, a cargo do Cessionário.']
      ]);
    }
  });

  MINUTAS.push({
    id: 'nda', nome: 'Acordo de confidencialidade (NDA)', area: 'Contratos e sociedades',
    desc: 'Proteção de informação confidencial trocada em negociações, unilateral ou recíproca.',
    base: 'Liberdade contratual: art. 405.º do CC. Responsabilidade pré-contratual: art. 227.º. Cláusula penal: arts. 810.º a 812.º (redução equitativa). Segredos comerciais: arts. 313.º e seguintes do Código da Propriedade Industrial. Dados pessoais: RGPD.',
    campos: ident('a_', 'Parte A').concat(ident('b_', 'Parte B')).concat([
      { k: 'tipo', l: 'Tipo de acordo', t: 'select', o: ['recíproco', 'unilateral (só a Parte A divulga)'] },
      { k: 'fim', l: 'Finalidade da troca de informação', ph: 'avaliação de uma possível parceria para distribuição de software jurídico' },
      { k: 'duracao', l: 'Duração da obrigação de sigilo', ph: '5 anos após a última divulgação' },
      { k: 'pena', l: 'Cláusula penal por violação (€, opcional)' }, LOC]),
    gerar: function (p) {
      var rec = (p.tipo || 'recíproco') === 'recíproco';
      return contrato(p, 'ACORDO DE CONFIDENCIALIDADE', [['a_', 'Parte A'], ['b_', 'Parte B']], 'As partes pretendem trocar informação com a finalidade de ' + _v(p.fim, 'FINALIDADE') + ' e celebram o presente acordo, que se rege pelas cláusulas seguintes.', [
        ['Informação confidencial', 'Considera-se confidencial toda a informação, em qualquer suporte, que ' + (rec ? 'uma parte revele à outra' : 'a Parte A revele à Parte B') + ' no âmbito da finalidade acima indicada, incluindo dados técnicos, comerciais, financeiros e de clientes, com exceção da que já seja pública sem violação deste acordo, já fosse conhecida licitamente pela parte recetora ou tenha de ser revelada por imposição legal ou judicial.'],
        ['Obrigações', 'A parte recetora usa a informação apenas para a finalidade acordada, não a divulga a terceiros e limita o acesso aos colaboradores e consultores que dela necessitem, vinculando-os a deveres equivalentes.'],
        ['Duração', 'As obrigações de sigilo vigoram durante ' + _v(p.duracao, 'DURAÇÃO') + '.'],
        ['Devolução', 'Terminadas as negociações, ou a pedido da parte divulgadora, a informação é devolvida ou destruída, confirmando-se por escrito.'],
        ['Ausência de outros compromissos', 'O presente acordo não obriga à celebração de qualquer contrato nem concede licença sobre direitos de propriedade intelectual.'],
        num(p.pena) ? ['Cláusula penal', 'A violação do presente acordo obriga ao pagamento de ' + _euros(p.pena) + ' a título de cláusula penal, sem prejuízo da indemnização pelo dano excedente se assim for convencionado (art. 811.º do CC).'] : null,
        ['Lei e foro', 'O acordo rege-se pela lei portuguesa, sendo competente o tribunal da comarca de ' + _v(p.local, 'LOCAL') + '.']
      ]);
    }
  });

  /* ===================== PRAZOS DAS MINUTAS JÁ EXISTENTES ===================== */
  var PZ = {
    contestacao: { d: 30, tipo: 'proc', ev: 'Data da citação', base: 'art. 569.º, n.º 1, do CPC' },
    resposta: { d: 30, tipo: 'proc', ev: 'Data da notificação da contestação', base: 'art. 585.º do CPC', nota: 'Prazo da réplica. A resposta às exceções sem réplica faz-se, em regra, na audiência prévia ou no prazo fixado pelo juiz.' },
    embargos: { d: 20, tipo: 'proc', ev: 'Data da citação do executado', base: 'art. 728.º, n.º 1, do CPC' },
    recurso_civil: { d: 30, tipo: 'proc', ev: 'Data da notificação da decisão', base: 'art. 638.º, n.º 1, do CPC', nota: 'Processos urgentes e certas decisões têm prazo de 15 dias; reapreciação da prova gravada acresce 10 dias (art. 638.º, n.º 7).' },
    rai: { d: 20, tipo: 'proc', ev: 'Data da notificação da acusação ou do arquivamento', base: 'art. 287.º, n.º 1, do CPP' },
    contestacao_penal: { d: 20, tipo: 'proc', ev: 'Data da notificação do despacho que designa dia para julgamento', base: 'art. 311.º-B, n.º 1, do CPP' },
    recurso_penal: { d: 30, tipo: 'proc', ev: 'Data da notificação ou do depósito da decisão', base: 'art. 411.º, n.º 1, do CPP' },
    acusacao_assistente: { d: 10, tipo: 'proc', ev: 'Data da notificação da acusação do MP', base: 'art. 284.º, n.º 1, do CPP' },
    acusacao_particular: { d: 10, tipo: 'proc', ev: 'Data da notificação do MP para acusar', base: 'art. 285.º, n.º 1, do CPP' },
    pic: { d: 20, tipo: 'proc', ev: 'Data da notificação da acusação (lesado)', base: 'art. 77.º, n.os 2 e 3, do CPP', nota: 'Para o assistente, o pedido é deduzido no prazo da acusação (art. 77.º, n.º 1).' }
  };
  MINUTAS.forEach(function (m) { if (!m.prazo && PZ[m.id]) m.prazo = PZ[m.id]; });
})();

/* LEXDESK — minutas profissionais, lote 3: processo administrativo, fiscal, defesa na execução e medidas de coação (modelos originais) */
(function () {
  if (typeof MINUTAS === 'undefined') return;
  var A = function (l, out, n, vazio) { (l.length ? l : [vazio]).forEach(function (f) { n.v++; out.push(n.v + '.º', f, ''); }); };
  var L = function (l, out, vazio) { if (l.length) l.forEach(function (t, i) { out.push((i + 1) + '. ' + t); }); else out.push('1. ' + (vazio || '[NOME, PROFISSÃO E MORADA]')); };
  var fecho = function (p, out, quem) { out.push('', _v(p.local, 'LOCAL') + ', ' + _hoje() + '.', '', quem || 'O(A) Advogado(a),', '', '_______________________________'); return out.join('\n'); };
  var cab = function (p, dest) { var c = [dest || 'Exmo.(a) Senhor(a) Juiz(a) de Direito', _v(p.tribunal, 'TRIBUNAL')]; if ((p.proc || '').trim()) c.push('Processo n.º ' + p.proc.trim()); c.push(''); return c; };
  var T = { k: 'tribunal', l: 'Tribunal' }, P = { k: 'proc', l: 'N.º do processo (se já existir)' }, LOC = { k: 'local', l: 'Local' };
  var ident = function (pre, quem) { return [{ k: pre + 'nome', l: quem + ' — nome ou firma' }, { k: pre + 'estado', l: quem + ' — estado civil (se pessoa singular)' }, { k: pre + 'prof', l: quem + ' — profissão (se pessoa singular)' }, { k: pre + 'cc', l: quem + ' — n.º de identificação civil ou de pessoa coletiva' }, { k: pre + 'nif', l: quem + ' — NIF / NIPC' }, { k: pre + 'morada', l: quem + ' — morada ou sede' }]; };
  var juntar = function (out, docs, base) { var d = _linhas(docs); out.push('Junta: ' + (base || 'procuração forense e comprovativo do pagamento da taxa de justiça') + (d.length ? '; ' + d.join('; ') : '') + '.'); };

  /* ===================== PROCESSO ADMINISTRATIVO ===================== */
  MINUTAS.push({
    id: 'imp_ato', nome: 'Petição de impugnação de ato administrativo', area: 'Processo Administrativo',
    desc: 'Ação administrativa para anulação ou declaração de nulidade de um ato administrativo, com pedidos cumulados.',
    base: 'Objeto: anulação ou declaração de nulidade (art. 50.º do CPTA). Atos impugnáveis: art. 51.º. Legitimidade: art. 55.º. Prazo: atos nulos a todo o tempo; anuláveis, 3 meses a contar da notificação, nos termos do art. 279.º do CC, passando o termo para o 1.º dia útil se terminar em férias ou dia de tribunais encerrados (art. 58.º e art. 59.º). Requisitos da petição: art. 78.º. Nulidade: art. 161.º do CPA; anulabilidade: art. 163.º do CPA.',
    campos: [T].concat(ident('a_', 'Autor')).concat([
      { k: 'ent', l: 'Entidade demandada (pessoa coletiva ou ministério)', ph: 'Município de Aveiro' }, { k: 'orgao', l: 'Órgão autor do ato', ph: 'Presidente da Câmara Municipal' },
      { k: 'contra', l: 'Contrainteressados (nome e morada; um por linha)', t: 'area' },
      { k: 'ato', l: 'Ato impugnado (conteúdo e data)', ph: 'despacho de 3 de março de 2026 que indeferiu o pedido de licença de utilização' },
      { k: 'notif', l: 'Data da notificação do ato' },
      { k: 'factos', l: 'Factos (um por artigo)', t: 'area' },
      { k: 'vicios', l: 'Vícios do ato e normas violadas (um por linha)', t: 'area', ph: 'Falta de audiência prévia — art. 121.º do CPA' },
      { k: 'inval', l: 'Forma de invalidade', t: 'select', o: ['anulabilidade', 'nulidade'] },
      { k: 'cond', l: 'Cumular pedido de condenação à prática do ato devido', t: 'check' }, { k: 'devido', l: 'Ato devido (se cumular)' },
      { k: 'valor', l: 'Valor da causa (€)' }, { k: 'testemunhas', l: 'Testemunhas (uma por linha)', t: 'area' }, { k: 'docs', l: 'Documentos (um por linha)', t: 'area' }, LOC]),
    gerar: function (p) {
      var nul = /nul/.test(p.inval || ''), n = { v: 0 }, ct = _linhas(p.contra);
      var out = cab(p).concat([_ident(p, 'a_') + ',', '', 'vem propor', '', 'AÇÃO ADMINISTRATIVA DE IMPUGNAÇÃO DE ATO ADMINISTRATIVO', '', 'contra ' + _v(p.ent, 'ENTIDADE DEMANDADA') + (ct.length ? ', indicando como contrainteressados ' + ct.join('; ') : '') + ',', '', 'nos termos e com os fundamentos seguintes:', '', 'I — DO ATO IMPUGNADO E DA TEMPESTIVIDADE', '']);
      A(['O(A) Autor(a) impugna o ' + _v(p.ato, 'ATO IMPUGNADO') + ', praticado pelo(a) ' + _v(p.orgao, 'ÓRGÃO AUTOR DO ATO') + ', que se junta como documento n.º 1.', 'O ato foi notificado ao(à) Autor(a) em ' + _v(p.notif, 'DATA DA NOTIFICAÇÃO') + '.', nul ? 'Sendo o ato nulo, a impugnação não está sujeita a prazo (art. 58.º, n.º 1, do CPTA).' : 'A presente ação é proposta dentro do prazo de três meses (art. 58.º, n.º 1, al. b), e art. 59.º, n.º 2, do CPTA).', 'O(A) Autor(a) é diretamente lesado(a) pelo ato nos seus direitos e interesses legalmente protegidos, tendo legitimidade (art. 55.º, n.º 1, al. a), do CPTA).'], out, n);
      out.push('II — DOS FACTOS', ''); A(_linhas(p.factos), out, n, '[FACTOS RELEVANTES, POR ORDEM CRONOLÓGICA]');
      out.push('III — DO DIREITO: VÍCIOS DO ATO', ''); A(_linhas(p.vicios), out, n, '[VÍCIO, NORMA VIOLADA E SUBSUNÇÃO AOS FACTOS]');
      A([nul ? 'Os vícios descritos geram a nulidade do ato (art. 161.º do CPA), que não produz efeitos e pode ser declarada a todo o tempo.' : 'Os vícios descritos, não lhes correspondendo sanção mais grave, geram a anulabilidade do ato (art. 163.º, n.º 1, do CPA).'], out, n);
      out.push('Termos em que deve a ação ser julgada procedente e, em consequência:', 'a) Ser ' + (nul ? 'declarada a nulidade do ato impugnado;' : 'anulado o ato impugnado;'));
      if (p.cond) out.push('b) Ser a Entidade Demandada condenada a praticar, em prazo a fixar, o ato devido: ' + _v(p.devido, 'ATO DEVIDO') + ' (art. 66.º e art. 71.º do CPTA);');
      out.push((p.cond ? 'c)' : 'b)') + ' Ser a Entidade Demandada condenada nas custas.', '', 'Requer a citação da Entidade Demandada' + (ct.length ? ' e dos contrainteressados' : '') + ' para contestar, devendo aquela remeter o processo administrativo instrutor.', '', 'Valor da causa: ' + _euros(p.valor) + '.', '', 'PROVA', 'Documental: a junta.', 'Testemunhal:');
      L(_linhas(p.testemunhas), out); out.push(''); juntar(out, p.docs);
      return fecho(p, out);
    }
  });

  MINUTAS.push({
    id: 'cautelar_adm', nome: 'Providência cautelar de suspensão de eficácia', area: 'Processo Administrativo',
    desc: 'Requerimento de suspensão da eficácia de um ato administrativo, antes ou com a ação principal.',
    base: 'Providências cautelares: art. 112.º do CPTA (suspensão da eficácia, al. a) do n.º 2). Dependência da ação principal e natureza urgente: art. 113.º. Requisitos do requerimento: art. 114.º, n.º 3. Critérios: fundado receio de facto consumado ou de prejuízos de difícil reparação, probabilidade de procedência e ponderação de interesses (art. 120.º). Proibição de executar após a citação, salvo resolução fundamentada: art. 128.º. Oposição em 10 dias: art. 117.º.',
    campos: [T].concat(ident('a_', 'Requerente')).concat([
      { k: 'ent', l: 'Entidade requerida' }, { k: 'contra', l: 'Contrainteressados (um por linha)', t: 'area' },
      { k: 'ato', l: 'Ato cuja eficácia se pede que seja suspensa' },
      { k: 'acao', l: 'Ação principal (proposta ou a propor)', t: 'select', o: ['a propor no prazo legal', 'já proposta'] },
      { k: 'fumus', l: 'Ilegalidades do ato que tornam provável a procedência (um por linha)', t: 'area' },
      { k: 'periculum', l: 'Prejuízos de difícil reparação ou facto consumado (um por linha)', t: 'area', ph: 'O encerramento do estabelecimento implica o despedimento de 8 trabalhadores…' },
      { k: 'interesses', l: 'Ponderação: porque o interesse público não sai mais prejudicado (um por linha)', t: 'area' },
      { k: 'provisorio', l: 'Pedir decretamento provisório por especial urgência', t: 'check' },
      { k: 'testemunhas', l: 'Testemunhas (uma por linha)', t: 'area' }, { k: 'docs', l: 'Documentos (um por linha)', t: 'area' }, LOC]),
    gerar: function (p) {
      var n = { v: 0 }, ct = _linhas(p.contra);
      var out = cab(p).concat([_ident(p, 'a_') + ',', '', 'vem, ao abrigo dos artigos 112.º, n.º 2, al. a), e 114.º do CPTA, requerer', '', 'PROVIDÊNCIA CAUTELAR DE SUSPENSÃO DA EFICÁCIA', '', 'do ' + _v(p.ato, 'ATO ADMINISTRATIVO') + ', contra ' + _v(p.ent, 'ENTIDADE REQUERIDA') + (ct.length ? ', indicando como contrainteressados ' + ct.join('; ') : '') + ',', '', 'nos termos seguintes:', '', 'I — DO ATO E DA AÇÃO PRINCIPAL', '']);
      A(['O ato suspendendo é o ' + _v(p.ato, 'ATO') + ', que se junta como documento n.º 1.', /já/.test(p.acao || '') ? 'Foi já proposta a ação principal de impugnação deste ato, de que o presente processo depende (art. 113.º, n.º 1, do CPTA).' : 'A ação principal de impugnação será proposta no prazo legal, sendo o presente processo instaurado como preliminar (art. 113.º, n.º 1, e art. 114.º, n.º 1, al. a), do CPTA).'], out, n);
      out.push('II — DA PROBABILIDADE DE PROCEDÊNCIA DA AÇÃO PRINCIPAL', ''); A(_linhas(p.fumus), out, n, '[ILEGALIDADES DO ATO, COM INDICAÇÃO DAS NORMAS VIOLADAS]');
      out.push('III — DO FUNDADO RECEIO DE PREJUÍZOS DE DIFÍCIL REPARAÇÃO', ''); A(_linhas(p.periculum), out, n, '[PREJUÍZOS CONCRETOS, QUANTIFICADOS SEMPRE QUE POSSÍVEL, E RISCO DE FACTO CONSUMADO]');
      out.push('IV — DA PONDERAÇÃO DOS INTERESSES EM PRESENÇA', ''); A(_linhas(p.interesses), out, n, '[RAZÕES POR QUE OS DANOS DA SUSPENSÃO NÃO SUPERAM OS DA EXECUÇÃO — ART. 120.º, N.º 2, DO CPTA]');
      if (p.provisorio) { out.push('V — DO DECRETAMENTO PROVISÓRIO', ''); A(['A lesão é iminente e irreversível, pelo que se requer o decretamento provisório da providência, nos termos do artigo 131.º do CPTA, até à decisão final do presente processo.'], out, n); }
      out.push('Termos em que deve ser decretada a suspensão da eficácia do ato identificado' + (p.provisorio ? ', desde já provisoriamente,' : '') + ' até ao trânsito em julgado da decisão da ação principal, com citação da Entidade Requerida' + (ct.length ? ' e dos contrainteressados' : '') + ' para deduzir oposição.', '', 'Mais se requer que a Entidade Requerida seja advertida de que, após a citação, não pode iniciar ou prosseguir a execução do ato (art. 128.º, n.º 1, do CPTA).', '', 'PROVA', 'Documental: a junta.', 'Testemunhal:');
      L(_linhas(p.testemunhas), out); out.push(''); juntar(out, p.docs);
      return fecho(p, out);
    }
  });

  MINUTAS.push({
    id: 'intimacao_dlg', nome: 'Intimação para proteção de direitos, liberdades e garantias', area: 'Processo Administrativo',
    desc: 'Processo urgente para obter, em tempo útil, uma decisão de mérito que imponha à Administração uma conduta.',
    base: 'Pressupostos: indispensabilidade de decisão de mérito célere para assegurar, em tempo útil, um direito, liberdade ou garantia, quando a tutela cautelar não seja possível ou suficiente (art. 109.º do CPTA). Tramitação: despacho liminar em 48 horas e resposta em 7 dias; em especial urgência, prazos encurtados, audição por qualquer meio ou audiência oral em 48 horas (art. 110.º). Decisão em 5 dias após as diligências e sanção pecuniária pelo incumprimento (art. 111.º).',
    campos: [T].concat(ident('a_', 'Requerente')).concat([
      { k: 'ent', l: 'Entidade requerida' }, { k: 'direito', l: 'Direito, liberdade ou garantia em causa', ph: 'direito de manifestação (art. 45.º da CRP)' },
      { k: 'factos', l: 'Factos e conduta da Administração (um por linha)', t: 'area' },
      { k: 'urgencia', l: 'Porque a decisão tem de ser imediata e a providência cautelar não basta (um por linha)', t: 'area' },
      { k: 'conduta', l: 'Conduta concreta a impor à Administração', ph: 'abster-se de impedir a manifestação marcada para 14 de março, das 15h às 18h, na Praça…' },
      { k: 'especial', l: 'Situação de especial urgência (pedir audiência oral em 48 horas)', t: 'check' },
      { k: 'docs', l: 'Documentos (um por linha)', t: 'area' }, LOC]),
    gerar: function (p) {
      var n = { v: 0 };
      var out = cab(p).concat([_ident(p, 'a_') + ',', '', 'vem requerer', '', 'INTIMAÇÃO PARA PROTEÇÃO DE DIREITOS, LIBERDADES E GARANTIAS', '', 'contra ' + _v(p.ent, 'ENTIDADE REQUERIDA') + ', ao abrigo dos artigos 109.º a 111.º do CPTA, com os fundamentos seguintes:', '', 'I — DOS FACTOS', '']);
      A(_linhas(p.factos), out, n, '[FACTOS E CONDUTA, AÇÃO OU OMISSÃO, DA ADMINISTRAÇÃO]');
      out.push('II — DO DIREITO, LIBERDADE OU GARANTIA AMEAÇADO', '');
      A(['Está em causa o ' + _v(p.direito, 'DIREITO, LIBERDADE OU GARANTIA') + ', diretamente aplicável e vinculativo para as entidades públicas (art. 18.º da CRP (n.º 1)).', 'A conduta descrita impede o exercício desse direito sem fundamento legal bastante.'], out, n);
      out.push('III — DA INDISPENSABILIDADE DE UMA DECISÃO DE MÉRITO URGENTE', '');
      A(_linhas(p.urgencia).concat(['Uma providência cautelar, provisória por natureza e dependente de ação principal, não asseguraria o exercício útil do direito (art. 109.º, n.º 1, do CPTA).']), out, n);
      out.push('Termos em que deve a Entidade Requerida ser intimada a ' + _v(p.conduta, 'CONDUTA A ADOTAR') + ', fixando-se o prazo para o cumprimento e o responsável por ele, com a cominação de sanção pecuniária compulsória (art. 111.º, n.os 2 e 4, do CPTA).', '');
      if (p.especial) out.push('Atenta a possibilidade de lesão iminente e irreversível, requer-se a realização de audiência oral no prazo de 48 horas, com decisão imediata (art. 110.º, n.º 3, al. c), do CPTA).', '');
      juntar(out, p.docs, 'procuração forense'); return fecho(p, out);
    }
  });

  MINUTAS.push({
    id: 'audiencia_previa', nome: 'Pronúncia em audiência prévia', area: 'Processo Administrativo',
    desc: 'Resposta escrita ao projeto de decisão desfavorável, antes da decisão final do procedimento.',
    base: 'Direito de audiência antes da decisão final, sobre a matéria de facto e de direito relevante, com requerimento de diligências e junção de documentos (art. 121.º do CPA). Prazo fixado pela Administração, não inferior a 10 dias úteis (art. 122.º do CPA; contagem do art. 87.º). Dispensa da audiência: art. 124.º.',
    prazo: { d: 10, tipo: 'uteis', ev: 'Data da notificação do projeto de decisão', base: 'art. 122.º, n.º 1, do CPA', nota: 'Prazo mínimo legal; confirme na notificação se foi fixado prazo maior.' },
    campos: [{ k: 'orgao', l: 'Órgão destinatário', ph: 'Senhor Diretor Regional de…' }, { k: 'procad', l: 'N.º do procedimento' }].concat(ident('a_', 'Interessado')).concat([
      { k: 'notif', l: 'Data da notificação do projeto de decisão' }, { k: 'projeto', l: 'Sentido do projeto de decisão', ph: 'indeferimento do pedido de licença de exploração' },
      { k: 'factos', l: 'Factos que o projeto não considerou ou considerou mal (um por linha)', t: 'area' },
      { k: 'direito', l: 'Razões de direito (um por linha)', t: 'area' },
      { k: 'diligencias', l: 'Diligências complementares requeridas (uma por linha)', t: 'area' },
      { k: 'docs', l: 'Documentos juntos (um por linha)', t: 'area' }, LOC]),
    gerar: function (p) {
      var n = { v: 0 }, dl = _linhas(p.diligencias);
      var out = ['Exmo.(a) Senhor(a)', _v(p.orgao, 'ÓRGÃO COMPETENTE PARA A DECISÃO'), 'Procedimento n.º ' + _v(p.procad, 'N.º DO PROCEDIMENTO'), '', 'ASSUNTO: Pronúncia em sede de audiência prévia', '',
        _ident(p, 'a_') + ', notificado(a) em ' + _v(p.notif, 'DATA') + ' do projeto de decisão de ' + _v(p.projeto, 'SENTIDO DO PROJETO DE DECISÃO') + ', vem, nos termos dos artigos 121.º e 122.º do Código do Procedimento Administrativo, pronunciar-se nos termos seguintes:', '', 'I — DE FACTO', ''];
      A(_linhas(p.factos), out, n, '[FACTOS QUE CONTRARIAM OU COMPLETAM OS PRESSUPOSTOS DO PROJETO]');
      out.push('II — DE DIREITO', ''); A(_linhas(p.direito), out, n, '[NORMAS APLICÁVEIS E RAZÕES POR QUE O PROJETO NÃO PODE SER CONVERTIDO EM DECISÃO FINAL]');
      if (dl.length) { out.push('III — DILIGÊNCIAS COMPLEMENTARES', ''); A(dl, out, n); }
      out.push('Termos em que se requer que o projeto de decisão não seja convertido em decisão final e que, ' + (dl.length ? 'realizadas as diligências requeridas, ' : '') + 'seja proferida decisão favorável ao(à) interessado(a).', '');
      var d = _linhas(p.docs); out.push('Junta: ' + (d.length ? d.join('; ') : '[DOCUMENTOS]') + '.');
      return fecho(p, out, 'O(A) Interessado(a) / O(A) Advogado(a),');
    }
  });

  /* ===================== FISCAL ===================== */
  MINUTAS.push({
    id: 'recl_graciosa', nome: 'Reclamação graciosa', area: 'Fiscal',
    desc: 'Pedido de anulação total ou parcial de um ato tributário dirigido à própria Autoridade Tributária.',
    base: 'Objeto e limites: art. 68.º do CPPT (não pode haver reclamação com o mesmo fundamento de impugnação já apresentada). Regras do procedimento, prova documental e efeito suspensivo com garantia: art. 69.º. Prazo de 120 dias contados dos factos do art. 102.º, n.º 1, e local de apresentação: art. 70.º. Contagem contínua com transferência do termo para dia útil: art. 20.º.',
    prazo: { d: 120, tipo: 'subst', juizo: true, ev: 'Termo do prazo de pagamento voluntário (ou notificação do ato)', base: 'art. 70.º, n.º 1, do CPPT', nota: 'Contagem contínua; se terminar em dia de serviços encerrados, passa para o dia útil seguinte (art. 20.º do CPPT).' },
    campos: [{ k: 'servico', l: 'Serviço de Finanças competente', ph: 'Serviço de Finanças de Braga-1' }].concat(ident('a_', 'Reclamante')).concat([
      { k: 'ato', l: 'Ato tributário reclamado (imposto, ano, n.º de liquidação, valor)', ph: 'liquidação de IRS de 2025 n.º 2026…, no valor de 3 420,00 €' },
      { k: 'termo', l: 'Termo do prazo de pagamento voluntário ou data da notificação' },
      { k: 'factos', l: 'Factos (um por linha)', t: 'area' },
      { k: 'fund', l: 'Fundamentos de ilegalidade (um por linha)', t: 'area', ph: 'Errónea quantificação dos rendimentos — art. 99.º, al. a), do CPPT' },
      { k: 'pedido', l: 'Anulação pretendida', t: 'select', o: ['total', 'parcial'] }, { k: 'valorpar', l: 'Montante a anular, se parcial (€)' },
      { k: 'juros', l: 'Pedir juros indemnizatórios se já tiver pago', t: 'check' },
      { k: 'docs', l: 'Documentos (um por linha)', t: 'area' }, LOC]),
    gerar: function (p) {
      var n = { v: 0 }, par = /parcial/.test(p.pedido || '');
      var out = ['Exmo.(a) Senhor(a) Chefe do', _v(p.servico, 'SERVIÇO DE FINANÇAS'), '', 'ASSUNTO: Reclamação graciosa', '',
        _ident(p, 'a_') + ', vem, nos termos dos artigos 68.º, 69.º e 70.º do CPPT, deduzir', '', 'RECLAMAÇÃO GRACIOSA', '', 'da ' + _v(p.ato, 'ATO TRIBUTÁRIO') + ', com os fundamentos seguintes:', '', 'I — DA TEMPESTIVIDADE', ''];
      A(['O prazo de pagamento voluntário terminou (ou o ato foi notificado) em ' + _v(p.termo, 'DATA') + ', pelo que a reclamação é apresentada dentro do prazo de 120 dias (art. 70.º, n.º 1, do CPPT).', 'Não foi apresentada impugnação judicial com o mesmo fundamento (art. 68.º, n.º 2, do CPPT).'], out, n);
      out.push('II — DOS FACTOS', ''); A(_linhas(p.factos), out, n, '[FACTOS RELEVANTES, COM REFERÊNCIA AOS DOCUMENTOS]');
      out.push('III — DA ILEGALIDADE DO ATO', ''); A(_linhas(p.fund), out, n, '[ILEGALIDADE: ERRO NOS PRESSUPOSTOS, VÍCIO DE FUNDAMENTAÇÃO, INCOMPETÊNCIA, PRETERIÇÃO DE FORMALIDADES — ART. 99.º DO CPPT]');
      out.push('Termos em que requer a anulação ' + (par ? 'parcial do ato reclamado, no montante de ' + _euros(p.valorpar) : 'total do ato reclamado') + (p.juros ? ', com o reembolso do imposto pago e o pagamento de juros indemnizatórios (art. 43.º da LGT)' : '') + '.', '');
      var d = _linhas(p.docs); out.push('Junta: ' + (d.length ? d.join('; ') : 'cópia da nota de liquidação e documentos de prova') + '.');
      return fecho(p, out, 'O(A) Reclamante / O(A) Advogado(a),');
    }
  });

  MINUTAS.push({
    id: 'imp_judicial', nome: 'Petição de impugnação judicial (tributária)', area: 'Fiscal',
    desc: 'Petição ao tribunal tributário para anulação de uma liquidação ou de outro ato tributário.',
    base: 'Fundamentos: qualquer ilegalidade (art. 99.º do CPPT). Prazo: 3 meses a contar dos factos do art. 102.º, n.º 1 (nulidade a todo o tempo, n.º 3). Local de apresentação: art. 103.º. Requisitos da petição e prova: art. 108.º. Contagem: art. 20.º, n.º 1. Suspensão da execução com garantia: art. 169.º.',
    campos: [{ k: 'tribunal', l: 'Tribunal Administrativo e Fiscal', ph: 'Tribunal Administrativo e Fiscal de Braga' }].concat(ident('a_', 'Impugnante')).concat([
      { k: 'ent', l: 'Entidade que praticou o ato', ph: 'Autoridade Tributária e Aduaneira' },
      { k: 'ato', l: 'Ato impugnado (imposto, período, n.º, valor)' }, { k: 'facto', l: 'Facto que inicia o prazo e data', ph: 'termo do prazo de pagamento voluntário, em 31 de agosto de 2026' },
      { k: 'reclprev', l: 'Houve reclamação graciosa prévia indeferida', t: 'check' }, { k: 'reclnotif', l: 'Data da notificação do indeferimento (se houve)' },
      { k: 'factos', l: 'Factos (um por linha)', t: 'area' }, { k: 'fund', l: 'Fundamentos de ilegalidade (um por linha)', t: 'area' },
      { k: 'garantia', l: 'Foi ou será prestada garantia para suspender a execução', t: 'check' },
      { k: 'valor', l: 'Valor do processo (€)' }, { k: 'testemunhas', l: 'Testemunhas (uma por linha)', t: 'area' }, { k: 'docs', l: 'Documentos (um por linha)', t: 'area' }, LOC]),
    gerar: function (p) {
      var n = { v: 0 };
      var out = cab(p).concat([_ident(p, 'a_') + ',', '', 'vem, ao abrigo dos artigos 99.º e seguintes do CPPT, deduzir', '', 'IMPUGNAÇÃO JUDICIAL', '', 'da ' + _v(p.ato, 'ATO TRIBUTÁRIO') + ', praticado pela ' + _v(p.ent, 'ENTIDADE') + ', com os fundamentos seguintes:', '', 'I — DO ATO IMPUGNADO E DA TEMPESTIVIDADE', '']);
      A(['O ato impugnado consta do documento n.º 1.', p.reclprev ? 'O(A) Impugnante deduziu reclamação graciosa, indeferida por decisão notificada em ' + _v(p.reclnotif, 'DATA') + ', impugnando-se o ato de liquidação e, consequentemente, aquela decisão.' : 'O prazo iniciou-se com o ' + _v(p.facto, 'FACTO E DATA') + ' (art. 102.º, n.º 1, do CPPT).', 'A impugnação é deduzida dentro do prazo de três meses (art. 102.º, n.º 1, do CPPT), contado nos termos do art. 20.º, n.º 1, do mesmo Código.'], out, n);
      out.push('II — DOS FACTOS', ''); A(_linhas(p.factos), out, n, '[FACTOS RELEVANTES]');
      out.push('III — DO DIREITO', ''); A(_linhas(p.fund), out, n, '[ILEGALIDADES DO ATO E NORMAS VIOLADAS — ART. 99.º DO CPPT]');
      if (p.garantia) A(['Foi (ou será) prestada garantia idónea, pelo que a execução fiscal que venha a ser instaurada deve ficar suspensa até à decisão (art. 169.º, n.º 1, do CPPT).'], out, n);
      out.push('Termos em que deve a impugnação ser julgada procedente, com a anulação do ato impugnado' + (p.reclprev ? ' e da decisão de indeferimento da reclamação graciosa' : '') + ', o reembolso do que tiver sido pago e o pagamento de juros indemnizatórios, com as legais consequências.', '', 'Valor: ' + _euros(p.valor) + '.', '', 'PROVA', 'Documental: a junta.', 'Testemunhal:');
      L(_linhas(p.testemunhas), out); out.push(''); juntar(out, p.docs);
      return fecho(p, out);
    }
  });

  MINUTAS.push({
    id: 'oposicao_ef', nome: 'Oposição à execução fiscal', area: 'Fiscal',
    desc: 'Petição de oposição em execução fiscal, com os fundamentos taxativos da lei.',
    base: 'Prazo: 30 dias a contar da citação pessoal ou, não a tendo havido, da primeira penhora; ou do facto superveniente (art. 203.º do CPPT). Fundamentos taxativos: art. 204.º (inexistência do imposto, ilegitimidade, falsidade do título, prescrição, falta de notificação da liquidação no prazo de caducidade, entre outros). Apresentação no órgão da execução fiscal: art. 207.º. Garantia e isenção: art. 199.º do CPPT e art. 52.º da LGT.',
    prazo: { d: 30, tipo: 'proc', ev: 'Data da citação pessoal (ou da primeira penhora)', base: 'art. 203.º, n.º 1, do CPPT', nota: 'Confirme a contagem aplicável no caso concreto.' },
    campos: [{ k: 'tribunal', l: 'Tribunal Administrativo e Fiscal' }, { k: 'proc', l: 'N.º do processo de execução fiscal' }, { k: 'orgao', l: 'Órgão da execução fiscal', ph: 'Serviço de Finanças de Leiria' }].concat(ident('a_', 'Oponente')).concat([
      { k: 'divida', l: 'Dívida exequenda (natureza, período, valor)' }, { k: 'cit', l: 'Data da citação ou da primeira penhora' },
      { k: 'fundtipo', l: 'Fundamento principal', t: 'select', o: ['prescrição da dívida exequenda', 'ilegitimidade da pessoa citada', 'falta de notificação da liquidação no prazo de caducidade', 'inexistência do imposto', 'falsidade do título executivo', 'outro fundamento do art. 204.º do CPPT'] },
      { k: 'factos', l: 'Factos que sustentam o fundamento (um por linha)', t: 'area' },
      { k: 'suspensao', l: 'Requerer a suspensão da execução (garantia prestada ou pedido de isenção)', t: 'check' },
      { k: 'testemunhas', l: 'Testemunhas (uma por linha)', t: 'area' }, { k: 'docs', l: 'Documentos (um por linha)', t: 'area' }, LOC]),
    gerar: function (p) {
      var n = { v: 0 }, f = p.fundtipo || 'prescrição da dívida exequenda';
      var out = cab(p).concat(['(apresentada no ' + _v(p.orgao, 'ÓRGÃO DA EXECUÇÃO FISCAL') + ', nos termos do art. 207.º do CPPT)', '', _ident(p, 'a_') + ',', '', 'executado(a) no processo de execução fiscal acima identificado, vem deduzir', '', 'OPOSIÇÃO À EXECUÇÃO FISCAL', '', 'nos termos seguintes:', '', 'I — DA TEMPESTIVIDADE', '']);
      A(['O(A) Oponente foi citado(a) (ou sofreu a primeira penhora) em ' + _v(p.cit, 'DATA') + ', estando em tempo (art. 203.º, n.º 1, do CPPT).', 'A execução visa a cobrança de ' + _v(p.divida, 'DÍVIDA EXEQUENDA') + '.'], out, n);
      out.push('II — DO FUNDAMENTO: ' + f.toUpperCase(), ''); A(_linhas(p.factos), out, n, '[FACTOS QUE PREENCHEM O FUNDAMENTO INVOCADO]');
      A(['O fundamento invocado está previsto no art. 204.º, n.º 1, do CPPT, pelo que a oposição é admissível.'], out, n);
      if (p.suspensao) A(['Foi prestada garantia idónea ou, não sendo possível, requer-se a isenção da sua prestação, por manifesta falta de meios ou prejuízo irreparável (art. 199.º do CPPT e art. 52.º, n.º 4, da LGT), devendo a execução ficar suspensa.'], out, n);
      out.push('Termos em que deve a oposição ser julgada procedente, com a extinção da execução fiscal quanto ao(à) Oponente.', '', 'PROVA', 'Documental: a junta.', 'Testemunhal:');
      L(_linhas(p.testemunhas), out); out.push(''); juntar(out, p.docs, 'procuração forense');
      return fecho(p, out);
    }
  });

  MINUTAS.push({
    id: 'dispensa_garantia', nome: 'Pedido de dispensa (isenção) de garantia', area: 'Fiscal',
    desc: 'Requerimento ao órgão da execução fiscal para suspender a execução sem prestar garantia.',
    base: 'Isenção de garantia por prejuízo irreparável ou manifesta falta de meios, sem atuação dolosa do executado (art. 52.º, n.º 4, da LGT), válida por um ano (n.º 5). Prazo: 15 dias a contar da apresentação do meio de reação; 30 dias se o fundamento for superveniente; decisão em 10 dias (art. 170.º do CPPT). Suspensão da execução: art. 169.º do CPPT e art. 52.º, n.º 1, da LGT.',
    prazo: { d: 15, tipo: 'subst', ev: 'Data de apresentação da reclamação, impugnação ou oposição', base: 'art. 170.º, n.º 1, do CPPT', nota: '30 dias se o fundamento for superveniente (n.º 2).' },
    campos: [{ k: 'orgao', l: 'Órgão da execução fiscal' }, { k: 'proc', l: 'N.º do processo de execução fiscal' }].concat(ident('a_', 'Executado')).concat([
      { k: 'meio', l: 'Meio de reação apresentado e data', ph: 'impugnação judicial apresentada em 2 de outubro de 2026' },
      { k: 'fund', l: 'Fundamento da isenção', t: 'select', o: ['manifesta falta de meios económicos', 'prejuízo irreparável'] },
      { k: 'factos', l: 'Factos (rendimentos, encargos, património, efeitos da garantia; um por linha)', t: 'area' },
      { k: 'docs', l: 'Documentos (um por linha)', t: 'area', ph: 'Declaração de IRS\nExtratos bancários dos últimos 6 meses' }, LOC]),
    gerar: function (p) {
      var n = { v: 0 }, falta = /falta/.test(p.fund || 'falta');
      var out = ['Exmo.(a) Senhor(a) Chefe do', _v(p.orgao, 'ÓRGÃO DA EXECUÇÃO FISCAL'), 'Processo de execução fiscal n.º ' + _v(p.proc, 'N.º'), '', 'ASSUNTO: Pedido de isenção da prestação de garantia', '',
        _ident(p, 'a_') + ', executado(a) no processo acima identificado, tendo apresentado ' + _v(p.meio, 'MEIO DE REAÇÃO E DATA') + ', vem, nos termos do artigo 52.º, n.º 4, da Lei Geral Tributária e do artigo 170.º do CPPT, requerer a', '', 'ISENÇÃO DA PRESTAÇÃO DE GARANTIA', '', 'com os fundamentos seguintes:', ''];
      A(['O pedido é feito dentro dos 15 dias que se seguem à apresentação do meio de reação (art. 170.º, n.º 1, do CPPT).'].concat(_linhas(p.factos)).concat([falta ? 'Dos factos resulta a manifesta falta de meios económicos, revelada pela insuficiência de bens penhoráveis para o pagamento da dívida e acrescido.' : 'Dos factos resulta que a prestação de garantia causaria ao(à) executado(a) prejuízo irreparável.', 'A situação não se deve a qualquer atuação dolosa do(a) executado(a).']), out, n, '[FACTOS]');
      out.push('Termos em que requer a isenção da prestação de garantia e a consequente suspensão da execução fiscal até decisão do meio de reação apresentado (art. 52.º, n.os 1 e 4, da LGT; art. 169.º do CPPT).', '');
      var d = _linhas(p.docs); out.push('Junta: ' + (d.length ? d.join('; ') : '[PROVA DOCUMENTAL DA SITUAÇÃO ECONÓMICA]') + '.');
      return fecho(p, out, 'O(A) Executado(a) / O(A) Advogado(a),');
    }
  });

  /* ===================== DEFESA NA EXECUÇÃO E INJUNÇÃO ===================== */
  MINUTAS.push({
    id: 'oposicao_penhora', nome: 'Oposição à penhora', area: 'Cobrança e execução',
    desc: 'Incidente do executado contra a penhora de bens que não podiam ser penhorados ou na extensão em que o foram.',
    base: 'Fundamentos: inadmissibilidade ou excesso da penhora, penhora imediata de bens que só subsidiariamente respondem, ou de bens que não respondem pela dívida (art. 784.º do CPC). Prazo: 10 dias desde a notificação da penhora; suspensão só com caução (art. 785.º). Na forma sumária, deduz-se em 20 dias com os embargos (art. 856.º). Impenhorabilidade parcial de vencimentos: art. 738.º.',
    prazo: { d: 10, tipo: 'proc', ev: 'Data da notificação do ato da penhora', base: 'art. 785.º, n.º 1, do CPC', nota: 'Em processo sumário com citação após a penhora, o prazo é de 20 dias (art. 856.º, n.º 1, do CPC).' },
    campos: [T, P, { k: 'exec', l: 'Executado (opoente)' }, { k: 'exeq', l: 'Exequente' }, { k: 'notif', l: 'Data da notificação da penhora' },
      { k: 'bens', l: 'Bens penhorados (um por linha)', t: 'area' },
      { k: 'fund', l: 'Fundamento', t: 'select', o: ['inadmissibilidade ou excesso da penhora', 'penhora imediata de bens que só subsidiariamente respondem', 'penhora de bens que não respondem pela dívida'] },
      { k: 'factos', l: 'Factos (um por linha)', t: 'area', ph: 'Foi penhorado 1/2 do vencimento líquido de 1 100 €, quando só pode ser penhorado…' },
      { k: 'caucao', l: 'Oferecer caução para suspender a execução quanto a esses bens', t: 'check' },
      { k: 'testemunhas', l: 'Testemunhas (uma por linha)', t: 'area' }, LOC],
    gerar: function (p) {
      var n = { v: 0 }, b = _linhas(p.bens);
      var out = cab(p).concat([_v(p.exec, 'EXECUTADO') + ', executado(a) nos autos de execução que lhe move ' + _v(p.exeq, 'EXEQUENTE') + ', notificado(a) da penhora em ' + _v(p.notif, 'DATA') + ', vem deduzir', '', 'OPOSIÇÃO À PENHORA,', '', 'com fundamento em ' + (p.fund || 'inadmissibilidade ou excesso da penhora') + ' (art. 784.º do CPC), nos termos seguintes:', '']);
      A(['Foram penhorados os seguintes bens: ' + (b.length ? b.join('; ') : '[BENS PENHORADOS]') + '.'].concat(_linhas(p.factos)), out, n);
      A(['A presente oposição respeita o prazo de 10 dias contado desde a notificação da penhora (art. 785.º, n.º 1, do CPC).'], out, n);
      if (p.caucao) A(['O(A) Executado(a) oferece caução, requerendo a suspensão da execução quanto aos bens a que a oposição respeita (art. 785.º, n.º 3, do CPC).'], out, n);
      out.push('Termos em que deve a oposição ser julgada procedente, ordenando-se o levantamento da penhora ' + (/excesso/.test(p.fund || 'excesso') ? 'ou a sua redução aos limites legais' : 'dos bens indicados') + ', com as legais consequências.', '', 'PROVA', 'Documental: a junta.', 'Testemunhal:');
      L(_linhas(p.testemunhas), out); out.push(''); juntar(out, '');
      return fecho(p, out);
    }
  });

  MINUTAS.push({
    id: 'embargos_terceiro', nome: 'Embargos de terceiro', area: 'Cobrança e execução',
    desc: 'Defesa de quem não é parte no processo contra a penhora ou apreensão de bens seus ou que possui.',
    base: 'Fundamento: penhora ou ato judicial de apreensão ou entrega de bens que ofenda a posse ou direito incompatível de quem não é parte (art. 342.º do CPC; não em processo de insolvência, n.º 2). Cônjuge com posição de terceiro: art. 343.º. Prazo: 30 dias após a diligência ou o conhecimento da ofensa, nunca depois da venda ou adjudicação dos bens; por apenso, com as provas (art. 344.º). Fase introdutória: art. 345.º.',
    prazo: { d: 30, tipo: 'proc', ev: 'Data da diligência ou do conhecimento da ofensa', base: 'art. 344.º, n.º 2, do CPC', nota: 'Nunca depois de os bens terem sido judicialmente vendidos ou adjudicados.' },
    campos: [T, P].concat(ident('a_', 'Embargante')).concat([
      { k: 'exeq', l: 'Exequente (embargado)' }, { k: 'exec', l: 'Executado (embargado)' },
      { k: 'diligencia', l: 'Diligência ofensiva e data', ph: 'penhora do veículo de matrícula AA-00-AA, em 5 de junho de 2026' }, { k: 'conhec', l: 'Data em que o embargante teve conhecimento (se posterior)' },
      { k: 'direito', l: 'Direito do embargante', t: 'select', o: ['propriedade', 'posse', 'outro direito incompatível com a diligência'] },
      { k: 'factos', l: 'Factos que demonstram o direito (um por linha)', t: 'area', ph: 'O veículo foi comprado pelo embargante em 2024, por 9 000 €, conforme fatura…' },
      { k: 'conjuge', l: 'O embargante é cônjuge do executado e defende bens próprios ou comuns', t: 'check' },
      { k: 'testemunhas', l: 'Testemunhas (uma por linha)', t: 'area' }, { k: 'docs', l: 'Documentos (um por linha)', t: 'area' }, LOC]),
    gerar: function (p) {
      var n = { v: 0 };
      var out = cab(p).concat([_ident(p, 'a_') + ',', '', 'vem, por apenso aos autos acima identificados, em que é exequente ' + _v(p.exeq, 'EXEQUENTE') + ' e executado(a) ' + _v(p.exec, 'EXECUTADO') + ', deduzir', '', 'EMBARGOS DE TERCEIRO,', '', 'contra ambos, nos termos seguintes:', '']);
      A(['O(A) Embargante não é parte na causa.', 'Nos autos foi realizada a seguinte diligência: ' + _v(p.diligencia, 'DILIGÊNCIA E DATA') + '.'].concat(_linhas(p.factos)).concat([
        'O(A) Embargante é titular de ' + (p.direito || 'propriedade') + ' sobre os bens atingidos, direito incompatível com a diligência (art. 342.º do CPC (n.º 1)).',
        p.conjuge ? 'Sendo cônjuge do executado, o(a) Embargante defende, sem necessidade de autorização do outro cônjuge, bens indevidamente atingidos pela diligência (art. 343.º do CPC).' : null,
        'Os embargos são deduzidos nos 30 dias seguintes à diligência' + ((p.conhec || '').trim() ? ' ou ao conhecimento da ofensa, ocorrido em ' + p.conhec.trim() : '') + ', não tendo os bens sido vendidos nem adjudicados (art. 344.º, n.º 2, do CPC).']).filter(Boolean), out, n);
      out.push('Termos em que devem os embargos ser recebidos, ordenando-se a suspensão da execução quanto aos bens em causa, e, a final, julgados procedentes, com o levantamento da penhora e o reconhecimento do direito do(a) Embargante.', '', 'PROVA', 'Documental: a junta.', 'Testemunhal:');
      L(_linhas(p.testemunhas), out); out.push(''); juntar(out, p.docs);
      return fecho(p, out);
    }
  });

  MINUTAS.push({
    id: 'oposicao_injuncao', nome: 'Oposição à injunção', area: 'Cobrança e execução',
    desc: 'Defesa do requerido no procedimento de injunção, a apresentar no prazo da notificação.',
    base: 'O requerido tem 15 dias, desde que é notificado, para pagar ou se opor (art. 12.º do regime anexo ao DL n.º 269/98). Com a oposição, o processo é apresentado à distribuição e segue como ação declarativa (ação especial até 15 000 € ou forma aplicável às transações comerciais). Sem oposição, é aposta fórmula executória e a defesa posterior fica muito limitada (art. 857.º do CPC).',
    prazo: { d: 15, tipo: 'proc', ev: 'Data da notificação do requerimento de injunção', base: 'art. 12.º do regime anexo ao DL n.º 269/98', nota: 'Prazo contínuo, suspenso em férias judiciais; confirme o termo no aviso recebido.' },
    campos: [{ k: 'bni', l: 'N.º do processo de injunção' }, { k: 'reqte', l: 'Requerente' }].concat(ident('a_', 'Requerido (opoente)')).concat([
      { k: 'notif', l: 'Data da notificação' }, { k: 'valor', l: 'Valor reclamado (€)' },
      { k: 'excecoes', l: 'Exceções (incompetência, prescrição, pagamento, compensação…; uma por linha)', t: 'area' },
      { k: 'impugna', l: 'Factos do requerimento que impugna e versão do requerido (um por linha)', t: 'area' },
      { k: 'testemunhas', l: 'Testemunhas (uma por linha)', t: 'area' }, { k: 'docs', l: 'Documentos (um por linha)', t: 'area' }, LOC]),
    gerar: function (p) {
      var n = { v: 0 }, ex = _linhas(p.excecoes);
      var out = ['Exmo.(a) Senhor(a) Juiz(a) de Direito', 'Balcão Nacional de Injunções', 'Processo de injunção n.º ' + _v(p.bni, 'N.º'), '', _ident(p, 'a_') + ',', '', 'requerido(a) no procedimento de injunção que lhe move ' + _v(p.reqte, 'REQUERENTE') + ', notificado(a) em ' + _v(p.notif, 'DATA') + ', vem deduzir', '', 'OPOSIÇÃO,', '', 'nos termos seguintes:', ''];
      if (ex.length) { out.push('I — POR EXCEÇÃO', ''); A(ex, out, n); }
      out.push((ex.length ? 'II' : 'I') + ' — POR IMPUGNAÇÃO', ''); A(_linhas(p.impugna), out, n, '[FACTOS DO REQUERIMENTO QUE SÃO FALSOS OU INCOMPLETOS E VERSÃO DO REQUERIDO]');
      A(['Não é devida ao(à) Requerente a quantia de ' + _euros(p.valor) + ' reclamada.'], out, n);
      out.push('Termos em que deve a oposição ser julgada procedente e o(a) Requerido(a) absolvido(a) do pedido, com as legais consequências, seguindo os autos para distribuição.', '', 'PROVA', 'Documental: a junta.', 'Testemunhal:');
      L(_linhas(p.testemunhas), out); out.push(''); juntar(out, p.docs);
      return fecho(p, out);
    }
  });

  /* ===================== PROCESSO PENAL: LIBERDADE E MEDIDAS DE COAÇÃO ===================== */
  MINUTAS.push({
    id: 'habeas_corpus', nome: 'Petição de habeas corpus (prisão ilegal)', area: 'Processo Penal',
    desc: 'Pedido ao Supremo Tribunal de Justiça para fazer cessar uma prisão ilegal.',
    base: 'Fundamentos taxativos: prisão efetuada ou ordenada por entidade incompetente, motivada por facto que não a permite, ou mantida para além dos prazos legais ou judiciais (art. 222.º do CPP). A petição, em duplicado, é endereçada ao Presidente do STJ mas entregue à autoridade que mantém a prisão; pode ser assinada por qualquer cidadão no gozo dos direitos políticos. Deliberação em 8 dias (art. 223.º). Garantia constitucional: art. 31.º da CRP. Não há litispendência com o recurso da medida de coação (art. 219.º, n.º 2).',
    campos: [{ k: 'autoridade', l: 'Autoridade que mantém a prisão', ph: 'Juiz de Instrução Criminal de Lisboa — Processo n.º …' }, { k: 'preso', l: 'Nome do preso' }, { k: 'ep', l: 'Estabelecimento prisional' },
      { k: 'subscritor', l: 'Quem subscreve (se não for o preso)', ph: 'Advogado(a) / cidadão no gozo dos direitos políticos' },
      { k: 'fund', l: 'Fundamento', t: 'select', o: ['prisão mantida para além dos prazos legais ou judiciais', 'prisão efetuada ou ordenada por entidade incompetente', 'prisão por facto que não admite privação da liberdade'] },
      { k: 'factos', l: 'Factos e datas (início da prisão, decisões, prazos; um por linha)', t: 'area', ph: 'Foi aplicada prisão preventiva em 4 de março de 2026.\nAté hoje não foi deduzida acusação.' },
      { k: 'docs', l: 'Documentos (um por linha)', t: 'area' }, LOC],
    gerar: function (p) {
      var n = { v: 0 }, f = p.fund || 'prisão mantida para além dos prazos legais ou judiciais';
      var out = ['Exmo. Senhor Presidente do Supremo Tribunal de Justiça', '(entregue a ' + _v(p.autoridade, 'AUTORIDADE QUE MANTÉM A PRISÃO') + ')', '',
        ((p.subscritor || '').trim() ? p.subscritor.trim() + ', em favor de ' : '') + _v(p.preso, 'NOME DO PRESO') + ', atualmente preso(a) no ' + _v(p.ep, 'ESTABELECIMENTO PRISIONAL') + ', vem, ao abrigo do artigo 31.º da Constituição e dos artigos 222.º e 223.º do Código de Processo Penal, requerer a providência de', '', 'HABEAS CORPUS', '', 'com os fundamentos seguintes:', ''];
      A(_linhas(p.factos), out, n, '[FACTOS: DATA E ORIGEM DA PRISÃO, DECISÕES PROFERIDAS E PRAZOS APLICÁVEIS]');
      var al = /prazos/.test(f) ? 'c)' : /incompetente/.test(f) ? 'a)' : 'b)';
      A(['A prisão é ilegal por se verificar o fundamento da alínea ' + al + ' do n.º 2 do artigo 222.º do CPP: ' + f + '.', /prazos/.test(f) ? 'Os prazos máximos de prisão preventiva constam do artigo 215.º do CPP e foram ultrapassados, como resulta das datas indicadas.' : 'Não existe base legal que sustente a privação da liberdade.'], out, n);
      out.push('Termos em que requer que seja declarada ilegal a prisão e ordenada a imediata libertação de ' + _v(p.preso, 'NOME DO PRESO') + ' (art. 223.º, n.º 4, do CPP).', '', 'Apresenta-se em duplicado.', '');
      var d = _linhas(p.docs); out.push('Junta: ' + (d.length ? d.join('; ') : '[CÓPIA DAS DECISÕES E DOCUMENTOS QUE COMPROVEM AS DATAS]') + '.');
      return fecho(p, out, 'O(A) Requerente / O(A) Advogado(a),');
    }
  });

  MINUTAS.push({
    id: 'hc_detencao', nome: 'Requerimento de apresentação imediata do detido ao juiz', area: 'Processo Penal',
    desc: 'Habeas corpus por detenção ilegal, dirigido ao juiz de instrução da área onde o detido se encontra.',
    base: 'Fundamentos: prazo de apresentação ao juiz ultrapassado, local de detenção ilegal, entidade incompetente ou facto que não admite detenção (art. 220.º do CPP). O próprio detido ou qualquer cidadão com direitos políticos pode assiná-lo. Prazo de apresentação ao juiz: 48 horas (art. 28.º da CRP; art. 141.º e art. 254.º do CPP).',
    campos: [{ k: 'tribunal', l: 'Juízo de Instrução Criminal da área da detenção' }, { k: 'detido', l: 'Nome do detido' }, { k: 'sitio', l: 'Local onde se encontra detido', ph: 'Esquadra da PSP de …' },
      { k: 'autoridade', l: 'Autoridade à ordem da qual está detido' }, { k: 'hora', l: 'Data e hora da detenção' },
      { k: 'fund', l: 'Fundamento', t: 'select', o: ['ultrapassado o prazo de apresentação ao juiz', 'detenção em local não permitido por lei', 'detenção feita ou ordenada por entidade incompetente', 'detenção por facto que a não admite'] },
      { k: 'factos', l: 'Factos (um por linha)', t: 'area' }, { k: 'subscritor', l: 'Quem subscreve (se não for o detido)' }, LOC],
    gerar: function (p) {
      var n = { v: 0 }, f = p.fund || 'ultrapassado o prazo de apresentação ao juiz';
      var out = ['Exmo.(a) Senhor(a) Juiz(a) de Instrução Criminal', _v(p.tribunal, 'JUÍZO DE INSTRUÇÃO CRIMINAL'), '', ((p.subscritor || '').trim() ? p.subscritor.trim() + ', em favor de ' : '') + _v(p.detido, 'NOME DO DETIDO') + ', detido(a) em ' + _v(p.sitio, 'LOCAL DA DETENÇÃO') + ' à ordem de ' + _v(p.autoridade, 'AUTORIDADE') + ', vem, nos termos do artigo 220.º do Código de Processo Penal, requerer a', '', 'IMEDIATA APRESENTAÇÃO JUDICIAL DO DETIDO', '', 'com os fundamentos seguintes:', ''];
      A(['A detenção ocorreu em ' + _v(p.hora, 'DATA E HORA') + '.'].concat(_linhas(p.factos)).concat(['Verifica-se o seguinte fundamento: ' + f + ' (art. 220.º, n.º 1, do CPP).', /prazo/.test(f) ? 'A detenção deve ser submetida a apreciação judicial no prazo máximo de 48 horas (art. 28.º da CRP (n.º 1); art. 254.º do CPP (al. a))), prazo já ultrapassado.' : null]).filter(Boolean), out, n);
      out.push('Termos em que requer que seja ordenada a imediata apresentação de ' + _v(p.detido, 'NOME DO DETIDO') + ' ao juiz, com as legais consequências.', '');
      return fecho(p, out, 'O(A) Requerente / O(A) Advogado(a),');
    }
  });

  MINUTAS.push({
    id: 'alt_coacao', nome: 'Requerimento de revogação ou substituição de medida de coação', area: 'Processo Penal',
    desc: 'Pedido ao juiz para revogar ou atenuar a medida de coação aplicada, por ilegalidade ou alteração das circunstâncias.',
    base: 'Revogação quando a medida foi aplicada fora das hipóteses legais ou deixaram de subsistir as circunstâncias que a justificaram; substituição por medida menos grave quando as exigências cautelares se atenuem (art. 212.º do CPP). Princípios da necessidade, adequação, proporcionalidade e subsidiariedade (art. 193.º). Perigos concretos exigidos (art. 204.º). Reexame trimestral da prisão preventiva (art. 213.º). Alternativa: recurso da decisão, julgado em 30 dias (art. 219.º).',
    campos: [T, P, { k: 'arg', l: 'Nome do arguido' }, { k: 'medida', l: 'Medida aplicada e data', ph: 'prisão preventiva, aplicada em 10 de fevereiro de 2026' },
      { k: 'pedido', l: 'O que se pede', t: 'select', o: ['revogação da medida', 'substituição por medida menos gravosa'] },
      { k: 'alternativa', l: 'Medida alternativa proposta', ph: 'obrigação de permanência na habitação com vigilância eletrónica' },
      { k: 'factos', l: 'Factos novos ou circunstâncias alteradas (um por linha)', t: 'area', ph: 'O arguido obteve contrato de trabalho.\nAs testemunhas já foram inquiridas.' },
      { k: 'ilegal', l: 'Ilegalidades da medida, se houver (uma por linha)', t: 'area' },
      { k: 'docs', l: 'Documentos (um por linha)', t: 'area' }, LOC],
    gerar: function (p) {
      var n = { v: 0 }, rev = /revoga/.test(p.pedido || ''), il = _linhas(p.ilegal);
      var out = cab(p).concat([_v(p.arg, 'ARGUIDO') + ', arguido(a) nos autos à margem identificados, sujeito(a) a ' + _v(p.medida, 'MEDIDA DE COAÇÃO E DATA') + ', vem, ao abrigo do artigo 212.º do Código de Processo Penal, requerer a', '', (rev ? 'REVOGAÇÃO' : 'SUBSTITUIÇÃO') + ' DA MEDIDA DE COAÇÃO', '', 'com os fundamentos seguintes:', '']);
      if (il.length) { out.push('I — DA ILEGALIDADE DA MEDIDA', ''); A(il, out, n); }
      out.push((il.length ? 'II' : 'I') + ' — DA ALTERAÇÃO DAS CIRCUNSTÂNCIAS', ''); A(_linhas(p.factos), out, n, '[FACTOS POSTERIORES QUE AFASTAM OU ATENUAM OS PERIGOS DO ART. 204.º DO CPP]');
      A([rev ? 'Deixaram de subsistir as circunstâncias que justificaram a aplicação da medida (art. 212.º, n.º 1, al. b), do CPP).' : 'Verifica-se uma atenuação das exigências cautelares, impondo-se a substituição por medida menos grave (art. 212.º, n.º 3, do CPP).', 'As medidas de coação devem ser necessárias, adequadas e proporcionais, e as privativas da liberdade só se aplicam quando as outras forem insuficientes (art. 193.º do CPP).'], out, n);
      out.push('Termos em que requer ' + (rev ? 'a revogação da medida de coação aplicada, mantendo-se apenas o termo de identidade e residência' : 'a substituição da medida aplicada por ' + _v(p.alternativa, 'MEDIDA MENOS GRAVOSA')) + ', ouvido o Ministério Público.', '');
      var d = _linhas(p.docs); if (d.length) out.push('Junta: ' + d.join('; ') + '.');
      return fecho(p, out, 'O(A) Defensor(a),');
    }
  });

  MINUTAS.push({
    id: 'interv_hier', nome: 'Requerimento de intervenção hierárquica', area: 'Processo Penal',
    desc: 'Pedido ao superior hierárquico do magistrado do MP para que seja deduzida acusação ou prossiga a investigação após arquivamento.',
    base: 'O imediato superior hierárquico pode determinar que seja deduzida acusação ou que prossigam as investigações, nos 20 dias posteriores ao fim do prazo da instrução; quem podia requerer a instrução e preferiu não o fazer (assistente ou denunciante que possa sê-lo) pode provocar esta intervenção dentro desse mesmo prazo (art. 278.º do CPP). Prazo do requerimento de abertura de instrução: 20 dias (art. 287.º, n.º 1).',
    prazo: { d: 20, tipo: 'proc', ev: 'Data da notificação do despacho de arquivamento', base: 'art. 278.º, n.º 2, e art. 287.º, n.º 1, do CPP', nota: 'Mesmo prazo do requerimento de abertura de instrução; os dois meios são alternativos.' },
    campos: [{ k: 'tribunal', l: 'Procuradoria / DIAP', ph: 'DIAP de Coimbra' }, P, { k: 'req', l: 'Requerente (assistente ou denunciante)' }, { k: 'qual', l: 'Qualidade', t: 'select', o: ['assistente', 'denunciante que pode constituir-se assistente'] },
      { k: 'notif', l: 'Data da notificação do arquivamento' }, { k: 'crime', l: 'Crime denunciado' },
      { k: 'erros', l: 'Razões por que o arquivamento não se justifica (uma por linha)', t: 'area' },
      { k: 'diligencias', l: 'Diligências de investigação a realizar (uma por linha)', t: 'area' },
      { k: 'pedido', l: 'O que se pede', t: 'select', o: ['que prossigam as investigações', 'que seja deduzida acusação'] }, LOC],
    gerar: function (p) {
      var n = { v: 0 }, dl = _linhas(p.diligencias);
      var out = ['Exmo.(a) Senhor(a) Procurador(a)-Geral Regional / Imediato Superior Hierárquico', _v(p.tribunal, 'PROCURADORIA OU DIAP'), 'Inquérito n.º ' + _v(p.proc, 'N.º'), '',
        _v(p.req, 'REQUERENTE') + ', ' + (p.qual || 'assistente') + ' nos autos de inquérito acima identificados, notificado(a) em ' + _v(p.notif, 'DATA') + ' do despacho de arquivamento, não pretendendo requerer a abertura de instrução, vem, ao abrigo do artigo 278.º do Código de Processo Penal, suscitar a', '', 'INTERVENÇÃO HIERÁRQUICA', '', 'nos termos seguintes:', ''];
      A(['Investiga-se nos autos a prática de ' + _v(p.crime, 'CRIME') + '.'].concat(_linhas(p.erros)), out, n, '[INSUFICIÊNCIAS DA INVESTIGAÇÃO OU INDÍCIOS DESCONSIDERADOS]');
      if (dl.length) { A(['Impõe-se a realização das seguintes diligências: ' + dl.join('; ') + '.'], out, n); }
      A(['O requerimento é apresentado dentro do prazo que valeria para pedir a instrução (art. 278.º do CPP (n.º 2); art. 287.º do CPP (n.º 1)).'], out, n);
      out.push('Termos em que requer que seja determinado ' + (/acusa/.test(p.pedido || '') ? 'que o Ministério Público deduza acusação pelos factos indiciados' : 'o prosseguimento das investigações, com a realização das diligências indicadas e fixação de prazo para o seu cumprimento') + ' (art. 278.º, n.º 1, do CPP).', '');
      return fecho(p, out);
    }
  });
})();

/* LEXDESK — minutas profissionais, lote 4: incidentes do processo civil e minutas do trabalhador (modelos originais) */
(function () {
  if (typeof MINUTAS === 'undefined') return;
  var A = function (l, out, n, vazio) { (l.length ? l : [vazio]).forEach(function (f) { n.v++; out.push(n.v + '.º', f, ''); }); };
  var L = function (l, out, vazio) { if (l.length) l.forEach(function (t, i) { out.push((i + 1) + '. ' + t); }); else out.push('1. ' + (vazio || '[NOME, PROFISSÃO E MORADA]')); };
  var fecho = function (p, out, quem) { out.push('', _v(p.local, 'LOCAL') + ', ' + _hoje() + '.', '', quem || 'O(A) Advogado(a),', '', '_______________________________'); return out.join('\n'); };
  var cab = function (p) { var c = ['Exmo.(a) Senhor(a) Juiz(a) de Direito', _v(p.tribunal, 'TRIBUNAL E JUÍZO')]; if ((p.proc || '').trim()) c.push('Processo n.º ' + p.proc.trim()); c.push(''); return c; };
  var T = { k: 'tribunal', l: 'Tribunal e juízo' }, P = { k: 'proc', l: 'N.º do processo' }, LOC = { k: 'local', l: 'Local' };
  var ident = function (pre, quem) { return [{ k: pre + 'nome', l: quem + ' — nome ou firma' }, { k: pre + 'estado', l: quem + ' — estado civil (se pessoa singular)' }, { k: pre + 'prof', l: quem + ' — profissão (se pessoa singular)' }, { k: pre + 'cc', l: quem + ' — n.º de identificação civil ou de pessoa coletiva' }, { k: pre + 'nif', l: quem + ' — NIF / NIPC' }, { k: pre + 'morada', l: quem + ' — morada ou sede' }]; };
  var parte = { k: 'parte', l: 'Parte que requer (nome e posição: autor/réu)', ph: 'Maria Silva, Autora' };

  /* ===================== INCIDENTES DO PROCESSO CIVIL ===================== */
  MINUTAS.push({
    id: 'art_superveniente', nome: 'Articulado superveniente', area: 'Processo Civil',
    desc: 'Alegação de factos constitutivos, modificativos ou extintivos ocorridos ou conhecidos depois dos articulados.',
    base: 'Factos supervenientes, objetiva ou subjetivamente, até ao encerramento da discussão, com prova da superveniência (art. 588.º do CPC, n.os 1 e 2). Momento: na audiência prévia; dentro de 10 dias depois de notificada a data do julgamento, quando não tenha havido audiência prévia; ou na audiência final (n.º 3). Rejeição se apresentado tarde por culpa da parte ou se os factos forem irrelevantes; resposta da parte contrária em 10 dias (n.º 4).',
    prazo: { d: 10, tipo: 'proc', ev: 'Notificação da data da audiência final (sem audiência prévia)', base: 'art. 588.º, n.º 3, al. b), do CPC', nota: 'Só para o caso da alínea b); nos outros, o momento é a audiência prévia ou a audiência final.' },
    campos: [T, P, parte, { k: 'contraparte', l: 'Parte contrária' },
      { k: 'tipo', l: 'Natureza dos factos', t: 'select', o: ['constitutivos do direito', 'modificativos do direito', 'extintivos do direito'] },
      { k: 'super', l: 'Superveniência', t: 'select', o: ['factos ocorridos depois do termo dos prazos dos articulados', 'factos anteriores de que a parte só teve conhecimento depois'] },
      { k: 'quando', l: 'Data em que os factos ocorreram ou foram conhecidos' },
      { k: 'factos', l: 'Factos novos (um por linha)', t: 'area', ph: 'Em 2 de outubro de 2026, o réu pagou 5 000 € por conta da dívida…' },
      { k: 'efeito', l: 'Efeito sobre o pedido ou a defesa', ph: 'reduz o pedido para 7 000 €' },
      { k: 'testemunhas', l: 'Prova: testemunhas (uma por linha)', t: 'area' }, { k: 'docs', l: 'Prova: documentos (um por linha)', t: 'area' }, LOC],
    gerar: function (p) {
      var n = { v: 0 }, conh = /conhecimento/.test(p.super || '');
      var out = cab(p).concat([_v(p.parte, 'PARTE REQUERENTE') + ', nos autos à margem identificados em que é parte contrária ' + _v(p.contraparte, 'PARTE CONTRÁRIA') + ', vem, ao abrigo do artigo 588.º do Código de Processo Civil, apresentar', '', 'ARTICULADO SUPERVENIENTE,', '', 'nos termos seguintes:', '', 'I — DA SUPERVENIÊNCIA', '']);
      A([conh ? 'Os factos que se alegam são anteriores, mas a parte só deles teve conhecimento em ' + _v(p.quando, 'DATA') + ', depois de findos os prazos dos articulados, o que se prova pelos meios adiante indicados (art. 588.º, n.º 2, do CPC).' : 'Os factos que se alegam ocorreram em ' + _v(p.quando, 'DATA') + ', depois de terminados os prazos dos articulados (art. 588.º, n.º 2, do CPC).', 'O presente articulado é oferecido no momento processual próprio (art. 588.º, n.º 3, do CPC).'], out, n);
      out.push('II — DOS FACTOS SUPERVENIENTES', ''); A(_linhas(p.factos), out, n, '[FACTOS NOVOS, DESCRITOS EM ARTIGOS]');
      A(['Trata-se de factos ' + (p.tipo || 'modificativos do direito') + ', com relevo para a decisão da causa, que ' + _v(p.efeito, 'EFEITO NO PEDIDO OU NA DEFESA') + '.'], out, n);
      out.push('Termos em que requer que o presente articulado seja admitido, notificando-se a parte contrária para responder, e que os factos nele alegados sejam incluídos nos temas da prova e considerados na decisão.', '', 'PROVA', 'Testemunhal:'); L(_linhas(p.testemunhas), out);
      var d = _linhas(p.docs); out.push('', 'Junta: ' + (d.length ? d.join('; ') : '[DOCUMENTOS]') + '.');
      return fecho(p, out);
    }
  });

  MINUTAS.push({
    id: 'justo_impedimento', nome: 'Requerimento de justo impedimento', area: 'Processo Civil',
    desc: 'Pedido para praticar um ato fora do prazo, por evento não imputável à parte nem ao mandatário.',
    base: 'Justo impedimento: acontecimento alheio à vontade e à culpa da parte e do mandatário que impeça a prática do ato a tempo (art. 140.º do CPC, n.º 1). A prova acompanha o requerimento; depois de ouvir a outra parte, o juiz deixa praticar o ato se der o impedimento como provado e se a parte tiver agido logo que ele terminou (n.º 2). Conhecimento oficioso se o facto for notório e previsível a impossibilidade (n.º 3). Alternativa sem justificação: 3 dias úteis com multa (art. 139.º, n.º 5).',
    campos: [T, P, parte, { k: 'ato', l: 'Ato que não foi praticado no prazo', ph: 'apresentação da contestação' }, { k: 'termo', l: 'Data em que terminava o prazo' },
      { k: 'evento', l: 'Evento impeditivo (factos, um por linha)', t: 'area', ph: 'No dia 3, o mandatário sofreu um enfarte e esteve internado até ao dia 12…' },
      { k: 'cessou', l: 'Data em que o impedimento cessou' }, { k: 'pratica', l: 'Praticar o ato com este requerimento (juntar a peça)', t: 'check' },
      { k: 'testemunhas', l: 'Testemunhas (uma por linha)', t: 'area' }, { k: 'docs', l: 'Documentos (um por linha)', t: 'area', ph: 'Declaração de internamento hospitalar' }, LOC],
    gerar: function (p) {
      var n = { v: 0 };
      var out = cab(p).concat([_v(p.parte, 'PARTE REQUERENTE') + ', nos autos à margem identificados, vem, ao abrigo do artigo 140.º do Código de Processo Civil, invocar', '', 'JUSTO IMPEDIMENTO', '', 'quanto à ' + _v(p.ato, 'ATO PROCESSUAL') + ', nos termos seguintes:', '']);
      A(['O prazo para a ' + _v(p.ato, 'ATO') + ' terminava em ' + _v(p.termo, 'DATA') + '.'].concat(_linhas(p.evento)).concat(['O evento descrito não é imputável à parte nem ao seu mandatário e impediu a prática atempada do ato (art. 140.º, n.º 1, do CPC).', 'O impedimento cessou em ' + _v(p.cessou, 'DATA') + ', apresentando-se a parte a requerer logo de seguida e oferecendo desde já a prova (art. 140.º, n.º 2, do CPC).']), out, n, '[FACTOS]');
      out.push('Termos em que requer que, ouvida a parte contrária, seja julgado verificado o justo impedimento e admitida a ' + _v(p.ato, 'PRÁTICA DO ATO') + ' fora do prazo' + (p.pratica ? ', que desde já se pratica com a peça que se junta' : '') + '.', '', 'PROVA', 'Testemunhal:');
      L(_linhas(p.testemunhas), out); var d = _linhas(p.docs); out.push('', 'Junta: ' + (d.length ? d.join('; ') : '[PROVA DO IMPEDIMENTO]') + (p.pratica ? '; peça processual em falta' : '') + '.');
      return fecho(p, out);
    }
  });

  MINUTAS.push({
    id: 'arguicao_nulidade', nome: 'Arguição de nulidade processual', area: 'Processo Civil',
    desc: 'Requerimento para que seja declarada a nulidade de um ato praticado ou omitido no processo.',
    base: 'Nulidades secundárias: prática de ato não admitido ou omissão de ato ou formalidade prescrita, quando a lei o diga ou quando o vício seja capaz de pesar no julgamento; anulam-se os termos dependentes (art. 195.º do CPC). Momento: estando presente, até ao fim do ato; não estando, conta-se da primeira intervenção ou notificação posterior em que devesse conhecer o vício (art. 199.º, n.º 1). Prazo geral de 10 dias (art. 149.º, n.º 1).',
    prazo: { d: 10, tipo: 'proc', ev: 'Primeira intervenção ou notificação após a nulidade', base: 'art. 149.º, n.º 1, e art. 199.º, n.º 1, do CPC', nota: 'Se a parte esteve presente no ato, a arguição faz-se antes de este terminar.' },
    campos: [T, P, parte, { k: 'ato', l: 'Ato praticado ou omitido', ph: 'omissão da notificação do relatório pericial ao réu' }, { k: 'conhec', l: 'Quando teve conhecimento (intervenção ou notificação e data)' },
      { k: 'norma', l: 'Norma que prescreve o ato ou formalidade', ph: 'art. 485.º, n.º 1, do CPC' },
      { k: 'influencia', l: 'Como a irregularidade influi no exame ou na decisão da causa (um por linha)', t: 'area' },
      { k: 'termos', l: 'Atos subsequentes que dependem do ato nulo (um por linha)', t: 'area' }, LOC],
    gerar: function (p) {
      var n = { v: 0 }, t = _linhas(p.termos);
      var out = cab(p).concat([_v(p.parte, 'PARTE REQUERENTE') + ', nos autos à margem identificados, vem, ao abrigo dos artigos 195.º e 199.º do Código de Processo Civil, arguir a', '', 'NULIDADE', '', 'nos termos seguintes:', '']);
      A(['Nos autos verificou-se o seguinte: ' + _v(p.ato, 'ATO PRATICADO OU OMITIDO') + '.', 'Esse ato ou formalidade é imposto pelo ' + _v(p.norma, 'NORMA') + ', pelo que a sua ' + (/omiss/.test(p.ato || '') ? 'omissão' : 'prática nos termos descritos') + ' constitui irregularidade processual.'].concat(_linhas(p.influencia)).concat(['A irregularidade pode influir no exame e na decisão da causa, produzindo nulidade (art. 195.º, n.º 1, do CPC).', 'A parte teve conhecimento do vício em ' + _v(p.conhec, 'INTERVENÇÃO OU NOTIFICAÇÃO E DATA') + ', estando em tempo (art. 199.º, n.º 1, e art. 149.º, n.º 1, do CPC).']), out, n, '[INFLUÊNCIA NA DECISÃO]');
      out.push('Termos em que requer que seja declarada a nulidade arguida' + (t.length ? ', com a anulação dos termos subsequentes que dela dependem — ' + t.join('; ') + ' — (art. 195.º, n.º 2, do CPC)' : '') + ', ordenando-se a repetição do ato com observância da lei.', '');
      return fecho(p, out);
    }
  });

  MINUTAS.push({
    id: 'req_probatorio', nome: 'Requerimento probatório e rol de testemunhas', area: 'Processo Civil',
    desc: 'Indicação ou alteração dos meios de prova e aditamento do rol de testemunhas antes da audiência final.',
    base: 'Limite de 10 testemunhas por parte para os fundamentos da ação ou da defesa (metade nas ações até à alçada da 1.ª instância), mais 10 em caso de reconvenção; as excedentes têm-se por não escritas, salvo autorização do juiz (art. 511.º do CPC). Alteração do requerimento probatório na audiência prévia; o rol pode ser aditado ou alterado enquanto faltarem pelo menos 20 dias para o julgamento, e a outra parte pode fazer o mesmo em 5 dias; as testemunhas aditadas são apresentadas pela parte (art. 598.º).',
    campos: [T, P, parte, { k: 'modo', l: 'Finalidade', t: 'select', o: ['alteração do requerimento probatório na audiência prévia', 'aditamento ou alteração do rol de testemunhas (até 20 dias antes da audiência)'] },
      { k: 'audiencia', l: 'Data da audiência final (se aditamento)' },
      { k: 'testemunhas', l: 'Testemunhas (nome, profissão, morada; uma por linha)', t: 'area' },
      { k: 'apresentar', l: 'Testemunhas a apresentar pela parte (indicar quais, se nem todas)' },
      { k: 'documentos', l: 'Documentos a juntar (um por linha)', t: 'area' },
      { k: 'pericia', l: 'Perícia requerida (objeto e quesitos)', t: 'area' },
      { k: 'declaracoes', l: 'Requerer declarações de parte (indicar a parte e os factos)', t: 'area' }, LOC],
    gerar: function (p) {
      var adit = /aditamento/.test(p.modo || ''), tl = _linhas(p.testemunhas), dl = _linhas(p.documentos), per = _linhas(p.pericia), dec = _linhas(p.declaracoes);
      var out = cab(p).concat([_v(p.parte, 'PARTE REQUERENTE') + ', nos autos à margem identificados, vem, nos termos dos artigos 511.º e 598.º do Código de Processo Civil, ' + (adit ? 'aditar e alterar o seu rol de testemunhas, o que faz com antecedência não inferior a 20 dias relativamente à audiência final designada para ' + _v(p.audiencia, 'DATA') : 'alterar o seu requerimento probatório') + ', nos termos seguintes:', '', 'I — PROVA TESTEMUNHAL', '']);
      L(tl, out, '[NOME, PROFISSÃO E MORADA — MÁXIMO DE 10 TESTEMUNHAS (ART. 511.º DO CPC)]');
      if (tl.length > 10) out.push('', '(Nota: o rol excede o limite legal de 10 testemunhas; as excedentes consideram-se não escritas, salvo admissão pelo juiz — art. 511.º, n.os 3 e 4, do CPC.)');
      if (adit) out.push('', 'As testemunhas ' + ((p.apresentar || '').trim() ? p.apresentar.trim() : 'aditadas') + ' serão apresentadas pela parte (art. 598.º, n.º 3, do CPC).');
      if (dl.length) { out.push('', 'II — PROVA DOCUMENTAL'); dl.forEach(function (d, i) { out.push('Documento n.º ' + (i + 1) + ': ' + d); }); }
      if (per.length) { out.push('', (dl.length ? 'III' : 'II') + ' — PROVA PERICIAL', 'Requer-se a realização de perícia com o seguinte objeto e quesitos:'); per.forEach(function (x, i) { out.push((i + 1) + ') ' + x); }); }
      if (dec.length) { out.push('', 'DECLARAÇÕES DE PARTE'); dec.forEach(function (x) { out.push('— ' + x); }); }
      out.push('', 'Requer que seja admitida a prova ora indicada' + (adit ? ', notificando-se a parte contrária, que pode igualmente alterar o seu rol em 5 dias (art. 598.º do CPC (n.º 2))' : '') + '.');
      return fecho(p, out);
    }
  });

  /* ===================== TRABALHO: MINUTAS DO TRABALHADOR ===================== */
  MINUTAS.push({
    id: 'denuncia_trab', nome: 'Denúncia do contrato pelo trabalhador (aviso prévio)', area: 'Trabalho',
    desc: 'Carta de demissão com o aviso prévio legal, calculado conforme a antiguidade ou a duração do contrato a termo.',
    base: 'Denúncia sem justa causa, por escrito, com aviso prévio de 30 dias (até 2 anos de antiguidade) ou 60 dias (mais de 2 anos); pode ser alargado até 6 meses para cargos de direção ou responsabilidade (art. 400.º do CT, n.os 1 e 2). Contrato a termo: 30 ou 15 dias, conforme dure pelo menos 6 meses ou menos (n.º 3). Falta de aviso prévio: indemnização igual à retribuição base e diuturnidades do período em falta (art. 401.º).',
    campos: [{ k: 'e_nome', l: 'Empregador — nome ou firma' }, { k: 'e_morada', l: 'Empregador — morada ou sede' }, { k: 't_nome', l: 'Trabalhador — nome' }, { k: 't_cat', l: 'Categoria profissional' },
      { k: 'contrato', l: 'Tipo de contrato', t: 'select', o: ['sem termo — até 2 anos de antiguidade', 'sem termo — mais de 2 anos de antiguidade', 'a termo — duração de pelo menos 6 meses', 'a termo — duração inferior a 6 meses'] },
      { k: 'admissao', l: 'Data de admissão' }, { k: 'ultimo', l: 'Último dia de trabalho pretendido' },
      { k: 'ferias', l: 'Pedir o pagamento das férias e subsídios proporcionais', t: 'check' }, LOC],
    gerar: function (p) {
      var c = p.contrato || 'sem termo — até 2 anos de antiguidade', d = /mais de 2/.test(c) ? 60 : /inferior/.test(c) ? 15 : 30;
      var out = ['Exmo.(a) Senhor(a)', _v(p.e_nome, 'ENTIDADE EMPREGADORA'), _v(p.e_morada, 'MORADA'), '', 'ASSUNTO: Denúncia do contrato de trabalho', '',
        _v(p.t_nome, 'NOME DO TRABALHADOR') + ', trabalhador(a) dessa empresa desde ' + _v(p.admissao, 'DATA DE ADMISSÃO') + ', com a categoria de ' + _v(p.t_cat, 'CATEGORIA') + ', vem, nos termos do artigo 400.º do Código do Trabalho, comunicar a denúncia do seu contrato de trabalho.', '',
        'Atento o tipo e a duração do contrato (' + c + '), é observado o aviso prévio de ' + d + ' dias, sendo ' + _v(p.ultimo, 'DATA') + ' o último dia de prestação de trabalho.', ''];
      if (p.ferias) out.push('Solicita que, com a cessação, lhe sejam pagos a retribuição do período trabalhado, as férias vencidas por gozar e os valores proporcionais devidos pela cessação (férias, subsídio de férias e subsídio natalício), e que lhe sejam entregues o certificado de trabalho e a declaração de situação de desemprego, se aplicável.', '');
      out.push('Com os melhores cumprimentos,', '', 'Entrega por mão própria, com assinatura de recebido, ou por carta registada com aviso de receção.');
      return fecho(p, out, 'O(A) Trabalhador(a),');
    }
  });

  MINUTAS.push({
    id: 'resolucao_trab', nome: 'Resolução do contrato com justa causa pelo trabalhador', area: 'Trabalho',
    desc: 'Comunicação de cessação imediata do contrato por comportamento culposo do empregador, com direito a indemnização.',
    base: 'Justa causa subjetiva: falta culposa de pagamento pontual da retribuição, violação de garantias (incluindo assédio), sanção abusiva, falta de condições de segurança, lesão de interesses patrimoniais sérios, ofensas à integridade, honra ou dignidade (art. 394.º do CT, n.º 2). Comunicação escrita com indicação sucinta dos factos, nos 30 dias seguintes ao conhecimento (art. 395.º, n.º 1). Indemnização de 15 a 45 dias por ano de antiguidade, proporcional nas frações, mínimo de 3 meses (art. 396.º).',
    prazo: { d: 30, tipo: 'subst', ev: 'Data do conhecimento dos factos', base: 'art. 395.º, n.º 1, do CT', nota: 'Nos salários em atraso há regras especiais (art. 394.º, n.º 5, e art. 395.º, n.º 2, do CT).' },
    campos: [{ k: 'e_nome', l: 'Empregador — nome ou firma' }, { k: 'e_morada', l: 'Empregador — morada ou sede' }, { k: 't_nome', l: 'Trabalhador — nome' }, { k: 't_cat', l: 'Categoria profissional' }, { k: 'admissao', l: 'Data de admissão' },
      { k: 'motivo', l: 'Fundamento principal', t: 'select', o: ['falta culposa de pagamento pontual da retribuição', 'violação culposa de garantias legais ou convencionais, incluindo assédio', 'aplicação de sanção abusiva', 'falta culposa de condições de segurança e saúde', 'lesão culposa de interesses patrimoniais sérios', 'ofensa à integridade física ou moral, honra ou dignidade'] },
      { k: 'factos', l: 'Factos que justificam a resolução, com datas (um por linha)', t: 'area', ph: 'As retribuições de agosto, setembro e outubro de 2026 não foram pagas…' },
      { k: 'conhec', l: 'Data do conhecimento dos factos (ou do último facto)' },
      { k: 'creditos', l: 'Reclamar indemnização e créditos devidos', t: 'check' }, LOC],
    gerar: function (p) {
      var f = _linhas(p.factos), alin = { 'pagamento pontual': 'a)', 'garantias': 'b)', 'sanção abusiva': 'c)', 'segurança': 'd)', 'patrimoniais': 'e)', 'ofensa': 'f)' }, al = '', m = p.motivo || 'falta culposa de pagamento pontual da retribuição';
      Object.keys(alin).forEach(function (k) { if (!al && m.indexOf(k) >= 0) al = alin[k]; });
      var out = ['Exmo.(a) Senhor(a)', _v(p.e_nome, 'ENTIDADE EMPREGADORA'), _v(p.e_morada, 'MORADA'), '', 'ASSUNTO: Resolução do contrato de trabalho com justa causa', '',
        _v(p.t_nome, 'NOME DO TRABALHADOR') + ', trabalhador(a) dessa empresa desde ' + _v(p.admissao, 'DATA DE ADMISSÃO') + ', com a categoria de ' + _v(p.t_cat, 'CATEGORIA') + ', vem, nos termos dos artigos 394.º e 395.º do Código do Trabalho, comunicar a resolução imediata do seu contrato de trabalho com justa causa, pelos factos seguintes:', ''];
      (f.length ? f : ['[DESCRIÇÃO SUCINTA DE CADA FACTO, COM DATAS]']).forEach(function (x, i) { out.push((i + 1) + '. ' + x); });
      out.push('', 'Estes factos, de que tomou conhecimento em ' + _v(p.conhec, 'DATA') + ', configuram ' + m + ', o que constitui justa causa de resolução nos termos do artigo 394.º, n.º 2, alínea ' + (al || 'a)') + ', do Código do Trabalho, sendo inexigível ao(à) trabalhador(a) que mantenha o vínculo.', '');
      if (p.creditos) out.push('Em consequência, reclama o pagamento da indemnização prevista no artigo 396.º do Código do Trabalho, bem como das retribuições em dívida, férias, subsídios e proporcionais, e a entrega do certificado de trabalho e da declaração para efeitos de proteção no desemprego.', '');
      out.push('Esta comunicação é enviada dentro dos 30 dias seguintes ao conhecimento dos factos (art. 395.º do CT (n.º 1)).', '', 'Por carta registada com aviso de receção.');
      return fecho(p, out, 'O(A) Trabalhador(a),');
    }
  });

  MINUTAS.push({
    id: 'peticao_creditos', nome: 'Petição de ação comum laboral (créditos)', area: 'Trabalho',
    desc: 'Ação declarativa comum no juízo do trabalho para cobrança de retribuições, subsídios, horas extraordinárias e indemnizações.',
    base: 'Prescrição dos créditos laborais um ano após a cessação do contrato; trabalho suplementar e outros créditos vencidos há mais de cinco anos só se provam por documento; remissão abdicativa só em transação judicial (art. 337.º do CT). Requisitos da petição: art. 552.º do CPC, aplicável subsidiariamente. Audiência de partes no prazo de 15 dias e conciliação (art. 54.º e art. 55.º do CPT); contestação em 10 dias após a audiência (art. 56.º do CPT).',
    campos: [T].concat(ident('a_', 'Autor (trabalhador)')).concat(ident('r_', 'Ré (empregadora)')).concat([
      { k: 'admissao', l: 'Data de admissão' }, { k: 'cessacao', l: 'Data e forma de cessação do contrato (se cessou)' }, { k: 'cat', l: 'Categoria e retribuição base' },
      { k: 'factos', l: 'Factos da relação laboral (um por linha)', t: 'area' },
      { k: 'creditos', l: 'Créditos pedidos (descrição — valor; um por linha)', t: 'area', ph: 'Retribuição de setembro de 2026 — 1 100,00 €\nSubsídio de férias de 2026 — 1 100,00 €' },
      { k: 'total', l: 'Total (€)' }, { k: 'testemunhas', l: 'Testemunhas (uma por linha)', t: 'area' }, { k: 'docs', l: 'Documentos (um por linha)', t: 'area' }, LOC]),
    gerar: function (p) {
      var n = { v: 0 }, cr = _linhas(p.creditos);
      var out = cab(p).concat([_ident(p, 'a_') + ',', '', 'vem propor', '', 'AÇÃO DECLARATIVA COM PROCESSO COMUM', '', 'contra ' + _ident(p, 'r_') + ',', '', 'nos termos e com os fundamentos seguintes:', '', 'I — DA RELAÇÃO LABORAL', '']);
      A(['O(A) Autor(a) foi admitido(a) ao serviço da Ré em ' + _v(p.admissao, 'DATA') + ', para, sob a sua autoridade e direção e mediante retribuição, exercer as funções de ' + _v(p.cat, 'CATEGORIA E RETRIBUIÇÃO') + '.'].concat((p.cessacao || '').trim() ? ['O contrato cessou em ' + p.cessacao.trim() + ', sendo a presente ação proposta antes de decorrido um ano sobre a cessação (art. 337.º, n.º 1, do CT).'] : []).concat(_linhas(p.factos)), out, n);
      out.push('II — DOS CRÉDITOS', '');
      A(cr.length ? cr.map(function (c) { return 'É devido ao(à) Autor(a): ' + c + '.'; }) : ['[CRÉDITO, PERÍODO E VALOR, COM O RESPETIVO FUNDAMENTO LEGAL OU CONVENCIONAL]'], out, n);
      A(['A Ré, apesar de interpelada, não pagou as quantias referidas, que ascendem a ' + _euros(p.total) + ', acrescidas de juros de mora à taxa legal desde o vencimento de cada uma.'], out, n);
      out.push('Termos em que deve a ação ser julgada procedente e a Ré condenada a pagar ao(à) Autor(a) a quantia de ' + _euros(p.total) + ', com os juros de mora já vencidos e os que se vencerem até ao pagamento completo.', '', 'Requer a designação de audiência de partes e a citação da Ré para comparecer (art. 54.º do CPT).', '', 'Valor: ' + _euros(p.total) + '.', '', 'PROVA', 'Documental: a junta.', 'Testemunhal:');
      L(_linhas(p.testemunhas), out); var d = _linhas(p.docs); out.push('', 'Junta: procuração forense' + (d.length ? '; ' + d.join('; ') : '; recibos de vencimento; contrato de trabalho') + '.');
      return fecho(p, out);
    }
  });

  MINUTAS.push({
    id: 'susp_desp', nome: 'Providência cautelar de suspensão do despedimento', area: 'Trabalho',
    desc: 'Requerimento urgente do trabalhador para suspender o despedimento enquanto se discute a sua licitude.',
    base: 'Prazo: 5 dias úteis desde que o trabalhador recebe a comunicação de despedimento (art. 386.º do CT). Audiência final no prazo de 15 dias; junção do procedimento disciplinar pelo empregador (art. 34.º do CPT). Máximo de três testemunhas por parte (art. 35.º do CPT). Critério: probabilidade séria de ilicitude, designadamente inexistência ou invalidade do procedimento ou inexistência de justa causa (art. 39.º do CPT).',
    prazo: { d: 5, tipo: 'uteis', ev: 'Data de receção da comunicação de despedimento', base: 'art. 386.º do CT', nota: 'Prazo muito curto: prepare o requerimento logo que receber a decisão.' },
    campos: [T].concat(ident('a_', 'Requerente (trabalhador)')).concat(ident('r_', 'Requerida (empregadora)')).concat([
      { k: 'rececao', l: 'Data de receção da comunicação de despedimento' }, { k: 'modalidade', l: 'Modalidade de despedimento', t: 'select', o: ['despedimento por facto imputável ao trabalhador', 'despedimento sem qualquer procedimento', 'despedimento coletivo, por extinção do posto ou por inadaptação'] },
      { k: 'vicios', l: 'Razões da provável ilicitude (uma por linha)', t: 'area', ph: 'A nota de culpa não descreve circunstanciadamente os factos…' },
      { k: 'prejuizo', l: 'Situação do trabalhador (rendimentos, encargos; um por linha)', t: 'area' },
      { k: 'testemunhas', l: 'Testemunhas (máximo de três)', t: 'area' }, { k: 'docs', l: 'Documentos (um por linha)', t: 'area' }, LOC]),
    gerar: function (p) {
      var n = { v: 0 }, tl = _linhas(p.testemunhas).slice(0, 3), semproc = /sem qualquer/.test(p.modalidade || '');
      var out = cab(p).concat([_ident(p, 'a_') + ',', '', 'vem, ao abrigo do artigo 386.º do Código do Trabalho e dos artigos 34.º, 35.º e 39.º do CPT, requerer', '', 'PROVIDÊNCIA CAUTELAR DE SUSPENSÃO DO DESPEDIMENTO', '', 'contra ' + _ident(p, 'r_') + ',', '', 'com os fundamentos seguintes:', '']);
      A(['O(A) Requerente recebeu em ' + _v(p.rececao, 'DATA') + ' a comunicação de ' + (p.modalidade || 'despedimento por facto imputável ao trabalhador') + ', estando em tempo (art. 386.º do CT).'].concat(_linhas(p.vicios)).concat([semproc ? 'Não foi precedido de qualquer procedimento, o que determina a provável ilicitude do despedimento (art. 39.º do CPT (n.º 1, al. a))).' : 'Verifica-se probabilidade séria de ilicitude do despedimento (art. 39.º do CPT (n.º 1)).']).concat(_linhas(p.prejuizo)), out, n, '[RAZÕES DA ILICITUDE]');
      out.push('Termos em que requer que seja decretada a suspensão do despedimento, com a consequente reintegração provisória e o pagamento das retribuições, ordenando-se à Requerida a junção do procedimento disciplinar, se o houver (art. 34.º, n.º 3, do CPT).', '', 'PROVA', 'Documental: a junta.', 'Testemunhal (máximo de três — art. 35.º, n.º 1, do CPT):');
      L(tl, out); var d = _linhas(p.docs); out.push('', 'Junta: procuração forense; comunicação de despedimento' + (d.length ? '; ' + d.join('; ') : '') + '.');
      return fecho(p, out);
    }
  });
})();

/* LEXDESK — minutas profissionais, lote 5: família e sucessões, consumo, contratos, cartas e insolvência (modelos originais) */
(function () {
  if (typeof MINUTAS === 'undefined') return;
  var A = function (l, out, n, vazio) { (l.length ? l : [vazio]).forEach(function (f) { n.v++; out.push(n.v + '.º', f, ''); }); };
  var L = function (l, out, vazio) { if (l.length) l.forEach(function (t, i) { out.push((i + 1) + '. ' + t); }); else out.push('1. ' + (vazio || '[NOME, PROFISSÃO E MORADA]')); };
  var fecho = function (p, out, quem) { out.push('', _v(p.local, 'LOCAL') + ', ' + _hoje() + '.', '', quem || 'O(A) Advogado(a),', '', '_______________________________'); return out.join('\n'); };
  var cab = function (p) { var c = ['Exmo.(a) Senhor(a) Juiz(a) de Direito', _v(p.tribunal, 'TRIBUNAL E JUÍZO')]; if ((p.proc || '').trim()) c.push('Processo n.º ' + p.proc.trim()); c.push(''); return c; };
  var T = { k: 'tribunal', l: 'Tribunal e juízo' }, P = { k: 'proc', l: 'N.º do processo' }, LOC = { k: 'local', l: 'Local' };
  var ident = function (pre, quem) { return [{ k: pre + 'nome', l: quem + ' — nome ou firma' }, { k: pre + 'estado', l: quem + ' — estado civil (se pessoa singular)' }, { k: pre + 'prof', l: quem + ' — profissão (se pessoa singular)' }, { k: pre + 'cc', l: quem + ' — n.º de identificação civil ou de pessoa coletiva' }, { k: pre + 'nif', l: quem + ' — NIF / NIPC' }, { k: pre + 'morada', l: quem + ' — morada ou sede' }]; };
  var assinar = function (p, out, quem) { out.push('', _v(p.local, 'LOCAL') + ', ' + _hoje() + '.', ''); quem.forEach(function (q) { out.push(q, '', '_______________________________', ''); }); return out.join('\n').replace(/\n+$/, ''); };
  var contrato = function (p, titulo, papeis, intro, cl, notas) {
    var out = [titulo, '', 'Entre:', ''];
    papeis.forEach(function (x, i) { out.push((i === 0 ? 'PRIMEIRO' : i === 1 ? 'SEGUNDO' : 'TERCEIRO') + ' OUTORGANTE (' + x[1] + '): ' + _ident(p, x[0]) + ';', ''); });
    out.push(intro, '');
    cl.filter(Boolean).forEach(function (c, i) { out.push('Cláusula ' + (i + 1) + '.ª — ' + c[0], c[1], ''); });
    if (notas) out.push(notas, '');
    out.push('Feito em ' + (papeis.length === 2 ? 'dois' : 'três') + ' exemplares de igual valor, ficando cada outorgante com um.');
    return assinar(p, out, papeis.map(function (x) { return 'O ' + x[1] + ','; }));
  };
  var carta = function (dest, morada, assunto, corpo, p, quem, envio) {
    var out = ['Exmo.(a) Senhor(a)', _v(dest, 'DESTINATÁRIO'), _v(morada, 'MORADA'), '', 'ASSUNTO: ' + assunto, ''].concat(corpo);
    out.push('', 'Com os melhores cumprimentos,', '', envio || 'Por carta registada com aviso de receção.');
    return fecho(p, out, quem);
  };

  /* ===================== FAMÍLIA E SUCESSÕES ===================== */
  MINUTAS.push({
    id: 'divorcio_litigioso', nome: 'Petição de divórcio sem consentimento do outro cônjuge', area: 'Família e sucessões',
    desc: 'Ação de divórcio com base na separação de facto, alteração das faculdades mentais, ausência ou rutura definitiva do casamento.',
    base: 'Fundamentos: separação de facto por um ano consecutivo; alteração das faculdades mentais há mais de um ano que comprometa a vida em comum; ausência sem notícias por pelo menos um ano; quaisquer factos que mostrem a rutura definitiva, independentemente de culpa (art. 1781.º do CC). Legitimidade: qualquer dos cônjuges nas als. a) e d); só o cônjuge que invoca a anomalia ou a ausência nas als. b) e c) (art. 1785.º do CC). Tentativa de conciliação, dispensável a pedido da vítima de violência doméstica (art. 931.º do CPC).',
    campos: [T].concat(ident('a_', 'Autor(a)')).concat(ident('r_', 'Ré(u)')).concat([
      { k: 'casamento', l: 'Data e local do casamento; regime de bens' }, { k: 'filhos', l: 'Filhos menores (nome e data de nascimento; um por linha)', t: 'area' },
      { k: 'fund', l: 'Fundamento', t: 'select', o: ['separação de facto por um ano consecutivo', 'rutura definitiva do casamento', 'alteração das faculdades mentais do outro cônjuge', 'ausência sem notícias por mais de um ano'] },
      { k: 'factos', l: 'Factos que integram o fundamento (um por linha)', t: 'area', ph: 'Desde março de 2025 que os cônjuges vivem em casas separadas…' },
      { k: 'vd', l: 'Pedir dispensa da tentativa de conciliação (violência doméstica)', t: 'check' },
      { k: 'alimentos', l: 'Pedir alimentos para o(a) autor(a) (art. 2016.º do CC)', t: 'check' },
      { k: 'testemunhas', l: 'Testemunhas (uma por linha)', t: 'area' }, LOC]),
    gerar: function (p) {
      var n = { v: 0 }, f = p.fund || 'separação de facto por um ano consecutivo', al = /separação/.test(f) ? 'a)' : /mentais/.test(f) ? 'b)' : /ausência/.test(f) ? 'c)' : 'd)', fl = _linhas(p.filhos);
      var out = cab(p).concat([_ident(p, 'a_') + ',', '', 'vem propor', '', 'AÇÃO DE DIVÓRCIO SEM CONSENTIMENTO DO OUTRO CÔNJUGE', '', 'contra ' + _ident(p, 'r_') + ',', '', 'nos termos e com os fundamentos seguintes:', '']);
      A(['Autor(a) e Ré(u) casaram em ' + _v(p.casamento, 'DATA, LOCAL E REGIME DE BENS') + ', conforme certidão que se junta.', fl.length ? 'Do casamento nasceram os seguintes filhos menores: ' + fl.join('; ') + ', cujas responsabilidades parentais deverão ser reguladas.' : 'Não existem filhos menores do casal.'].concat(_linhas(p.factos)).concat(['Os factos descritos integram o fundamento da alínea ' + al + ' do artigo 1781.º do Código Civil — ' + f + '.', 'O(A) Autor(a) tem legitimidade para pedir o divórcio com este fundamento (art. 1785.º do CC (n.º 1)).']), out, n, '[FACTOS]');
      if (p.alimentos) A(['O(A) Autor(a) carece de alimentos, que o(a) Ré(u) tem possibilidade de prestar (art. 2016.º e art. 2004.º do CC).'], out, n);
      out.push('Termos em que deve a ação ser julgada procedente e decretado o divórcio entre Autor(a) e Ré(u), com a consequente dissolução do casamento' + (p.alimentos ? ', fixando-se alimentos a favor do(a) Autor(a)' : '') + '.', '');
      if (p.vd) out.push('Sendo o(a) Ré(u) arguido(a) pela prática de crime de violência doméstica contra o(a) Autor(a), requer-se a dispensa da tentativa de conciliação (art. 931.º do CPC (n.º 2)).', '');
      out.push('PROVA', 'Documental: certidões de casamento e de nascimento.', 'Testemunhal:'); L(_linhas(p.testemunhas), out);
      out.push('', 'Junta: procuração forense, certidões e comprovativo do pagamento da taxa de justiça.');
      return fecho(p, out);
    }
  });

  MINUTAS.push({
    id: 'acao_alimentos', nome: 'Ação de alimentos (filho maior ou ex-cônjuge)', area: 'Família e sucessões',
    desc: 'Pedido de fixação de prestação de alimentos, com alimentos provisórios.',
    base: 'Noção de alimentos (art. 2003.º do CC); medida: meios de quem presta e necessidade de quem recebe (art. 2004.º); ordem dos obrigados (art. 2009.º); alimentos provisórios (art. 2007.º). Filho maior em formação: art. 1880.º; manutenção da pensão até aos 25 anos: art. 1905.º, n.º 2. Ex-cônjuge: art. 2016.º.',
    campos: [T].concat(ident('a_', 'Requerente')).concat(ident('r_', 'Requerido(a)')).concat([
      { k: 'relacao', l: 'Relação com o requerido', t: 'select', o: ['filho(a) maior em formação', 'ex-cônjuge'] },
      { k: 'necessidades', l: 'Necessidades do requerente (despesas mensais; uma por linha)', t: 'area' },
      { k: 'meios', l: 'Meios do requerido (rendimentos, património; um por linha)', t: 'area' },
      { k: 'valor', l: 'Prestação mensal pedida (€)' }, { k: 'provisorios', l: 'Pedir alimentos provisórios', t: 'check' }, { k: 'provval', l: 'Valor dos provisórios (€)' },
      { k: 'testemunhas', l: 'Testemunhas (uma por linha)', t: 'area' }, LOC]),
    gerar: function (p) {
      var n = { v: 0 }, filho = !/cônjuge/.test(p.relacao || '');
      var out = cab(p).concat([_ident(p, 'a_') + ',', '', 'vem propor', '', 'AÇÃO DE ALIMENTOS', '', 'contra ' + _ident(p, 'r_') + ',', '', 'nos termos seguintes:', '']);
      A([filho ? 'O(A) Requerente é filho(a) do(a) Requerido(a), atingiu a maioridade e ainda não concluiu a sua formação, que prossegue com aproveitamento, sendo razoável exigir ao progenitor que contribua para ela (art. 1880.º do CC).' : 'Requerente e Requerido(a) foram casados, tendo o casamento sido dissolvido por divórcio; qualquer dos ex-cônjuges pode ter direito a alimentos (art. 2016.º do CC (n.º 2)).', 'O(A) Requerido(a) está vinculado(a) à prestação de alimentos (art. 2009.º do CC (n.º 1)).'].concat(_linhas(p.necessidades)).concat(_linhas(p.meios)).concat(['Os alimentos compreendem o indispensável ao sustento, habitação e vestuário' + (filho ? ', bem como as despesas de formação' : '') + ' (art. 2003.º do CC), e devem ser fixados de acordo com os meios do obrigado e a necessidade do alimentando (art. 2004.º do CC).']), out, n);
      out.push('Termos em que deve o(a) Requerido(a) ser condenado(a) a pagar ao(à) Requerente a prestação mensal de ' + _euros(p.valor) + ', atualizável anualmente, até ao dia 8 de cada mês.', '');
      if (p.provisorios) out.push('Mais se requer a fixação de alimentos provisórios no valor mensal de ' + _euros(p.provval) + ', até à fixação definitiva (art. 2007.º do CC).', '');
      out.push('PROVA', 'Documental: a junta.', 'Testemunhal:'); L(_linhas(p.testemunhas), out); out.push('', 'Junta: procuração forense, documentos comprovativos das despesas e rendimentos e comprovativo da taxa de justiça ou do apoio judiciário.');
      return fecho(p, out);
    }
  });

  MINUTAS.push({
    id: 'repudio', nome: 'Declaração de repúdio da herança', area: 'Família e sucessões',
    desc: 'Declaração de renúncia à qualidade de herdeiro, com a forma exigida conforme a composição da herança.',
    base: 'Efeitos retroativos: o repudiante considera-se não chamado, salvo para efeitos de representação (art. 2062.º do CC). Forma: a da alienação da herança — escritura pública ou documento particular autenticado se houver imóveis; documento particular nos outros casos (art. 2063.º e art. 2126.º). Sem condição, sem termo e não parcial (art. 2064.º). Credores do repudiante podem aceitar em seu nome em 6 meses (art. 2067.º). Caducidade do direito de aceitar: 10 anos (art. 2059.º). O repúdio não é doação (art. 940.º, n.º 2).',
    campos: [{ k: 'rep_nome', l: 'Repudiante — nome' }, { k: 'rep_cc', l: 'Repudiante — n.º de identificação civil' }, { k: 'rep_nif', l: 'Repudiante — NIF' }, { k: 'rep_morada', l: 'Repudiante — morada' },
      { k: 'falecido', l: 'Autor da sucessão — nome, data e local do óbito' }, { k: 'qualidade', l: 'Qualidade sucessória', ph: 'filho, herdeiro legitimário' },
      { k: 'imoveis', l: 'A herança inclui imóveis (exige escritura ou documento autenticado)', t: 'check' },
      { k: 'descend', l: 'Tem descendentes que o possam representar', t: 'check' }, LOC],
    gerar: function (p) {
      var out = ['DECLARAÇÃO DE REPÚDIO DA HERANÇA', '', _v(p.rep_nome, 'NOME') + ', titular do documento de identificação civil n.º ' + _v(p.rep_cc, 'N.º') + ', contribuinte fiscal n.º ' + _v(p.rep_nif, 'NIF') + ', residente em ' + _v(p.rep_morada, 'MORADA') + ', na qualidade de ' + _v(p.qualidade, 'QUALIDADE SUCESSÓRIA') + ' de ' + _v(p.falecido, 'AUTOR DA SUCESSÃO, DATA E LOCAL DO ÓBITO') + ', declara:', '',
        '1. Que repudia, pura e simplesmente, a herança aberta por óbito de ' + _v(p.falecido, 'AUTOR DA SUCESSÃO') + ', na totalidade, sem condição nem termo (art. 2064.º do CC).', '',
        '2. Que não praticou qualquer ato que importe aceitação, expressa ou tácita, da herança.', '',
        '3. Que tem conhecimento de que o repúdio produz efeitos desde a abertura da sucessão, considerando-se como não chamado à herança (art. 2062.º do CC)' + (p.descend ? ', podendo os seus descendentes ser chamados por direito de representação' : '') + '.', '',
        '4. Que o repúdio é irrevogável e de que os seus credores, se os tiver, podem aceitar a herança em seu nome no prazo legal (art. 2067.º do CC).', '',
        'FORMA: ' + (p.imoveis ? 'a herança inclui bens imóveis, pelo que esta declaração tem de revestir a forma de escritura ou de documento autenticado (art. 2063.º do CC; art. 2126.º do CC (n.º 1)).' : 'não havendo bens cuja alienação exija escritura, basta documento particular (art. 2063.º e art. 2126.º, n.º 2, do CC); recomenda-se o reconhecimento da assinatura.')];
      return fecho(p, out, 'O(A) Declarante,');
    }
  });

  MINUTAS.push({
    id: 'conv_antenupcial', nome: 'Convenção antenupcial (guião)', area: 'Família e sucessões',
    desc: 'Guião da convenção a outorgar na conservatória ou por escritura, com escolha do regime de bens.',
    base: 'Liberdade de fixação do regime de bens dentro dos limites legais (art. 1698.º do CC). Forma: declaração perante funcionário do registo civil ou escritura pública (art. 1710.º). Eficácia perante terceiros só após registo (art. 1711.º). Imutabilidade depois do casamento (art. 1714.º). Regime supletivo: comunhão de adquiridos (art. 1717.º). Separação imperativa para quem tenha 60 anos ou case sem processo preliminar (art. 1720.º).',
    campos: [{ k: 'n1', l: 'Primeiro nubente — nome, identificação e morada' }, { k: 'n2', l: 'Segundo nubente — nome, identificação e morada' },
      { k: 'regime', l: 'Regime de bens', t: 'select', o: ['separação de bens', 'comunhão geral de bens', 'regime atípico (estipulado pelos nubentes)'] },
      { k: 'esp', l: 'Estipulações específicas (uma por linha)', t: 'area', ph: 'O imóvel sito em … permanece bem próprio do primeiro nubente.' },
      { k: 'idade60', l: 'Algum nubente tem 60 ou mais anos', t: 'check' }, LOC],
    gerar: function (p) {
      var e = _linhas(p.esp), reg = p.regime || 'separação de bens', out = ['CONVENÇÃO ANTENUPCIAL — GUIÃO PARA OUTORGA', '', 'Outorgantes:', '— ' + _v(p.n1, 'PRIMEIRO NUBENTE'), '— ' + _v(p.n2, 'SEGUNDO NUBENTE'), '', 'Os outorgantes, que pretendem contrair casamento entre si, convencionam, nos termos do artigo 1698.º do Código Civil:', '',
        '1. O casamento fica sujeito ao regime da ' + reg + '.'];
      e.forEach(function (x, i) { out.push((i + 2) + '. ' + x); });
      if (p.idade60 && !/separação/.test(reg)) out.push('', 'ATENÇÃO: tendo um dos nubentes completado 60 anos, o casamento considera-se sempre celebrado sob o regime da separação de bens (art. 1720.º do CC (n.º 1, al. b))); o regime escolhido não pode ser outro.');
      out.push('', 'FORMA: declaração prestada perante funcionário do registo civil ou escritura pública (art. 1710.º do CC). Após o casamento, a convenção deve ser registada para produzir efeitos perante terceiros (art. 1711.º do CC) e não pode ser alterada, salvo nos casos previstos na lei (art. 1714.º do CC).');
      return assinar(p, out, ['O(A) Primeiro(a) Nubente,', 'O(A) Segundo(a) Nubente,']);
    }
  });

  /* ===================== CONSUMO ===================== */
  MINUTAS.push({
    id: 'livre_resolucao', nome: 'Carta de livre resolução (compra à distância ou fora do estabelecimento)', area: 'Consumo',
    desc: 'Desistência de compra online, por telefone ou ao domicílio, sem indicar motivo, dentro do prazo legal.',
    base: 'Direito de resolver sem indicar motivo e sem custos, em 14 dias (30 dias em certos contratos fora do estabelecimento), contados da celebração nos serviços ou da posse física dos bens (art. 10.º do DL n.º 24/2014). Qualquer declaração inequívoca (art. 11.º). Reembolso em 14 dias pelo mesmo meio de pagamento (art. 12.º). Devolução em 14 dias; custos de devolução, salvo acordo ou falta de informação (art. 13.º). Exceções: art. 17.º.',
    prazo: { d: 14, tipo: 'subst', ev: 'Data em que recebeu os bens (ou da celebração, nos serviços)', base: 'art. 10.º do DL n.º 24/2014', nota: 'Basta que a declaração seja enviada dentro do prazo (art. 11.º, n.º 3).' },
    campos: [{ k: 'fornecedor', l: 'Fornecedor ou prestador' }, { k: 'f_morada', l: 'Morada ou correio eletrónico do fornecedor' }, { k: 'consumidor', l: 'Consumidor — nome e morada' },
      { k: 'encomenda', l: 'Encomenda (n.º, bem ou serviço, valor)' }, { k: 'datas', l: 'Data da encomenda e da receção' },
      { k: 'portes', l: 'Não fui informado de que teria de pagar a devolução', t: 'check' }, LOC],
    gerar: function (p) {
      return carta(p.fornecedor, p.f_morada, 'Exercício do direito de livre resolução', [
        'Eu, ' + _v(p.consumidor, 'NOME E MORADA DO CONSUMIDOR') + ', comunico que resolvo o contrato relativo a ' + _v(p.encomenda, 'ENCOMENDA, BEM OU SERVIÇO E VALOR') + ' (' + _v(p.datas, 'DATA DA ENCOMENDA E DA RECEÇÃO') + '), ao abrigo do regime aplicável às compras feitas sem presença física no estabelecimento (art. 10.º do DL n.º 24/2014), no exercício do meu direito de livre resolução.', '',
        'Esta declaração é enviada dentro do prazo legal, que não exige a indicação de qualquer motivo (art. 10.º e art. 11.º do mesmo diploma).', '',
        'Solicito o reembolso de todos os pagamentos efetuados, incluindo os custos de entrega, no prazo de 14 dias e pelo mesmo meio de pagamento (art. 12.º).', '',
        'Os bens serão devolvidos nos 14 dias seguintes a esta comunicação' + (p.portes ? ', sendo os custos de devolução suportados pelo fornecedor, por não me ter informado previamente de que me caberia pagá-los (art. 13.º, n.º 2, al. b))' : '') + '. Agradeço a indicação do endereço ou do meio de recolha.'], p, 'O(A) Consumidor(a),', 'Enviada por correio eletrónico e/ou carta registada (guardar comprovativo).');
    }
  });

  MINUTAS.push({
    id: 'falta_conformidade', nome: 'Denúncia de falta de conformidade (garantia legal)', area: 'Consumo',
    desc: 'Comunicação ao vendedor de um bem com defeito, exigindo reparação, substituição, redução do preço ou resolução.',
    base: 'Responsabilidade do profissional por faltas de conformidade que se manifestem em 3 anos após a entrega (art. 12.º do DL n.º 84/2021); presunção de que existiam à entrega nos primeiros 2 anos (art. 13.º). Direitos: reposição por reparação ou substituição, redução do preço ou resolução (art. 15.º); substituição ou resolução imediata se o defeito surgir nos primeiros 30 dias (art. 16.º). Reparação ou substituição gratuita, em prazo razoável, não superior, em regra, a 30 dias (art. 18.º). Caducidade dos direitos 2 anos após a comunicação (art. 17.º).',
    campos: [{ k: 'vendedor', l: 'Vendedor (profissional)' }, { k: 'v_morada', l: 'Morada do vendedor' }, { k: 'consumidor', l: 'Consumidor — nome e morada' },
      { k: 'bem', l: 'Bem, data de compra e de entrega, n.º da fatura' }, { k: 'defeito', l: 'Falta de conformidade e data em que se manifestou', t: 'area' },
      { k: 'direito', l: 'Direito exercido', t: 'select', o: ['reparação', 'substituição', 'redução proporcional do preço', 'resolução do contrato', 'substituição imediata ou resolução (defeito nos primeiros 30 dias)'] }, LOC],
    gerar: function (p) {
      var d = p.direito || 'reparação', r30 = /30 dias/.test(d);
      return carta(p.vendedor, p.v_morada, 'Falta de conformidade do bem — exercício de direitos', [
        _v(p.consumidor, 'NOME E MORADA DO CONSUMIDOR') + ', comprador(a) de ' + _v(p.bem, 'BEM, DATAS E FATURA') + ', vem comunicar a seguinte falta de conformidade: ' + _v(p.defeito, 'DESCRIÇÃO DO DEFEITO E DATA EM QUE SE MANIFESTOU') + '.', '',
        'O profissional responde pelas faltas de conformidade que se manifestem nos três anos seguintes à entrega (art. 12.º do DL n.º 84/2021), presumindo-se que existiam à data da entrega quando surjam nos primeiros dois anos (art. 13.º).', '',
        r30 ? 'Tendo a falta de conformidade surgido nos 30 dias posteriores à entrega, solicito a imediata substituição do bem ou, em alternativa, a resolução do contrato com reembolso do preço (art. 16.º).' : 'Nos termos do artigo 15.º do mesmo diploma, exerço o direito à ' + d + (/repara|substitui/.test(d) ? ', a efetuar gratuitamente e no prazo máximo de 30 dias (art. 18.º)' : '') + '.', '',
        'Fico a aguardar resposta no prazo de 10 dias, reservando-me o direito de recorrer a uma entidade de resolução alternativa de litígios ou aos tribunais.'], p, 'O(A) Consumidor(a),');
    }
  });

  MINUTAS.push({
    id: 'pedido_ral', nome: 'Reclamação para centro de arbitragem de consumo', area: 'Consumo',
    desc: 'Exposição do litígio para apresentar a uma entidade de resolução alternativa de litígios de consumo.',
    base: 'Âmbito: litígios contratuais iniciados por consumidores contra fornecedores ou prestadores (art. 2.º da Lei n.º 144/2015). Procedimentos acessíveis online e por meios convencionais, sem obrigatoriedade de advogado, gratuitos ou de custo reduzido (art. 10.º). Na arbitragem, a decisão não pode privar o consumidor das normas imperativas de proteção (art. 14.º). A tentativa de resolução extrajudicial suspende o prazo de caducidade dos direitos de garantia (art. 17.º, n.º 2, al. b), do DL n.º 84/2021).',
    campos: [{ k: 'centro', l: 'Centro de arbitragem', ph: 'centro de arbitragem de consumo da sua região' }, { k: 'consumidor', l: 'Consumidor — nome, NIF, morada, contacto' }, { k: 'empresa', l: 'Empresa reclamada — firma, NIPC, morada' },
      { k: 'contrato', l: 'Contrato (bem ou serviço, data, valor)' }, { k: 'factos', l: 'Factos (um por linha)', t: 'area' },
      { k: 'tentativas', l: 'Contactos prévios com a empresa (datas e resposta)', t: 'area' }, { k: 'pedido', l: 'O que pede', ph: 'reembolso de 420 € e indemnização de 50 € pelas despesas' },
      { k: 'docs', l: 'Documentos (um por linha)', t: 'area' }, LOC],
    gerar: function (p) {
      var out = ['À ' + _v(p.centro, 'ENTIDADE DE RESOLUÇÃO ALTERNATIVA DE LITÍGIOS'), '', 'RECLAMAÇÃO / PEDIDO DE MEDIAÇÃO E ARBITRAGEM', '', 'RECLAMANTE: ' + _v(p.consumidor, 'CONSUMIDOR'), 'RECLAMADA: ' + _v(p.empresa, 'EMPRESA'), '', 'CONTRATO: ' + _v(p.contrato, 'BEM OU SERVIÇO, DATA E VALOR'), '', 'FACTOS:'];
      var f = _linhas(p.factos); (f.length ? f : ['[FACTOS, POR ORDEM CRONOLÓGICA]']).forEach(function (x, i) { out.push((i + 1) + '. ' + x); });
      var t = _linhas(p.tentativas); out.push('', 'TENTATIVAS DE RESOLUÇÃO DIRETA:'); (t.length ? t : ['[DATAS DOS CONTACTOS E RESPOSTAS OBTIDAS]']).forEach(function (x) { out.push('— ' + x); });
      out.push('', 'PEDIDO: ' + _v(p.pedido, 'PRETENSÃO CONCRETA') + '.', '', 'O reclamante aceita a mediação e, frustrada esta, a arbitragem pelo centro, nos termos do respetivo regulamento.');
      var d = _linhas(p.docs); out.push('', 'DOCUMENTOS: ' + (d.length ? d.join('; ') : 'fatura, contrato, correspondência trocada') + '.');
      return fecho(p, out, 'O(A) Reclamante,');
    }
  });

  /* ===================== CONTRATOS E SOCIEDADES ===================== */
  MINUTAS.push({
    id: 'cv_veiculo', nome: 'Contrato de compra e venda de veículo usado', area: 'Contratos e sociedades',
    desc: 'Venda de automóvel entre particulares, com declaração sobre o estado, entrega de documentos e registo.',
    base: 'Compra e venda e efeitos essenciais (art. 874.º e art. 879.º do CC). Venda de coisa defeituosa entre particulares: art. 913.º e seguintes (denúncia em 30 dias após o conhecimento e 6 meses após a entrega, art. 916.º). A propriedade de veículo está sujeita a registo; o registo é condição de oponibilidade a terceiros. Se o vendedor for profissional e o comprador consumidor, aplica-se o DL n.º 84/2021.',
    campos: ident('v_', 'Vendedor').concat(ident('c_', 'Comprador')).concat([
      { k: 'veiculo', l: 'Veículo (marca, modelo, matrícula, n.º de quadro, quilómetros)' }, { k: 'preco', l: 'Preço (€)' }, { k: 'pagamento', l: 'Forma de pagamento', ph: 'transferência bancária na data da assinatura' },
      { k: 'estado', l: 'Estado declarado e defeitos conhecidos', t: 'area' }, { k: 'registo', l: 'Quem promove o registo', t: 'select', o: ['o comprador', 'o vendedor'] }, LOC]),
    gerar: function (p) {
      return contrato(p, 'CONTRATO DE VENDA DE AUTOMÓVEL USADO', [['v_', 'Vendedor'], ['c_', 'Comprador']], 'É celebrado o presente contrato, que se rege pelas cláusulas seguintes:', [
        ['Objeto', 'O Vendedor vende ao Comprador, que compra, o veículo ' + _v(p.veiculo, 'MARCA, MODELO, MATRÍCULA, QUADRO E QUILÓMETROS') + ', de que é proprietário, livre de ónus ou encargos.'],
        ['Preço e pagamento', 'O preço é de ' + _euros(p.preco) + ', pago ' + _v(p.pagamento, 'FORMA E DATA DE PAGAMENTO') + ', servindo este contrato de quitação após o seu recebimento integral.'],
        ['Estado do veículo', 'O Vendedor declara que o veículo se encontra no seguinte estado: ' + _v(p.estado, 'ESTADO E DEFEITOS CONHECIDOS') + '. O Comprador examinou o veículo e aceita-o nesse estado, sem prejuízo dos direitos que a lei lhe confere quanto a defeitos ocultos (art. 913.º e seguintes do CC).'],
        ['Entrega e documentos', 'O veículo é entregue nesta data, com as chaves, o documento único automóvel, o certificado de inspeção periódica válido e o livro de manutenção.'],
        ['Registo', 'O registo da propriedade a favor do Comprador é promovido por ' + (p.registo || 'o comprador') + ' no prazo legal, assinando ambos o requerimento necessário.'],
        ['Responsabilidade até à entrega', 'Todas as coimas, portagens, impostos e responsabilidades relativos ao veículo até à data e hora da entrega são da responsabilidade do Vendedor; a partir dela, do Comprador.']]);
    }
  });

  MINUTAS.push({
    id: 'empreitada', nome: 'Contrato de empreitada', area: 'Contratos e sociedades',
    desc: 'Contrato de obra (remodelação ou construção) com preço, prazos, alterações, receção e garantia.',
    base: 'Noção (art. 1207.º do CC); execução conforme o convencionado e sem vícios (art. 1208.º); preço pago na aceitação, salvo cláusula diversa (art. 1211.º); verificação e aceitação da obra (art. 1218.º); denúncia de defeitos em 30 dias após a descoberta (art. 1220.º); eliminação, nova construção, redução do preço, resolução (art. 1221.º e art. 1222.º); caducidade (art. 1224.º); imóveis de longa duração: 5 anos (art. 1225.º).',
    campos: ident('d_', 'Dono da obra').concat(ident('e_', 'Empreiteiro')).concat([
      { k: 'obra', l: 'Obra a realizar e local', t: 'area' }, { k: 'preco', l: 'Preço global (€, com ou sem IVA)' },
      { k: 'faseamento', l: 'Pagamento faseado (uma prestação por linha)', t: 'area', ph: '30 % na adjudicação\n40 % a meio da obra\n30 % na receção' },
      { k: 'inicio', l: 'Data de início' }, { k: 'fim', l: 'Data de conclusão' }, { k: 'multa', l: 'Penalização diária por atraso (€)' }, { k: 'materiais', l: 'Materiais fornecidos por', t: 'select', o: ['o empreiteiro', 'o dono da obra'] }, LOC]),
    gerar: function (p) {
      var f = _linhas(p.faseamento);
      return contrato(p, 'CONTRATO DE EMPREITADA', [['d_', 'Dono da Obra'], ['e_', 'Empreiteiro']], 'É celebrado o presente contrato de empreitada (art. 1207.º do Código Civil), que se rege pelas cláusulas seguintes:', [
        ['Objeto', 'O Empreiteiro obriga-se a executar a seguinte obra: ' + _v(p.obra, 'DESCRIÇÃO DA OBRA E LOCAL') + ', de acordo com o caderno de encargos e o orçamento anexos, que fazem parte integrante deste contrato.'],
        ['Materiais', 'Os materiais são fornecidos por ' + (p.materiais || 'o empreiteiro') + ', devendo ser de boa qualidade e conformes ao caderno de encargos.'],
        ['Preço', 'O preço global é de ' + _euros(p.preco) + ', pago ' + (f.length ? 'nos seguintes termos: ' + f.join('; ') : 'na aceitação da obra (art. 1211.º do CC)') + '.'],
        ['Prazo', 'A obra inicia-se em ' + _v(p.inicio, 'DATA') + ' e deve estar concluída até ' + _v(p.fim, 'DATA') + '. Por cada dia de atraso imputável ao Empreiteiro, este paga ' + _euros(p.multa) + ', a título de cláusula penal.'],
        ['Alterações', 'Quaisquer alterações ao plano convencionado só são admitidas por acordo escrito, que fixe o respetivo preço e o efeito no prazo.'],
        ['Verificação e receção', 'Concluída a obra, o Dono da Obra verifica-a e comunica o resultado ao Empreiteiro no prazo de 15 dias; a falta de verificação ou comunicação vale como aceitação (art. 1218.º do CC).'],
        ['Defeitos e garantia', 'O Empreiteiro responde pelos defeitos nos termos legais, devendo o Dono da Obra denunciá-los nos 30 dias seguintes à descoberta (art. 1220.º do CC); tratando-se de imóvel destinado a longa duração, a responsabilidade estende-se por cinco anos após a entrega (art. 1225.º do CC).'],
        ['Seguros e segurança', 'O Empreiteiro assegura o cumprimento das normas de segurança no estaleiro e mantém seguro de acidentes de trabalho e de responsabilidade civil.']]);
    }
  });

  MINUTAS.push({
    id: 'doacao', nome: 'Contrato de doação (bens móveis ou dinheiro)', area: 'Contratos e sociedades',
    desc: 'Doação por escrito de bens móveis ou de quantia em dinheiro, com eventuais encargos e dispensa de colação.',
    base: 'Noção (art. 940.º do CC). Forma: imóveis por escritura ou documento particular autenticado; móveis sem formalidade se houver entrega, ou por escrito sem entrega (art. 947.º). Revogação por ingratidão (art. 970.º, art. 974.º e art. 976.º). Doações a descendentes estão sujeitas a colação, salvo dispensa. Imposto do selo: verificar isenções (cônjuge, descendentes e ascendentes).',
    campos: ident('d_', 'Doador').concat(ident('t_', 'Donatário')).concat([
      { k: 'objeto', l: 'Bem ou quantia doada' }, { k: 'valor', l: 'Valor atribuído (€)' },
      { k: 'encargo', l: 'Encargo imposto ao donatário (se houver)' }, { k: 'colacao', l: 'Donatário é descendente: dispensar de colação (imputar na quota disponível)', t: 'check' }, LOC]),
    gerar: function (p) {
      return contrato(p, 'CONTRATO DE DOAÇÃO', [['d_', 'Doador'], ['t_', 'Donatário']], 'É celebrado o presente contrato de doação, que se rege pelas cláusulas seguintes:', [
        ['Objeto', 'O Doador, por pura liberalidade e diminuindo o seu próprio património, doa gratuitamente ao Donatário ' + _v(p.objeto, 'BEM OU QUANTIA') + ', a que atribuem o valor de ' + _euros(p.valor) + ' (art. 940.º do CC).'],
        ['Aceitação e entrega', 'O Donatário aceita a doação. O bem é entregue nesta data, ou a quantia transferida para a conta indicada pelo Donatário (art. 947.º, n.º 2, do CC).'],
        (p.encargo || '').trim() ? ['Encargo', 'A doação é feita com o seguinte encargo, que o Donatário aceita cumprir: ' + p.encargo.trim() + '.'] : null,
        p.colacao ? ['Dispensa de colação', 'O Doador dispensa a presente doação de colação, devendo o seu valor ser imputado na quota disponível.'] : null,
        ['Imposto', 'O Donatário promoverá o cumprimento das obrigações fiscais relativas à doação, incluindo a participação para efeitos de imposto do selo, quando devida.']]);
    }
  });

  MINUTAS.push({
    id: 'comodato', nome: 'Contrato de comodato', area: 'Contratos e sociedades',
    desc: 'Empréstimo gratuito de uma coisa (casa, equipamento, veículo), com fim, prazo e restituição.',
    base: 'Noção: contrato gratuito com obrigação de restituir (art. 1129.º do CC). Obrigações do comodatário: guardar e conservar, não aplicar a fim diverso, não emprestar a terceiro sem autorização, avisar de vícios ou perigos, restituir (art. 1135.º). Restituição: no fim do uso determinado ou quando exigida, se não houver prazo nem uso (art. 1137.º).',
    campos: ident('c_', 'Comodante').concat(ident('t_', 'Comodatário')).concat([
      { k: 'coisa', l: 'Coisa emprestada (descrição)' }, { k: 'fim', l: 'Uso a que se destina' }, { k: 'prazo', l: 'Prazo do empréstimo (ou deixar em branco)' },
      { k: 'despesas', l: 'Despesas correntes a cargo de', t: 'select', o: ['o comodatário', 'o comodante'] }, LOC]),
    gerar: function (p) {
      return contrato(p, 'CONTRATO DE COMODATO', [['c_', 'Comodante'], ['t_', 'Comodatário']], 'É celebrado o presente contrato de comodato (art. 1129.º do Código Civil), que se rege pelas cláusulas seguintes:', [
        ['Objeto', 'O Comodante empresta gratuitamente ao Comodatário ' + _v(p.coisa, 'COISA EMPRESTADA') + ', para que este se sirva dela com a obrigação de a restituir.'],
        ['Fim', 'A coisa destina-se exclusivamente a ' + _v(p.fim, 'USO') + ', não podendo ser aplicada a fim diverso (art. 1135.º, al. c), do CC).'],
        ['Prazo e restituição', (p.prazo || '').trim() ? 'O empréstimo vigora pelo prazo de ' + p.prazo.trim() + ', findo o qual a coisa é restituída no estado em que foi recebida, salvo o desgaste do uso normal.' : 'Não sendo fixado prazo, o Comodatário restitui a coisa logo que o uso termine ou que o Comodante a exija (art. 1137.º do CC).'],
        ['Obrigações do Comodatário', 'O Comodatário obriga-se a guardar e conservar a coisa, a facultar o seu exame, a não a emprestar a terceiros sem autorização escrita e a avisar de imediato o Comodante de qualquer vício ou perigo (art. 1135.º do CC).'],
        ['Despesas', 'As despesas correntes de utilização e conservação ordinária ficam a cargo de ' + (p.despesas || 'o comodatário') + '.']]);
    }
  });

  MINUTAS.push({
    id: 'pacto_social', nome: 'Contrato de sociedade por quotas (pacto social)', area: 'Contratos e sociedades',
    desc: 'Estatutos de uma sociedade por quotas com dois ou mais sócios: firma, sede, objeto, capital, gerência e cessão de quotas.',
    base: 'Forma escrita com assinaturas reconhecidas presencialmente, salvo forma mais solene exigida pelas entradas (art. 7.º do CSC). Menções obrigatórias: sócios, tipo, firma, objeto, sede, capital, quotas e entradas (art. 9.º). Responsabilidade solidária pelas entradas e só o património social responde perante credores (art. 197.º). Capital livremente fixado (art. 201.º); valor nominal mínimo da quota: 1 € (art. 219.º, n.º 3). Registo obrigatório (art. 3.º do CRCom).',
    campos: [{ k: 'firma', l: 'Firma (terminada em «Lda.»)' }, { k: 'sede', l: 'Sede' }, { k: 'objeto', l: 'Objeto social', t: 'area' },
      { k: 'socios', l: 'Sócios e quotas (nome — identificação — valor da quota; um por linha)', t: 'area', ph: 'Ana Costa — CC 12345678 — 2 500 €\nRui Lopes — CC 87654321 — 2 500 €' },
      { k: 'capital', l: 'Capital social (€)' }, { k: 'gerentes', l: 'Gerentes designados' },
      { k: 'obrigar', l: 'Forma de obrigar', t: 'select', o: ['assinatura de um gerente', 'assinatura de dois gerentes'] },
      { k: 'consent', l: 'Cessão de quotas a estranhos depende do consentimento da sociedade', t: 'check' }, LOC],
    gerar: function (p) {
      var s = _linhas(p.socios), out = ['CONTRATO DE SOCIEDADE POR QUOTAS', '', 'Entre os sócios abaixo identificados é constituída uma sociedade comercial por quotas, que se rege pelos seguintes estatutos:', '',
        'Artigo 1.º (Firma e sede)', 'A sociedade adota a firma «' + _v(p.firma, 'FIRMA, LDA.') + '» e tem sede em ' + _v(p.sede, 'SEDE') + '. A gerência pode deslocar a sede dentro do mesmo concelho ou para concelho limítrofe.', '',
        'Artigo 2.º (Objeto)', 'A sociedade tem por objeto ' + _v(p.objeto, 'OBJETO SOCIAL') + '.', '',
        'Artigo 3.º (Capital)', 'O capital social, integralmente subscrito, é de ' + _euros(p.capital) + ', dividido nas seguintes quotas:'];
      (s.length ? s : ['[SÓCIO — IDENTIFICAÇÃO — VALOR DA QUOTA (MÍNIMO 1 €)]']).forEach(function (x) { out.push('— ' + x); });
      out.push('As entradas são realizadas em dinheiro, até ao final do primeiro exercício económico, declarando os sócios, sob sua responsabilidade, o cumprimento dessa obrigação.', '',
        'Artigo 4.º (Gerência)', 'A gerência, remunerada ou não conforme deliberação dos sócios, fica a cargo de ' + _v(p.gerentes, 'GERENTE(S)') + '. A sociedade obriga-se com a ' + (p.obrigar || 'assinatura de um gerente') + '.', '',
        'Artigo 5.º (Cessão de quotas)', p.consent ? 'A cessão de quotas a terceiros depende do consentimento da sociedade; entre sócios, é livre.' : 'A cessão de quotas é livre entre sócios e, quanto a terceiros, os restantes sócios gozam de direito de preferência.', '',
        'Artigo 6.º (Lucros)', 'Os lucros distribuíveis têm o destino que for deliberado em assembleia geral, nos termos da lei.', '',
        'Nota: o contrato é celebrado por escrito com reconhecimento presencial das assinaturas, ou nos serviços de registo («Empresa na Hora»), e o registo comercial é obrigatório (art. 7.º do CSC; art. 3.º do CRCom).');
      return assinar(p, out, (s.length ? s : ['Sócio A', 'Sócio B']).map(function (x) { return 'O(A) Sócio(a) ' + x.split('—')[0].trim() + ','; }));
    }
  });

  MINUTAS.push({
    id: 'confissao_divida', nome: 'Confissão de dívida e acordo de pagamento em prestações', area: 'Contratos e sociedades',
    desc: 'Reconhecimento de dívida com plano de prestações, vencimento antecipado e possibilidade de título executivo.',
    base: 'Reconhecimento de dívida: dispensa o credor de provar a relação fundamental, que se presume, devendo constar de documento escrito (art. 458.º do CC). Falta de uma prestação: vencimento de todas (art. 781.º do CC). Autenticado ou exarado por notário, o documento é título executivo (art. 703.º do CPC (n.º 1, al. b))).',
    campos: ident('d_', 'Devedor').concat(ident('c_', 'Credor')).concat([
      { k: 'origem', l: 'Origem da dívida', ph: 'fornecimento de materiais de construção em 2026' }, { k: 'valor', l: 'Valor total reconhecido (€)' },
      { k: 'n', l: 'Número de prestações' }, { k: 'prest', l: 'Valor de cada prestação (€)' }, { k: 'dia', l: 'Dia de pagamento mensal e primeira prestação' },
      { k: 'iban', l: 'IBAN do credor' }, { k: 'juros', l: 'Juros convencionados (taxa) ou «sem juros»' }, LOC]),
    gerar: function (p) {
      return contrato(p, 'CONFISSÃO DE DÍVIDA E ACORDO DE PAGAMENTO', [['d_', 'Devedor'], ['c_', 'Credor']], 'É celebrado o presente acordo, que se rege pelas cláusulas seguintes:', [
        ['Reconhecimento', 'O Devedor reconhece dever ao Credor a quantia de ' + _euros(p.valor) + ', proveniente de ' + _v(p.origem, 'ORIGEM DA DÍVIDA') + ' (art. 458.º do CC).'],
        ['Plano de pagamento', 'A dívida é paga em ' + _v(p.n, 'N.º') + ' prestações mensais e sucessivas de ' + _euros(p.prest) + ', vencendo-se a primeira em ' + _v(p.dia, 'DATA') + ' e as restantes no mesmo dia dos meses seguintes, por transferência para o IBAN ' + _v(p.iban, 'IBAN') + '.'],
        ['Juros', 'Sobre as prestações vencem-se juros à taxa de ' + _v(p.juros, 'TAXA OU «SEM JUROS»') + '; em caso de mora, juros à taxa legal.'],
        ['Vencimento antecipado', 'A falta de pagamento de qualquer prestação importa o vencimento imediato de todas as restantes (art. 781.º do CC), podendo o Credor exigir o valor em dívida de uma só vez.'],
        ['Força executiva', 'As partes declaram que pretendem autenticar este documento, para que constitua título executivo (art. 703.º do CPC (n.º 1, al. b))).'],
        ['Pagamento antecipado', 'O Devedor pode, a todo o tempo, antecipar o pagamento total ou parcial da dívida.']]);
    }
  });

  /* ===================== CARTAS E COMUNICAÇÕES ===================== */
  MINUTAS.push({
    id: 'oposicao_renovacao', nome: 'Oposição à renovação do arrendamento', area: 'Cartas e comunicações',
    desc: 'Comunicação do senhorio ou do arrendatário para impedir a renovação automática de um contrato com prazo certo.',
    base: 'Senhorio: antecedência de 240, 120, 60 dias ou um terço do prazo, conforme a duração do contrato ou da renovação (art. 1097.º do CC, n.º 1); a oposição à primeira renovação só produz efeitos 3 anos após a celebração, salvo necessidade de habitação própria ou de descendente em 1.º grau (n.os 3 e 4). Arrendatário: 120, 90, 60 dias ou um terço do prazo (art. 1098.º, n.º 1); denúncia a todo o tempo após um terço do prazo (n.º 3). A antecedência conta-se até ao termo do contrato ou da renovação.',
    campos: [{ k: 'quem', l: 'Quem se opõe', t: 'select', o: ['senhorio', 'arrendatário'] }, { k: 'dest', l: 'Destinatário — nome' }, { k: 'd_morada', l: 'Destinatário — morada' }, { k: 'rem', l: 'Remetente — nome' },
      { k: 'locado', l: 'Locado (morada)' }, { k: 'inicio', l: 'Data de início do contrato' },
      { k: 'duracao', l: 'Duração do contrato ou da renovação em curso', t: 'select', o: ['6 anos ou mais', '1 ano ou mais e menos de 6', '6 meses ou mais e menos de 1 ano', 'menos de 6 meses'] },
      { k: 'termo', l: 'Data do termo do contrato ou da renovação' }, LOC],
    gerar: function (p) {
      var sen = !/arrendat/.test(p.quem || ''), dur = p.duracao || '1 ano ou mais e menos de 6', ix = ['6 anos ou mais', '1 ano ou mais e menos de 6', '6 meses ou mais e menos de 1 ano', 'menos de 6 meses'].indexOf(dur);
      var ant = (sen ? ['240 dias', '120 dias', '60 dias', 'um terço do prazo'] : ['120 dias', '90 dias', '60 dias', 'um terço do prazo'])[ix < 0 ? 1 : ix];
      var corpo = ['Na qualidade de ' + (sen ? 'senhorio' : 'arrendatário(a)') + ' do imóvel sito em ' + _v(p.locado, 'MORADA DO LOCADO') + ', objeto do contrato de arrendamento iniciado em ' + _v(p.inicio, 'DATA') + ', venho comunicar a V. Ex.ª a minha oposição à sua renovação, nos termos do artigo ' + (sen ? '1097.º' : '1098.º') + ' do Código Civil.', '',
        'O contrato cessará, assim, no termo do prazo em curso, em ' + _v(p.termo, 'DATA DO TERMO') + ', sendo observada a antecedência mínima legal de ' + ant + '.', ''];
      if (sen) corpo.push('Tratando-se da primeira renovação, a oposição só produz efeitos decorridos três anos sobre a celebração do contrato, salvo necessidade de habitação do senhorio ou de descendente em 1.º grau (art. 1097.º, n.os 3 e 4, do CC).', '', 'Solicito a entrega do locado livre de pessoas e bens, no estado em que foi recebido, na data indicada, bem como das respetivas chaves.');
      else corpo.push('Comprometo-me a entregar o locado livre de pessoas e bens, e as respetivas chaves, na data indicada, solicitando a restituição da caução prestada, deduzida do que for legitimamente devido.');
      return carta(p.dest, p.d_morada, 'Oposição à renovação do contrato de arrendamento', corpo, p, 'O(A) ' + (sen ? 'Senhorio' : 'Arrendatário(a)') + ', ' + _v(p.rem, 'NOME') + ',');
    }
  });

  MINUTAS.push({
    id: 'denuncia_defeitos_obra', nome: 'Denúncia de defeitos da obra ao empreiteiro', area: 'Cartas e comunicações',
    desc: 'Carta do dono da obra a denunciar defeitos e a exigir a sua eliminação, preservando os direitos legais.',
    base: 'Denúncia nos 30 dias seguintes à descoberta, sob pena de caducidade; o reconhecimento pelo empreiteiro equivale à denúncia (art. 1220.º do CC). Eliminação dos defeitos ou nova construção (art. 1221.º); redução do preço ou resolução (art. 1222.º). Caducidade: um ano após a recusa ou aceitação com reserva, ou após a denúncia se o defeito era desconhecido, com limite de 2 anos desde a entrega (art. 1224.º). Imóveis de longa duração: 5 anos, denúncia em 1 ano e pedido no ano seguinte (art. 1225.º).',
    prazo: { d: 30, tipo: 'subst', ev: 'Data da descoberta dos defeitos', base: 'art. 1220.º, n.º 1, do CC', nota: 'Em imóveis de longa duração, o prazo de denúncia é de um ano (art. 1225.º, n.º 2, do CC).' },
    campos: [{ k: 'empreiteiro', l: 'Empreiteiro' }, { k: 'e_morada', l: 'Morada do empreiteiro' }, { k: 'dono', l: 'Dono da obra — nome' },
      { k: 'obra', l: 'Obra, contrato e data de entrega' }, { k: 'defeitos', l: 'Defeitos (um por linha)', t: 'area' }, { k: 'descoberta', l: 'Data da descoberta' },
      { k: 'imovel', l: 'Trata-se de edifício destinado a longa duração', t: 'check' }, { k: 'prazoel', l: 'Prazo para eliminar os defeitos (dias)' }, LOC],
    gerar: function (p) {
      var d = _linhas(p.defeitos), corpo = ['Na qualidade de dono(a) da obra ' + _v(p.obra, 'OBRA, CONTRATO E DATA DE ENTREGA') + ', venho denunciar os seguintes defeitos, descobertos em ' + _v(p.descoberta, 'DATA') + ':', ''];
      (d.length ? d : ['[DESCRIÇÃO DE CADA DEFEITO E LOCAL]']).forEach(function (x, i) { corpo.push((i + 1) + '. ' + x); });
      corpo.push('', 'A presente denúncia é feita dentro do prazo legal (' + (p.imovel ? 'art. 1225.º, n.º 2, do CC' : 'art. 1220.º, n.º 1, do CC') + ').', '', 'Exijo a eliminação dos defeitos, a expensas de V. Ex.ª, no prazo de ' + _v(p.prazoel, '30') + ' dias (art. 1221.º do CC). Na falta de eliminação, reservo-me o direito de pedir que o preço seja reduzido ou que o contrato seja resolvido, além da indemnização pelos danos sofridos (art. 1222.º do CC), bem como de recorrer às vias judiciais.', '', 'Solicito que me indique, com a brevidade possível, data para a vistoria dos defeitos.');
      return carta(p.empreiteiro, p.e_morada, 'Denúncia de defeitos da obra', corpo, p, 'O(A) Dono(a) da Obra, ' + _v(p.dono, 'NOME') + ',');
    }
  });

  MINUTAS.push({
    id: 'notif_avulsa', nome: 'Requerimento de notificação judicial avulsa', area: 'Cartas e comunicações',
    desc: 'Pedido ao tribunal para notificar alguém de uma declaração, com prova segura da receção.',
    base: 'Depende de despacho prévio; feita por agente de execução ou funcionário de justiça, na própria pessoa do notificando, entregando o duplicado e os documentos; lavra-se certidão assinada pelo notificado (art. 256.º do CPC). Não admite oposição; os direitos exercem-se nas ações próprias; do indeferimento cabe recurso até à Relação (art. 257.º do CPC).',
    campos: [T].concat(ident('a_', 'Requerente')).concat(ident('r_', 'Notificando')).concat([
      { k: 'declaracao', l: 'Declaração a notificar (texto)', t: 'area', ph: 'que resolve o contrato de … com fundamento em …' },
      { k: 'ae', l: 'Agente de execução designado (se houver)' }, { k: 'docs', l: 'Documentos a entregar com a notificação (um por linha)', t: 'area' }, LOC]),
    gerar: function (p) {
      var out = cab(p).concat([_ident(p, 'a_') + ',', '', 'vem, nos termos dos artigos 256.º e 257.º do Código de Processo Civil, requerer a', '', 'NOTIFICAÇÃO JUDICIAL AVULSA', '', 'de ' + _ident(p, 'r_') + ',', '', 'para que fique ciente do seguinte:', '', _v(p.declaracao, 'DECLARAÇÃO A NOTIFICAR'), '',
        'Requer que a notificação seja efetuada na própria pessoa do notificando, ' + ((p.ae || '').trim() ? 'pelo agente de execução ' + p.ae.trim() : 'por agente de execução ou funcionário de justiça') + ', com entrega do duplicado deste requerimento e dos documentos que o acompanham, e que, lavrada a certidão, lhe sejam entregues o requerimento e a certidão (art. 256.º do CPC).', '']);
      var d = _linhas(p.docs); out.push('Junta: duplicado' + (d.length ? '; ' + d.join('; ') : '') + '; comprovativo do pagamento da taxa de justiça.');
      return fecho(p, out);
    }
  });

  /* ===================== INSOLVÊNCIA ===================== */
  MINUTAS.push({
    id: 'apresentacao_insolv', nome: 'Apresentação à insolvência de pessoa singular, com exoneração do passivo', area: 'Insolvência',
    desc: 'Petição do próprio devedor (não empresário) a requerer a declaração de insolvência e a exoneração do passivo restante.',
    base: 'Situação de insolvência: impossibilidade de cumprir as obrigações vencidas (art. 3.º do CIRE). A pessoa singular não titular de empresa não tem o dever de apresentação (art. 18.º, n.º 2, al. b)). Petição: factos, pedido e indicação se a insolvência é atual ou iminente e se pretende a exoneração (art. 23.º); documentos obrigatórios, incluindo a lista de credores (art. 24.º). Exoneração dos créditos não pagos no processo ou nos 3 anos seguintes ao encerramento (art. 235.º); pedido no requerimento de apresentação (art. 236.º); cessão do rendimento disponível a fiduciário durante 3 anos (art. 239.º).',
    campos: [T].concat(ident('a_', 'Requerente (devedor)')).concat([
      { k: 'situacao', l: 'Situação', t: 'select', o: ['insolvência atual', 'insolvência iminente'] },
      { k: 'causas', l: 'Causas da insolvência (um por linha)', t: 'area', ph: 'Desemprego desde 2025\nCrédito à habitação e dois créditos pessoais' },
      { k: 'rendimentos', l: 'Rendimentos e encargos mensais do agregado', t: 'area' },
      { k: 'passivo', l: 'Passivo total (€)' }, { k: 'ativo', l: 'Bens (descrição e valor; um por linha)', t: 'area' },
      { k: 'exoneracao', l: 'Requerer a exoneração do passivo restante', t: 'check' },
      { k: 'empresa', l: 'Explorou empresa nos últimos três anos', t: 'check' }, LOC]),
    gerar: function (p) {
      var n = { v: 0 }, at = /atual/.test(p.situacao || 'atual'), b = _linhas(p.ativo);
      var out = cab(p).concat([_ident(p, 'a_') + ',', '', 'vem, nos termos dos artigos 18.º, 23.º e 24.º do CIRE, apresentar-se à', '', 'INSOLVÊNCIA,', '', 'nos termos e com os fundamentos seguintes:', '']);
      A(['O(A) Requerente é pessoa singular' + (p.empresa ? ' e explorou uma empresa nos últimos três anos' : ' e não é titular de qualquer empresa') + '.'].concat(_linhas(p.causas)).concat([
        'Os rendimentos e encargos do agregado são os seguintes: ' + _v(p.rendimentos, 'RENDIMENTOS E ENCARGOS MENSAIS') + '.',
        'O passivo ascende a ' + _euros(p.passivo) + ', conforme a relação de credores junta, e o património conhecido é o seguinte: ' + (b.length ? b.join('; ') : '[BENS E VALORES]') + '.',
        'O(A) Requerente encontra-se em situação de insolvência ' + (at ? 'atual, por não conseguir pagar as dívidas já vencidas (art. 3.º do CIRE (n.º 1))' : 'iminente') + ' (art. 23.º, n.º 2, al. a), do CIRE).']), out, n);
      if (p.exoneracao) { out.push('DA EXONERAÇÃO DO PASSIVO RESTANTE', ''); A(['O(A) Requerente pretende a exoneração do passivo restante (art. 235.º e art. 236.º, n.º 1, do CIRE), declarando que preenche os requisitos legais e que se dispõe a observar todas as condições exigidas, incluindo a cessão do rendimento disponível ao fiduciário durante os três anos subsequentes ao encerramento do processo (art. 239.º do CIRE).'], out, n); }
      out.push('Termos em que requer que seja declarada a sua insolvência' + (p.exoneracao ? ' e admitido liminarmente o pedido de exoneração do passivo restante, proferindo-se o despacho inicial' : '') + '.', '', 'Junta: relação de credores; relação de ações e execuções pendentes; documento sobre a atividade dos últimos três anos; relação de bens; declarações de rendimentos; procuração forense (art. 24.º do CIRE).');
      return fecho(p, out);
    }
  });

  MINUTAS.push({
    id: 'reclamacao_creditos', nome: 'Reclamação de créditos em processo de insolvência', area: 'Insolvência',
    desc: 'Requerimento dirigido ao administrador da insolvência, no prazo fixado na sentença, com natureza e garantias do crédito.',
    base: 'Reclamação no prazo fixado na sentença (até 30 dias — art. 36.º, n.º 1, al. j), do CIRE), com proveniência, vencimento, capital e juros, condições, natureza (comum, subordinado, privilegiado ou garantido) e garantias, garantes, taxa de juro e IBAN (art. 128.º, n.º 1). Impugnação da lista de credores em 10 dias (art. 130.º). Reclamação tardia por ação: art. 146.º.',
    prazo: { d: 30, tipo: 'proc', ev: 'Data da sentença (ver o prazo nela fixado)', base: 'art. 36.º, n.º 1, al. j), e art. 128.º do CIRE', nota: 'O prazo concreto é o fixado na sentença (até 30 dias); confirme no anúncio.' },
    campos: [{ k: 'ai', l: 'Administrador(a) da insolvência — nome e domicílio profissional' }, { k: 'tribunal', l: 'Tribunal e processo' }, { k: 'insolvente', l: 'Insolvente' },
      { k: 'credor', l: 'Credor — identificação completa' }, { k: 'origem', l: 'Proveniência do crédito (contrato, faturas, datas)' }, { k: 'venc', l: 'Data(s) de vencimento' },
      { k: 'capital', l: 'Capital (€)' }, { k: 'juros', l: 'Juros vencidos até à declaração (€) e taxa' },
      { k: 'natureza', l: 'Natureza', t: 'select', o: ['comum', 'garantido', 'privilegiado', 'subordinado'] }, { k: 'garantia', l: 'Garantia (bem e identificação registral) ou privilégio' },
      { k: 'garantes', l: 'Garantias pessoais (fiadores, avalistas)' }, { k: 'iban', l: 'IBAN do credor' }, { k: 'docs', l: 'Documentos (um por linha)', t: 'area' }, LOC],
    gerar: function (p) {
      var out = ['Exmo.(a) Senhor(a) Administrador(a) da Insolvência', _v(p.ai, 'NOME E DOMICÍLIO PROFISSIONAL'), 'Processo: ' + _v(p.tribunal, 'TRIBUNAL E N.º DO PROCESSO'), 'Insolvente: ' + _v(p.insolvente, 'INSOLVENTE'), '', 'ASSUNTO: Reclamação de créditos (art. 128.º do CIRE)', '',
        _v(p.credor, 'CREDOR') + ', vem, no prazo fixado na sentença declaratória da insolvência, reclamar o seu crédito, nos termos seguintes:', '',
        'a) Proveniência: ' + _v(p.origem, 'ORIGEM DO CRÉDITO') + ';', 'b) Vencimento: ' + _v(p.venc, 'DATA(S)') + ';', 'c) Capital: ' + _euros(p.capital) + '; juros vencidos até à data da declaração: ' + _v(p.juros, 'VALOR E TAXA') + ';', 'd) Condições a que o crédito está sujeito: nenhumas, salvo as indicadas nos documentos juntos;',
        'e) Natureza: ' + (p.natureza || 'comum') + ((p.garantia || '').trim() ? ', beneficiando de ' + p.garantia.trim() : '') + ';', 'f) Garantias pessoais: ' + _v(p.garantes, 'INEXISTENTES OU IDENTIFICAÇÃO DOS GARANTES') + ';', 'g) IBAN para pagamento: ' + _v(p.iban, 'IBAN') + '.', '',
        'Requer que o crédito seja reconhecido com a natureza indicada e incluído na lista de credores reconhecidos.', ''];
      var d = _linhas(p.docs); out.push('Junta: ' + (d.length ? d.join('; ') : 'documentos comprovativos do crédito') + '.');
      return fecho(p, out, 'O(A) Credor(a) / O(A) Advogado(a),');
    }
  });
})();

/* LEXDESK — minutas profissionais, lote 6: advocacia, contraordenações, incidentes e cautelares, ações reais, penal e trabalho (modelos originais) */
(function () {
  if (typeof MINUTAS === 'undefined') return;
  var A = function (l, out, n, vazio) { (l.length ? l : [vazio]).forEach(function (f) { n.v++; out.push(n.v + '.º', f, ''); }); };
  var L = function (l, out, vazio) { if (l.length) l.forEach(function (t, i) { out.push((i + 1) + '. ' + t); }); else out.push('1. ' + (vazio || '[NOME, PROFISSÃO E MORADA]')); };
  var fecho = function (p, out, quem) { out.push('', _v(p.local, 'LOCAL') + ', ' + _hoje() + '.', '', quem || 'O(A) Advogado(a),', '', '_______________________________'); return out.join('\n'); };
  var cab = function (p) { var c = ['Exmo.(a) Senhor(a) Juiz(a) de Direito', _v(p.tribunal, 'TRIBUNAL E JUÍZO')]; if ((p.proc || '').trim()) c.push('Processo n.º ' + p.proc.trim()); c.push(''); return c; };
  var T = { k: 'tribunal', l: 'Tribunal e juízo' }, P = { k: 'proc', l: 'N.º do processo' }, LOC = { k: 'local', l: 'Local' };
  var ident = function (pre, quem) { return [{ k: pre + 'nome', l: quem + ' — nome ou firma' }, { k: pre + 'estado', l: quem + ' — estado civil (se pessoa singular)' }, { k: pre + 'prof', l: quem + ' — profissão (se pessoa singular)' }, { k: pre + 'cc', l: quem + ' — n.º de identificação civil ou de pessoa coletiva' }, { k: pre + 'nif', l: quem + ' — NIF / NIPC' }, { k: pre + 'morada', l: quem + ' — morada ou sede' }]; };
  var parte = { k: 'parte', l: 'Parte (nome e posição: autor, réu, arguido…)' };
  var assinar = function (p, out, quem) { out.push('', _v(p.local, 'LOCAL') + ', ' + _hoje() + '.', ''); quem.forEach(function (q) { out.push(q, '', '_______________________________', ''); }); return out.join('\n').replace(/\n+$/, ''); };
  var prova = function (out, p) { out.push('', 'PROVA', 'Documental: a junta.', 'Testemunhal:'); L(_linhas(p.testemunhas), out); };
  var TEST = { k: 'testemunhas', l: 'Testemunhas (uma por linha)', t: 'area' }, DOCS = { k: 'docs', l: 'Documentos (um por linha)', t: 'area' };
  var junta = function (out, p, base) { var d = _linhas(p.docs); out.push('', 'Junta: ' + (base || 'procuração forense e comprovativo do pagamento da taxa de justiça') + (d.length ? '; ' + d.join('; ') : '') + '.'); };

  /* ===================== ADVOCACIA ===================== */
  MINUTAS.push({
    id: 'substabelecimento', nome: 'Substabelecimento (com ou sem reserva)', area: 'Advocacia',
    desc: 'Transferência, total ou parcial, dos poderes forenses para outro advogado, num processo ou em geral.',
    base: 'O poder de substabelecer presume-se incluído no mandato judicial; o substabelecimento sem reserva exclui o mandatário anterior (art. 44.º do CPC, n.os 2 e 3). Substituição do procurador: só se permitida, e sem exclusão do primitivo salvo declaração em contrário (art. 264.º do CC). Falta ou irregularidade do mandato: art. 48.º do CPC.',
    campos: [{ k: 'adv1', l: 'Advogado(a) substabelecente — nome e cédula' }, { k: 'adv2', l: 'Advogado(a) substabelecido(a) — nome, cédula e domicílio profissional' },
      { k: 'cliente', l: 'Cliente (mandante)' }, { k: 'tipo', l: 'Modalidade', t: 'select', o: ['com reserva', 'sem reserva'] },
      { k: 'ambito', l: 'Âmbito', t: 'select', o: ['no processo indicado', 'em todos os poderes da procuração'] }, { k: 'proc', l: 'Processo e tribunal (se for para um processo)' },
      { k: 'especiais', l: 'Incluir os poderes especiais conferidos na procuração', t: 'check' }, LOC],
    gerar: function (p) {
      var sem = /sem/.test(p.tipo || ''), proc = /processo/.test(p.ambito || 'processo');
      var out = ['SUBSTABELECIMENTO', '', _v(p.adv1, 'ADVOGADO(A) SUBSTABELECENTE E CÉDULA') + ', mandatário(a) de ' + _v(p.cliente, 'CLIENTE') + ', substabelece, ' + (sem ? 'SEM RESERVA' : 'COM RESERVA') + ', em ' + _v(p.adv2, 'ADVOGADO(A) SUBSTABELECIDO(A), CÉDULA E DOMICÍLIO') + ', os poderes que lhe foram conferidos' + (proc ? ' para o processo ' + _v(p.proc, 'N.º DO PROCESSO E TRIBUNAL') : ' pela procuração outorgada pelo(a) mandante') + (p.especiais ? ', incluindo os poderes especiais nela previstos' : '') + '.', '',
        sem ? 'Por ser sem reserva, este substabelecimento determina a cessação da intervenção do(a) substabelecente (art. 44.º, n.º 3, do CPC).' : 'O(A) substabelecente mantém os poderes que lhe foram conferidos, podendo intervir em conjunto ou separadamente com o(a) substabelecido(a).'];
      return assinar(p, out, ['O(A) Substabelecente,', 'Aceito: O(A) Substabelecido(a),']);
    }
  });

  MINUTAS.push({
    id: 'contrato_honorarios', nome: 'Contrato de honorários (convenção com o cliente)', area: 'Advocacia',
    desc: 'Acordo escrito sobre o objeto do serviço, critério dos honorários, provisões e despesas.',
    base: 'Mandato e presunção de onerosidade quando o mandatário atua por profissão; sem acordo, a retribuição segue as tarifas, os usos ou a equidade (art. 1157.º e art. 1158.º do CC). Os honorários devem respeitar as regras deontológicas do Estatuto da Ordem dos Advogados (critérios do tempo, dificuldade, importância do serviço e resultados; proibição da quota litis) — confirme a versão em vigor do Estatuto.',
    campos: [{ k: 'adv', l: 'Advogado(a) — nome, cédula, domicílio profissional, NIF' }, { k: 'cli', l: 'Cliente — identificação completa' },
      { k: 'objeto', l: 'Serviço a prestar', t: 'area' }, { k: 'modo', l: 'Critério', t: 'select', o: ['valor fixo', 'valor por hora', 'fixo por fase processual'] },
      { k: 'valor', l: 'Valor (fixo, por hora ou por fase)' }, { k: 'provisao', l: 'Provisão inicial (€)' },
      { k: 'despesas', l: 'Despesas (taxas de justiça, deslocações) a cargo do cliente', t: 'check' }, LOC],
    gerar: function (p) {
      var out = ['CONVENÇÃO DE HONORÁRIOS', '', 'Entre:', '', 'ADVOGADO(A): ' + _v(p.adv, 'IDENTIFICAÇÃO'), 'CLIENTE: ' + _v(p.cli, 'IDENTIFICAÇÃO'), '', 'é acordado o seguinte:', '',
        '1.ª — Objeto. O(A) Advogado(a) obriga-se a prestar os seguintes serviços: ' + _v(p.objeto, 'DESCRIÇÃO DOS SERVIÇOS') + '. Serviços não incluídos serão objeto de acordo autónomo.', '',
        '2.ª — Honorários. Os honorários são fixados por ' + (p.modo || 'valor fixo') + ': ' + _v(p.valor, 'VALOR') + ', acrescidos de IVA à taxa legal. As partes declaram que o valor atende ao tempo, à complexidade e à importância do serviço, e que não depende do resultado obtido.', '',
        '3.ª — Provisão. O Cliente entrega, nesta data, a provisão de ' + _euros(p.provisao) + ', a deduzir na nota final de honorários e despesas.', '',
        '4.ª — Despesas. ' + (p.despesas ? 'As taxas de justiça, custas, certidões, deslocações e outras despesas são suportadas pelo Cliente, mediante apresentação de comprovativos.' : 'As despesas estão incluídas nos honorários, salvo taxas de justiça e custas.'), '',
        '5.ª — Informação. O(A) Advogado(a) mantém o Cliente informado sobre o andamento do assunto e entrega, no fim, nota discriminada de honorários e despesas.', '',
        '6.ª — Cessação. Qualquer das partes pode pôr termo ao mandato, sendo devidos os honorários correspondentes aos serviços prestados até essa data.'];
      return assinar(p, out, ['O(A) Advogado(a),', 'O(A) Cliente,']);
    }
  });

  MINUTAS.push({
    id: 'nota_honorarios', nome: 'Nota de honorários e despesas', area: 'Advocacia',
    desc: 'Nota discriminada dos serviços prestados, horas, despesas, provisões recebidas e saldo.',
    base: 'Retribuição do mandato oneroso (art. 1158.º do CC). A nota deve discriminar os serviços e as despesas, para permitir ao cliente conferi-la; em caso de divergência, pode ser pedido laudo à Ordem dos Advogados, nos termos do respetivo Estatuto.',
    campos: [{ k: 'adv', l: 'Advogado(a) — nome, cédula, NIF' }, { k: 'cli', l: 'Cliente — nome e NIF' }, { k: 'assunto', l: 'Assunto / processo' },
      { k: 'servicos', l: 'Serviços (descrição — horas ou valor; um por linha)', t: 'area', ph: 'Estudo do processo e reunião — 3 h\nElaboração da contestação — 8 h' },
      { k: 'hora', l: 'Valor hora (€), se aplicável' }, { k: 'honor', l: 'Total de honorários (€, sem IVA)' },
      { k: 'despesas', l: 'Despesas (descrição — valor; uma por linha)', t: 'area' }, { k: 'totdesp', l: 'Total de despesas (€)' }, { k: 'provisoes', l: 'Provisões recebidas (€)' }, LOC],
    gerar: function (p) {
      var num = function (x) { return Number(String(x || '').replace(/\./g, '').replace(',', '.')) || 0; }, h = num(p.honor), iva = Math.round(h * 23) / 100, d = num(p.totdesp), pr = num(p.provisoes), s = h + iva + d - pr;
      var out = ['NOTA DE HONORÁRIOS E DESPESAS', '', 'Advogado(a): ' + _v(p.adv, 'IDENTIFICAÇÃO'), 'Cliente: ' + _v(p.cli, 'IDENTIFICAÇÃO'), 'Assunto: ' + _v(p.assunto, 'ASSUNTO OU PROCESSO'), '', 'I — SERVIÇOS PRESTADOS'];
      var sv = _linhas(p.servicos); (sv.length ? sv : ['[DESCRIÇÃO DE CADA SERVIÇO, DATA E TEMPO]']).forEach(function (x) { out.push('— ' + x); });
      if ((p.hora || '').trim()) out.push('Valor hora: ' + _euros(p.hora));
      out.push('', 'II — DESPESAS'); var dl = _linhas(p.despesas); (dl.length ? dl : ['[DESPESA — VALOR]']).forEach(function (x) { out.push('— ' + x); });
      out.push('', 'III — RESUMO', 'Honorários: ' + (h ? _euros(String(h).replace('.', ',')) : '[VALOR]'), 'IVA (23 %): ' + (h ? _euros(String(iva).replace('.', ',')) : '[VALOR]'), 'Despesas: ' + (d ? _euros(String(d).replace('.', ',')) : '[VALOR]'), 'Provisões recebidas: ' + (pr ? '−' + _euros(String(pr).replace('.', ',')) : '0,00 €'), 'SALDO A PAGAR: ' + (h || d ? _euros(String(Math.round(s * 100) / 100).replace('.', ',')) : '[SALDO]'), '', 'Nota: confirme a taxa de IVA aplicável. Os valores de despesas não sujeitas a IVA devem ser indicados separadamente.');
      return assinar(p, out, ['O(A) Advogado(a),']);
    }
  });

  MINUTAS.push({
    id: 'req_juncao', nome: 'Requerimento de junção de procuração ou documentos', area: 'Advocacia',
    desc: 'Requerimento simples para juntar procuração, substabelecimento ou documentos ao processo, com a justificação do momento.',
    base: 'Documentos: devem ser juntos com o articulado; mais tarde, com multa, enquanto faltarem pelo menos 20 dias para o julgamento, salvo prova de impossibilidade; após esse limite, só os que não puderam ser apresentados antes ou se tornaram necessários por ocorrência posterior (art. 423.º do CPC). Falta ou irregularidade da procuração: suprimento no prazo fixado pelo juiz, com ratificação do processado (art. 48.º do CPC).',
    campos: [T, P, parte, { k: 'oque', l: 'O que se junta', t: 'select', o: ['procuração forense (e ratificação do processado)', 'substabelecimento', 'documentos'] },
      { k: 'lista', l: 'Documentos (um por linha)', t: 'area' },
      { k: 'momento', l: 'Momento da junção de documentos', t: 'select', o: ['com o articulado', 'até 20 dias antes da audiência final', 'depois desse limite (superveniência ou impossibilidade)'] },
      { k: 'justif', l: 'Justificação (impossibilidade anterior ou facto superveniente)', t: 'area' }, LOC],
    gerar: function (p) {
      var o = p.oque || 'documentos', out = cab(p);
      if (/procura/.test(o)) out.push(_v(p.parte, 'PARTE') + ', nos autos à margem identificados, vem juntar procuração forense a favor do(a) signatário(a), ratificando todo o processado (art. 48.º, n.º 2, do CPC).');
      else if (/substabelecimento/.test(o)) out.push(_v(p.parte, 'PARTE') + ', nos autos à margem identificados, vem juntar o substabelecimento que se anexa, requerendo que as notificações passem a ser feitas também (ou apenas, se sem reserva) ao(à) mandatário(a) substabelecido(a).');
      else {
        var m = p.momento || 'até 20 dias antes da audiência final', l = _linhas(p.lista);
        out.push(_v(p.parte, 'PARTE') + ', nos autos à margem identificados, vem requerer a junção dos seguintes documentos:', '');
        (l.length ? l : ['[DOCUMENTO E FACTO QUE PROVA]']).forEach(function (x, i) { out.push('Documento n.º ' + (i + 1) + ': ' + x); });
        out.push('');
        if (/limite/.test(m)) out.push('A junção é admissível após o limite legal porque ' + _v(p.justif, 'IMPOSSIBILIDADE ANTERIOR OU OCORRÊNCIA POSTERIOR') + ' (art. 423.º, n.º 3, do CPC).');
        else if (/20 dias/.test(m)) out.push((p.justif || '').trim() ? 'Os documentos não puderam ser juntos com o articulado porque ' + p.justif.trim() + ', pelo que não é devida multa (art. 423.º, n.º 2, do CPC).' : 'A junção é feita até 20 dias antes da audiência final, nos termos do art. 423.º, n.º 2, do CPC.');
        else out.push('Os documentos destinam-se a provar os factos alegados no articulado com que são apresentados (art. 423.º, n.º 1, do CPC).');
        out.push('', 'Requer a notificação da parte contrária.');
      }
      return fecho(p, out);
    }
  });

  /* ===================== CONTRAORDENAÇÕES ===================== */
  MINUTAS.push({
    id: 'defesa_co', nome: 'Defesa escrita em processo de contraordenação', area: 'Contraordenações',
    desc: 'Pronúncia do arguido perante a autoridade administrativa antes de lhe ser aplicada coima (trânsito, ambiente, laboral, consumo…).',
    base: 'Direito de audição e defesa: não pode ser aplicada coima ou sanção acessória sem que o arguido possa pronunciar-se, em prazo razoável, sobre a contraordenação e as sanções (art. 50.º do RGCO). O prazo concreto é o indicado na notificação (em regra 10 a 20 dias úteis, conforme o regime setorial, por exemplo o Código da Estrada). Confirme sempre o regime especial aplicável.',
    campos: [{ k: 'entidade', l: 'Autoridade administrativa', ph: 'Autoridade Nacional de Segurança Rodoviária' }, { k: 'auto', l: 'N.º do auto / processo' }, { k: 'arg', l: 'Arguido — identificação completa' },
      { k: 'infracao', l: 'Infração imputada e norma' }, { k: 'factos', l: 'Versão dos factos (um por linha)', t: 'area' },
      { k: 'nulidades', l: 'Vícios do auto ou da notificação (um por linha)', t: 'area', ph: 'O auto não indica o aparelho de medição nem a sua verificação metrológica' },
      { k: 'pedido', l: 'Pedido', t: 'select', o: ['arquivamento', 'admoestação', 'coima pelo mínimo e dispensa da sanção acessória'] },
      TEST, DOCS, LOC],
    gerar: function (p) {
      var n = { v: 0 }, nul = _linhas(p.nulidades), out = ['Exmo.(a) Senhor(a)', _v(p.entidade, 'AUTORIDADE ADMINISTRATIVA'), 'Processo / auto n.º ' + _v(p.auto, 'N.º'), '', _v(p.arg, 'ARGUIDO') + ', notificado(a) para exercer o direito de audição e defesa, vem, ao abrigo do artigo 50.º do RGCO, apresentar a sua', '', 'DEFESA', '', 'nos termos seguintes:', ''];
      A(['Ao arguido é imputada a seguinte infração: ' + _v(p.infracao, 'INFRAÇÃO E NORMA') + '.'], out, n);
      if (nul.length) { out.push('I — DOS VÍCIOS DO PROCESSO', ''); A(nul, out, n); }
      out.push((nul.length ? 'II' : 'I') + ' — DOS FACTOS', ''); A(_linhas(p.factos), out, n, '[VERSÃO DO ARGUIDO, COM AS PROVAS]');
      var pd = p.pedido || 'arquivamento';
      out.push('Termos em que requer ' + (/arquiv/.test(pd) ? 'o arquivamento do processo' : /admoesta/.test(pd) ? 'que, a ser considerada provada a infração, seja proferida apenas admoestação, atenta a reduzida gravidade e a culpa diminuta' : 'que, a ser aplicada sanção, a coima seja fixada pelo mínimo legal e o arguido dispensado da sanção acessória, ou esta suspensa na sua execução') + ', e que sejam inquiridas as testemunhas indicadas.');
      prova(out, p); junta(out, p, 'documentos de identificação e de prova');
      return fecho(p, out, 'O(A) Arguido(a) / O(A) Advogado(a),');
    }
  });

  MINUTAS.push({
    id: 'impugnacao_co', nome: 'Impugnação judicial de decisão de contraordenação', area: 'Contraordenações',
    desc: 'Recurso para o tribunal da decisão que aplicou coima, com alegações e conclusões.',
    base: 'A decisão que aplica coima é impugnável judicialmente, pelo arguido ou defensor, por escrito, com alegações e conclusões, entregue à entidade que decidiu, dentro de 20 dias desde que o arguido teve conhecimento da decisão (art. 59.º do RGCO). O prazo suspende-se aos sábados, domingos e feriados (art. 60.º). Tribunal do lugar da infração (art. 61.º). A autoridade pode revogar a decisão até enviar os autos ao MP, cuja apresentação ao juiz vale como acusação (art. 62.º). Decisão por despacho ou após audiência (art. 64.º).',
    prazo: { d: 20, tipo: 'uteis', ev: 'Data em que o arguido teve conhecimento da decisão', base: 'art. 59.º, n.º 3, e art. 60.º do RGCO', nota: 'Excluem-se sábados, domingos e feriados; regimes especiais podem ter regras próprias.' },
    campos: [{ k: 'tribunal', l: 'Tribunal competente (lugar da infração)' }, { k: 'entidade', l: 'Autoridade que aplicou a coima' }, { k: 'proc', l: 'N.º do processo de contraordenação' }, { k: 'arg', l: 'Arguido — identificação' },
      { k: 'decisao', l: 'Decisão impugnada (data, coima e sanção acessória)' }, { k: 'conhec', l: 'Data do conhecimento da decisão' },
      { k: 'fund', l: 'Fundamentos (um por linha)', t: 'area', ph: 'Nulidade da decisão por falta de fundamentação\nPrescrição do procedimento\nErro na apreciação da prova' },
      { k: 'conclusoes', l: 'Conclusões (uma por linha; se vazio, geradas a partir dos fundamentos)', t: 'area' },
      { k: 'audiencia', l: 'Opor-se à decisão por simples despacho (pretende audiência)', t: 'check' }, TEST, DOCS, LOC],
    gerar: function (p) {
      var n = { v: 0 }, f = _linhas(p.fund), c = _linhas(p.conclusoes);
      var out = ['Exmo.(a) Senhor(a) Juiz(a) de Direito', _v(p.tribunal, 'TRIBUNAL'), '(por intermédio de ' + _v(p.entidade, 'AUTORIDADE ADMINISTRATIVA') + ', processo n.º ' + _v(p.proc, 'N.º') + ')', '', _v(p.arg, 'ARGUIDO') + ', notificado(a) da ' + _v(p.decisao, 'DECISÃO, COIMA E SANÇÃO ACESSÓRIA') + ', de que teve conhecimento em ' + _v(p.conhec, 'DATA') + ', vem, ao abrigo dos artigos 59.º e seguintes do RGCO, interpor', '', 'RECURSO DE IMPUGNAÇÃO JUDICIAL', '', 'o que faz com as seguintes', '', 'ALEGAÇÕES', ''];
      A(['O recurso é tempestivo, por apresentado no prazo de 20 dias, contado com suspensão aos sábados, domingos e feriados (art. 59.º, n.º 3, e art. 60.º do RGCO).'].concat(f), out, n, '[FUNDAMENTOS DE FACTO E DE DIREITO]');
      out.push('CONCLUSÕES', ''); (c.length ? c : f.length ? f.map(function (x) { return x.replace(/\.$/, '') + '.'; }) : ['[SÍNTESE DOS FUNDAMENTOS]']).forEach(function (x, i) { out.push(String.fromCharCode(65 + (i % 26)) + ') ' + x); });
      out.push('', 'Termos em que deve o recurso ser julgado procedente, revogando-se a decisão impugnada e absolvendo-se o(a) arguido(a) ou, subsidiariamente, reduzindo-se a coima ao mínimo e dispensando-se ou suspendendo-se a sanção acessória.', '');
      if (p.audiencia) out.push('O(A) arguido(a) opõe-se a que a decisão seja proferida por simples despacho, requerendo a realização de audiência de julgamento (art. 64.º, n.º 2, do RGCO).', '');
      prova(out, p); junta(out, p, 'procuração forense e cópia da decisão impugnada');
      return fecho(p, out);
    }
  });

  /* ===================== PROCESSO CIVIL: INCIDENTES E CAUTELARES ===================== */
  MINUTAS.push({
    id: 'nulidade_sentenca', nome: 'Arguição de nulidade e pedido de reforma da sentença', area: 'Processo Civil',
    desc: 'Requerimento ao juiz que proferiu a sentença, quando esta não admite recurso ordinário, ou reforma quanto a custas.',
    base: 'Nulidades da sentença: falta de assinatura, de fundamentação, oposição entre fundamentos e decisão ou ininteligibilidade, omissão ou excesso de pronúncia, condenação além do pedido (art. 615.º do CPC, n.º 1). As das als. b) a e) só se arguem perante o juiz se a sentença não admitir recurso ordinário; caso contrário, invocam-se no recurso (n.º 4). Reforma quanto a custas e multa e, não cabendo recurso, por lapso manifesto na norma, na qualificação ou face a prova plena (art. 616.º). Apreciação no despacho de admissão do recurso: art. 617.º. Prazo geral: 10 dias (art. 149.º).',
    prazo: { d: 10, tipo: 'proc', ev: 'Data da notificação da sentença', base: 'art. 149.º, n.º 1, do CPC', nota: 'Se a sentença admitir recurso, as nulidades das als. b) a e) devem ser invocadas no recurso.' },
    campos: [T, P, parte, { k: 'sentenca', l: 'Sentença (data e sentido)' },
      { k: 'vicio', l: 'Vício', t: 'select', o: ['falta de fundamentação de facto ou de direito', 'oposição entre os fundamentos e a decisão / ininteligibilidade', 'omissão de pronúncia', 'excesso de pronúncia', 'condenação além do pedido', 'reforma quanto a custas ou multa', 'reforma por lapso manifesto (sem recurso)'] },
      { k: 'factos', l: 'Demonstração do vício (um por linha)', t: 'area' }, LOC],
    gerar: function (p) {
      var v = p.vicio || 'omissão de pronúncia', ref = /reforma/.test(v), al = /fundamenta/.test(v) ? 'b)' : /oposição/.test(v) ? 'c)' : /pronúncia/.test(v) ? 'd)' : 'e)', n = { v: 0 };
      var out = cab(p).concat([_v(p.parte, 'PARTE') + ', notificado(a) da ' + _v(p.sentenca, 'SENTENÇA') + ', vem ' + (ref ? 'requerer a sua REFORMA' : 'arguir a sua NULIDADE') + ', nos termos ' + (ref ? 'do artigo 616.º' : 'do artigo 615.º, n.º 1, alínea ' + al + ',') + ' do Código de Processo Civil, pelos fundamentos seguintes:', '']);
      A(_linhas(p.factos).concat(ref ? [/custas/.test(v) ? 'A condenação em custas ou multa não corresponde ao decaimento ou à lei aplicável (art. 616.º, n.º 1, do CPC).' : 'Não cabendo recurso da decisão, ocorreu lapso manifesto do julgador, que impõe decisão diversa (art. 616.º, n.º 2, do CPC).'] : ['Verifica-se ' + v + ', o que determina a nulidade da sentença (art. 615.º, n.º 1, al. ' + al + ', do CPC).', 'Não admitindo a sentença recurso ordinário, a nulidade é arguida perante o tribunal que a proferiu (art. 615.º, n.º 4, do CPC).']), out, n, '[DEMONSTRAÇÃO DO VÍCIO]');
      out.push('Termos em que requer que ' + (ref ? 'a sentença seja reformada em conformidade' : 'seja declarada a nulidade e suprida, proferindo-se nova decisão que conheça das questões em falta ou elimine o vício') + '.', '');
      return fecho(p, out);
    }
  });

  MINUTAS.push({
    id: 'prorrogacao_contest', nome: 'Pedido de prorrogação do prazo da contestação', area: 'Processo Civil',
    desc: 'Requerimento do réu para alargar o prazo da contestação, até 30 dias, por motivo ponderoso.',
    base: 'O juiz pode prorrogar o prazo da contestação, sem ouvir a parte contrária, até 30 dias, quando um motivo ponderoso impeça ou dificulte anormalmente a organização da defesa; o pedido não suspende o prazo em curso e é decidido em 24 horas, sem recurso (art. 569.º do CPC, n.os 5 e 6).',
    campos: [T, P, { k: 'reu', l: 'Réu' }, { k: 'citacao', l: 'Data da citação e termo do prazo' }, { k: 'motivo', l: 'Motivo ponderoso (um por linha)', t: 'area', ph: 'A petição tem 400 artigos e 120 documentos em língua estrangeira…' }, { k: 'dias', l: 'Dias de prorrogação pedidos (máx. 30)' }, LOC],
    gerar: function (p) {
      var d = Math.min(30, Number(p.dias) || 30), out = cab(p).concat([_v(p.reu, 'RÉU') + ', citado(a) nos autos à margem identificados (' + _v(p.citacao, 'DATA DA CITAÇÃO E TERMO DO PRAZO') + '), vem, ao abrigo do artigo 569.º, n.º 5, do Código de Processo Civil, requerer a', '', 'PRORROGAÇÃO DO PRAZO DA CONTESTAÇÃO', '', 'pelos fundamentos seguintes:', '']);
      var m = _linhas(p.motivo); (m.length ? m : ['[MOTIVO PONDEROSO QUE IMPEDE OU DIFICULTA ANORMALMENTE A DEFESA]']).forEach(function (x, i) { out.push((i + 1) + '.º', x, ''); });
      out.push('Termos em que requer a prorrogação do prazo da contestação por ' + d + ' dias.', '', 'Nota: este pedido não suspende o prazo em curso (art. 569.º, n.º 6, do CPC); se não for deferido a tempo, a contestação deve ser apresentada no prazo inicial.');
      return fecho(p, out);
    }
  });

  MINUTAS.push({
    id: 'desistencia_transacao', nome: 'Desistência, confissão ou transação', area: 'Processo Civil',
    desc: 'Requerimento para pôr termo ao processo por desistência da instância ou do pedido, confissão ou acordo entre as partes.',
    base: 'O autor pode desistir do pedido, o réu confessá-lo, e as partes transigir, em qualquer estado da instância (art. 283.º do CPC). Efeitos: art. 284.º e art. 285.º. A desistência da instância depende de aceitação do réu se feita depois da contestação; a do pedido é livre (art. 286.º). Forma: documento, termo no processo ou ata; homologação por sentença (art. 290.º).',
    campos: [T, P, { k: 'tipo', l: 'Ato', t: 'select', o: ['transação', 'desistência do pedido', 'desistência da instância', 'confissão do pedido'] },
      { k: 'autor', l: 'Autor' }, { k: 'reu', l: 'Réu' }, { k: 'clausulas', l: 'Termos do acordo (uma cláusula por linha)', t: 'area', ph: 'O réu paga ao autor 6 000 € em 6 prestações mensais…' },
      { k: 'custas', l: 'Custas', t: 'select', o: ['em partes iguais, prescindindo as partes de custas de parte', 'a cargo do réu', 'a cargo do autor'] },
      { k: 'aceita', l: 'O réu aceita a desistência da instância (se já contestou)', t: 'check' }, LOC],
    gerar: function (p) {
      var t = p.tipo || 'transação', out = cab(p), cl = _linhas(p.clausulas);
      if (/transação/.test(t)) {
        out.push(_v(p.autor, 'AUTOR') + ' e ' + _v(p.reu, 'RÉU') + ', partes nos autos à margem identificados, vêm, nos termos dos artigos 283.º, n.º 2, e 290.º do Código de Processo Civil, apresentar a seguinte', '', 'TRANSAÇÃO', '');
        (cl.length ? cl : ['[OBRIGAÇÕES DE CADA PARTE, PRAZOS E VALORES]']).forEach(function (x, i) { out.push((i + 1) + '.ª ' + x); });
        out.push((cl.length + 1) + '.ª As custas ficam ' + (p.custas || 'em partes iguais, prescindindo as partes de custas de parte') + '.', '', 'Requerem a homologação da transação por sentença, com a extinção da instância (art. 290.º, n.º 3, do CPC).');
        return assinar(p, out, ['O(A) Mandatário(a) do Autor,', 'O(A) Mandatário(a) do Réu,']);
      }
      if (/instância/.test(t)) out.push(_v(p.autor, 'AUTOR') + ', nos autos à margem identificados, vem desistir da instância' + (p.aceita ? ', com o acordo do Réu, que subscreve igualmente este requerimento (art. 286.º, n.º 1, do CPC)' : '') + ', requerendo a homologação por sentença (art. 290.º, n.º 3, do CPC). A desistência da instância não impede a propositura de nova ação com o mesmo objeto (art. 285.º, n.º 2, do CPC).');
      else if (/desistência do pedido/.test(t)) out.push(_v(p.autor, 'AUTOR') + ', nos autos à margem identificados, vem desistir do pedido (art. 283.º, n.º 1, e art. 286.º, n.º 2, do CPC), requerendo a homologação por sentença, com a extinção do direito que pretendia fazer valer (art. 285.º, n.º 1, do CPC). Custas: ' + (p.custas || 'a cargo do autor') + '.');
      else out.push(_v(p.reu, 'RÉU') + ', nos autos à margem identificados, vem confessar o pedido (art. 283.º, n.º 1, do CPC), requerendo a homologação por sentença.');
      return fecho(p, out);
    }
  });

  MINUTAS.push({
    id: 'habilitacao', nome: 'Incidente de habilitação de herdeiros', area: 'Processo Civil',
    desc: 'Requerimento para que os sucessores da parte falecida passem a ocupar o seu lugar no processo.',
    base: 'Quando uma parte morre com o processo pendente, os seus sucessores podem ser habilitados a pedido da parte sobreviva ou de qualquer sucessor, contra os demais (art. 351.º do CPC). Se a qualidade de herdeiro já estiver declarada em sentença ou habilitação notarial, a habilitação tem por base a certidão e é processada nos próprios autos (art. 353.º). A morte da parte suspende a instância (art. 269.º e art. 270.º).',
    campos: [T, P, { k: 'req', l: 'Requerente (parte sobreviva ou sucessor)' }, { k: 'falecido', l: 'Parte falecida — nome e data do óbito' },
      { k: 'herdeiros', l: 'Sucessores (nome, parentesco e morada; um por linha)', t: 'area' },
      { k: 'titulo', l: 'Existe habilitação notarial ou sentença que declare os herdeiros', t: 'check' }, LOC],
    gerar: function (p) {
      var h = _linhas(p.herdeiros), out = cab(p).concat([_v(p.req, 'REQUERENTE') + ', nos autos à margem identificados, vem, ao abrigo do artigo 351.º do Código de Processo Civil, deduzir', '', 'INCIDENTE DE HABILITAÇÃO DE HERDEIROS', '', 'nos termos seguintes:', '', '1.º', 'Na pendência da causa faleceu ' + _v(p.falecido, 'PARTE FALECIDA E DATA DO ÓBITO') + ', conforme certidão de óbito que se junta.', '', '2.º', 'Sucederam-lhe as seguintes pessoas:']);
      (h.length ? h : ['[NOME, PARENTESCO E MORADA]']).forEach(function (x) { out.push('— ' + x); });
      out.push('', '3.º', p.titulo ? 'A qualidade de herdeiros encontra-se já declarada em habilitação notarial (ou sentença transitada), cuja certidão se junta, pelo que a habilitação deve ser processada nos próprios autos (art. 353.º do CPC).' : 'A qualidade de herdeiros resulta das certidões de nascimento e casamento que se juntam.', '', 'Termos em que requer que sejam os sucessores indicados julgados habilitados para, em substituição da parte falecida, prosseguirem os termos da causa, citando-se os requeridos para contestar.', '', 'Junta: certidão de óbito; ' + (p.titulo ? 'certidão da habilitação notarial ou da sentença' : 'certidões de nascimento e de casamento') + '.');
      return fecho(p, out);
    }
  });

  MINUTAS.push({
    id: 'intervencao_terceiros', nome: 'Requerimento de intervenção principal provocada', area: 'Processo Civil',
    desc: 'Chamamento de um interessado para intervir na causa, ao lado de uma das partes.',
    base: 'Chamamento em caso de preterição de litisconsórcio necessário, de litisconsórcio voluntário pelo autor, ou por iniciativa do réu nos casos legais (art. 316.º do CPC). Momento: até ao fim dos articulados ou, pelo réu, na contestação (art. 318.º). Citação do chamado, que pode apresentar articulado próprio ou aderir aos de uma das partes (art. 319.º).',
    campos: [T, P, parte, { k: 'chamado', l: 'Chamado — identificação completa' }, { k: 'lado', l: 'Intervém como associado de', t: 'select', o: ['requerente', 'parte contrária'] },
      { k: 'fund', l: 'Fundamento', t: 'select', o: ['litisconsórcio necessário preterido', 'litisconsórcio voluntário (pelo autor)', 'interesse atendível do réu em chamar outros litisconsortes'] },
      { k: 'factos', l: 'Factos que justificam o chamamento (um por linha)', t: 'area' }, LOC],
    gerar: function (p) {
      var n = { v: 0 }, f = p.fund || 'litisconsórcio necessário preterido';
      var out = cab(p).concat([_v(p.parte, 'PARTE') + ', nos autos à margem identificados, vem, ao abrigo dos artigos 316.º e 318.º do Código de Processo Civil, requerer a', '', 'INTERVENÇÃO PRINCIPAL PROVOCADA', '', 'de ' + _v(p.chamado, 'CHAMADO') + ', como associado(a) da ' + (p.lado || 'requerente') + ', com os fundamentos seguintes:', '']);
      A(_linhas(p.factos).concat(['Verifica-se ' + f + ', o que justifica o chamamento (art. 316.º, n.º ' + (/necessário/.test(f) ? '1' : /autor/.test(f) ? '2' : '3') + ', do CPC).', 'O requerimento é apresentado no momento processual próprio (art. 318.º, n.º 1, do CPC).']), out, n, '[FACTOS]');
      out.push('Termos em que requer que, ouvida a parte contrária, seja admitida a intervenção e citado(a) o(a) chamado(a), com entrega de cópia dos articulados (art. 319.º do CPC).');
      return fecho(p, out);
    }
  });

  MINUTAS.push({
    id: 'restituicao_posse', nome: 'Restituição provisória de posse', area: 'Processo Civil',
    desc: 'Procedimento cautelar do possuidor esbulhado com violência, decretado sem ouvir o esbulhador.',
    base: 'O possuidor esbulhado com violência tem direito a ser restituído provisoriamente, sem audiência do esbulhador (art. 1279.º do CC). Deve alegar a posse, o esbulho e a violência; provados, o juiz ordena a restituição sem citação nem audiência (art. 377.º e art. 378.º do CPC). Sem violência, recorre-se ao procedimento cautelar comum (art. 379.º).',
    campos: [T].concat(ident('a_', 'Requerente (possuidor)')).concat(ident('r_', 'Requerido (esbulhador)')).concat([
      { k: 'coisa', l: 'Coisa possuída (descrição e localização)' }, { k: 'posse', l: 'Factos que constituem a posse (um por linha)', t: 'area' },
      { k: 'esbulho', l: 'Esbulho: data e modo (um por linha)', t: 'area' }, { k: 'violencia', l: 'Violência (sobre pessoas ou coisas; um por linha)', t: 'area', ph: 'O requerido arrombou o portão e mudou a fechadura' },
      TEST, LOC]),
    gerar: function (p) {
      var n = { v: 0 }, out = cab(p).concat([_ident(p, 'a_') + ',', '', 'vem requerer', '', 'RESTITUIÇÃO PROVISÓRIA DE POSSE', '', 'contra ' + _ident(p, 'r_') + ',', '', 'com os fundamentos seguintes:', '', 'I — DA POSSE', '']);
      A(['O(A) Requerente possui ' + _v(p.coisa, 'COISA') + '.'].concat(_linhas(p.posse)), out, n);
      out.push('II — DO ESBULHO', ''); A(_linhas(p.esbulho), out, n, '[DATA E MODO DO ESBULHO]');
      out.push('III — DA VIOLÊNCIA', ''); A(_linhas(p.violencia), out, n, '[ATOS DE VIOLÊNCIA SOBRE PESSOAS OU COISAS]');
      A(['Verificam-se a posse, o esbulho e a violência, pelo que o(a) Requerente tem direito a ser restituído(a) provisoriamente, sem audiência do esbulhador (art. 1279.º do CC; art. 377.º e art. 378.º do CPC).'], out, n);
      out.push('Termos em que requer que seja ordenada a restituição provisória da posse, sem citação nem audiência do(a) Requerido(a).');
      prova(out, p); out.push('', 'Junta: procuração forense, documentos e comprovativo da taxa de justiça.');
      return fecho(p, out);
    }
  });

  MINUTAS.push({
    id: 'embargo_obra', nome: 'Embargo de obra nova', area: 'Processo Civil',
    desc: 'Pedido para parar de imediato uma obra que lesa a propriedade, a posse ou outro direito sobre o prédio.',
    base: 'O titular de propriedade, de outro direito real, de um direito pessoal de gozo ou da posse que seja lesado, ou ameaçado de lesão, por uma obra nova pode pedir que esta pare de imediato no prazo de 30 dias após o conhecimento; admite-se o embargo extrajudicial, por notificação verbal perante duas testemunhas, a ratificar judicialmente (art. 397.º do CPC). Embargo por entidades públicas: art. 398.º.',
    prazo: { d: 30, tipo: 'proc', ev: 'Data do conhecimento da obra', base: 'art. 397.º, n.º 1, do CPC', nota: 'Se fizer embargo extrajudicial, deve requerer a ratificação no prazo legal.' },
    campos: [T].concat(ident('a_', 'Requerente')).concat(ident('r_', 'Requerido (dono da obra)')).concat([
      { k: 'direito', l: 'Direito ofendido', t: 'select', o: ['propriedade', 'servidão ou outro direito real', 'direito pessoal de gozo (arrendamento)', 'posse'] },
      { k: 'obra', l: 'Obra nova (descrição, local, data de início)' }, { k: 'conhec', l: 'Data do conhecimento' },
      { k: 'prejuizo', l: 'Prejuízo causado ou ameaçado (um por linha)', t: 'area' }, { k: 'extra', l: 'Já foi feito embargo extrajudicial (pedir ratificação)', t: 'check' }, TEST, LOC]),
    gerar: function (p) {
      var n = { v: 0 }, out = cab(p).concat([_ident(p, 'a_') + ',', '', 'vem requerer', '', p.extra ? 'A RATIFICAÇÃO JUDICIAL DO EMBARGO EXTRAJUDICIAL DE OBRA NOVA' : 'EMBARGO DE OBRA NOVA', '', 'contra ' + _ident(p, 'r_') + ',', '', 'com os fundamentos seguintes:', '']);
      A(['O(A) Requerente é titular de ' + (p.direito || 'propriedade') + ' sobre o prédio que identifica e cuja prova junta.', 'O(A) Requerido(a) iniciou a seguinte obra: ' + _v(p.obra, 'OBRA, LOCAL E DATA') + ', de que o(a) Requerente teve conhecimento em ' + _v(p.conhec, 'DATA') + '.'].concat(_linhas(p.prejuizo)).concat(['A obra ofende o direito do(a) Requerente e causa-lhe, ou ameaça causar-lhe, prejuízo, sendo o pedido tempestivo (art. 397.º, n.º 1, do CPC).', p.extra ? 'O embargo foi feito extrajudicialmente, por notificação verbal ao dono da obra perante duas testemunhas, requerendo-se agora a sua ratificação (art. 397.º, n.º 2, do CPC).' : null]).filter(Boolean), out, n);
      out.push('Termos em que requer que seja ' + (p.extra ? 'ratificado o embargo' : 'ordenada a suspensão imediata da obra') + ', notificando-se o(a) Requerido(a) para não a continuar.');
      prova(out, p); out.push('', 'Junta: procuração forense, certidão predial, fotografias e comprovativo da taxa de justiça.');
      return fecho(p, out);
    }
  });

  MINUTAS.push({
    id: 'arrolamento', nome: 'Arrolamento de bens', area: 'Processo Civil',
    desc: 'Procedimento cautelar para descrever e conservar bens ou documentos em risco de extravio, ocultação ou dissipação.',
    base: 'Receio fundado de que bens ou documentos se percam, sejam escondidos ou dissipados (art. 403.º do CPC, n.º 1); o arrolamento depende de uma ação em que importe identificar os bens ou provar a quem pertencem (n.º 2). Legitimidade: quem tenha interesse na conservação dos bens; credores só quando haja arrecadação da herança (art. 404.º). Arrolamento entre cônjuges em divórcio ou separação: regras próprias (art. 409.º).',
    campos: [T].concat(ident('a_', 'Requerente')).concat(ident('r_', 'Requerido')).concat([
      { k: 'acao', l: 'Ação de que depende (proposta ou a propor)', ph: 'ação de divórcio e subsequente partilha' },
      { k: 'bens', l: 'Bens ou documentos a arrolar (um por linha)', t: 'area' }, { k: 'receio', l: 'Factos que fundamentam o justo receio (um por linha)', t: 'area' },
      { k: 'interesse', l: 'Interesse do requerente na conservação dos bens' }, TEST, LOC]),
    gerar: function (p) {
      var n = { v: 0 }, b = _linhas(p.bens), out = cab(p).concat([_ident(p, 'a_') + ',', '', 'vem requerer', '', 'ARROLAMENTO', '', 'contra ' + _ident(p, 'r_') + ',', '', 'como dependência da ' + _v(p.acao, 'AÇÃO PRINCIPAL') + ', com os fundamentos seguintes:', '']);
      A(['O(A) Requerente tem interesse na conservação dos bens porque ' + _v(p.interesse, 'INTERESSE') + ' (art. 404.º, n.º 1, do CPC).'].concat(_linhas(p.receio)).concat(['Há justo receio de extravio, ocultação ou dissipação dos bens (art. 403.º, n.º 1, do CPC).']), out, n, '[FACTOS DO JUSTO RECEIO]');
      out.push('Termos em que requer o arrolamento dos seguintes bens, com a respetiva descrição, avaliação e depósito:'); (b.length ? b : ['[BEM — LOCALIZAÇÃO — VALOR ESTIMADO]']).forEach(function (x) { out.push('— ' + x); });
      prova(out, p); out.push('', 'Junta: procuração forense, documentos e comprovativo da taxa de justiça.');
      return fecho(p, out);
    }
  });

  MINUTAS.push({
    id: 'alimentos_provisorios', nome: 'Alimentos provisórios (procedimento cautelar)', area: 'Família e sucessões',
    desc: 'Fixação urgente de uma quantia mensal até começar a ser paga a prestação definitiva.',
    base: 'O titular do direito a alimentos pode pedir a fixação da quantia mensal a receber a título provisório, até começar a ser paga a prestação definitiva (art. 384.º do CPC; art. 2007.º do CC). Medida: meios do obrigado e necessidade do alimentando (art. 2004.º do CC). Os provisórios recebidos não são restituídos (art. 2007.º, n.º 2, do CC).',
    campos: [T].concat(ident('a_', 'Requerente')).concat(ident('r_', 'Requerido')).concat([
      { k: 'relacao', l: 'Fundamento do direito a alimentos', ph: 'filha maior estudante universitária (art. 1880.º do CC)' },
      { k: 'necess', l: 'Necessidades mensais (uma por linha)', t: 'area' }, { k: 'meios', l: 'Meios do requerido (um por linha)', t: 'area' }, { k: 'valor', l: 'Quantia mensal pedida (€)' }, TEST, LOC]),
    gerar: function (p) {
      var n = { v: 0 }, out = cab(p).concat([_ident(p, 'a_') + ',', '', 'vem, ao abrigo do artigo 384.º do Código de Processo Civil, requerer a fixação de', '', 'ALIMENTOS PROVISÓRIOS', '', 'contra ' + _ident(p, 'r_') + ',', '', 'nos termos seguintes:', '']);
      A(['O direito a alimentos resulta de: ' + _v(p.relacao, 'FUNDAMENTO') + '.'].concat(_linhas(p.necess)).concat(_linhas(p.meios)).concat(['Os alimentos devem ser proporcionados aos meios do obrigado e à necessidade do alimentando (art. 2004.º do CC).']), out, n);
      out.push('Termos em que requer que o(a) Requerido(a) seja condenado(a) a pagar, a título de alimentos provisórios, a quantia mensal de ' + _euros(p.valor) + ', até ao pagamento da primeira prestação definitiva (art. 384.º do CPC; art. 2007.º do CC).');
      prova(out, p); out.push('', 'Junta: procuração forense, comprovativos de despesas e rendimentos.');
      return fecho(p, out);
    }
  });

  /* ===================== AÇÕES REAIS ===================== */
  MINUTAS.push({
    id: 'reivindicacao', nome: 'Ação de reivindicação', area: 'Processo Civil',
    desc: 'Ação do proprietário para obter o reconhecimento do seu direito e a restituição da coisa.',
    base: 'O dono pode pedir a quem possua ou detenha a coisa que lhe reconheça a propriedade e lha devolva; uma vez reconhecido o direito, a devolução só se recusa nas situações previstas na lei (art. 1311.º do CC). Presunção do registo (art. 7.º do CRPredial). Requisitos da petição: art. 552.º do CPC.',
    campos: [T].concat(ident('a_', 'Autor (proprietário)')).concat(ident('r_', 'Réu (possuidor ou detentor)')).concat([
      { k: 'coisa', l: 'Coisa (descrição, artigo matricial, descrição predial)' }, { k: 'aquisicao', l: 'Forma de aquisição da propriedade (um facto por linha)', t: 'area', ph: 'Compra por escritura de 2015\nPosse pública e pacífica há mais de 20 anos (usucapião)' },
      { k: 'ocupacao', l: 'Ocupação pelo réu (factos)', t: 'area' }, { k: 'indemn', l: 'Pedir indemnização pela ocupação (€/mês)' }, { k: 'valor', l: 'Valor da causa (€)' }, TEST, LOC]),
    gerar: function (p) {
      var n = { v: 0 }, out = cab(p).concat([_ident(p, 'a_') + ',', '', 'vem propor', '', 'AÇÃO DECLARATIVA COM PROCESSO COMUM (REIVINDICAÇÃO)', '', 'contra ' + _ident(p, 'r_') + ',', '', 'nos termos seguintes:', '', 'I — DO DIREITO DE PROPRIEDADE', '']);
      A(['O(A) Autor(a) é proprietário(a) de ' + _v(p.coisa, 'COISA, MATRIZ E DESCRIÇÃO PREDIAL') + ', inscrita a seu favor no registo, o que faz presumir que o direito lhe pertence (art. 7.º do CRPredial).'].concat(_linhas(p.aquisicao)), out, n);
      out.push('II — DA OCUPAÇÃO PELO RÉU', ''); A(_linhas(p.ocupacao).concat(['O(A) Réu(Ré) detém a coisa sem qualquer título que o legitime e recusa restituí-la.']), out, n, '[FACTOS DA OCUPAÇÃO]');
      out.push('Termos em que deve a ação ser julgada procedente e, em consequência:', 'a) Ser reconhecido o direito de propriedade do(a) Autor(a) sobre a coisa identificada;', 'b) Ser o(a) Réu(Ré) condenado(a) a restituí-la livre de pessoas e bens (art. 1311.º do CC);' + ((p.indemn || '').trim() ? '' : ''), (p.indemn || '').trim() ? 'c) Ser o(a) Réu(Ré) condenado(a) a pagar indemnização pela ocupação, à razão de ' + _euros(p.indemn) + ' por mês, desde a citação até à entrega.' : 'c) Ser o(a) Réu(Ré) condenado(a) nas custas.', '', 'Valor: ' + _euros(p.valor) + '.');
      prova(out, p); out.push('', 'Junta: procuração forense, certidão predial, caderneta predial e comprovativo da taxa de justiça.');
      return fecho(p, out);
    }
  });

  MINUTAS.push({
    id: 'acao_preferencia', nome: 'Ação de preferência', area: 'Processo Civil',
    desc: 'Ação do preferente preterido (comproprietário ou arrendatário) para haver para si a coisa vendida.',
    base: 'Comproprietário: primeiro lugar entre os preferentes legais na venda ou dação de quota a estranhos (art. 1409.º do CC); ação no prazo de 6 meses desde o conhecimento dos elementos essenciais, depositando o preço até 15 dias depois de a ação dar entrada (art. 1410.º). Arrendatário há mais de 2 anos: art. 1091.º, com remissão para o mesmo regime. A ação é proposta contra o alienante e o adquirente.',
    campos: [T].concat(ident('a_', 'Autor (preferente)')).concat([
      { k: 'vendedor', l: 'Réu alienante — identificação' }, { k: 'comprador', l: 'Réu adquirente — identificação' },
      { k: 'qualidade', l: 'Qualidade do preferente', t: 'select', o: ['comproprietário', 'arrendatário há mais de dois anos'] },
      { k: 'bem', l: 'Bem ou quota vendida' }, { k: 'venda', l: 'Data, forma e preço da venda' }, { k: 'conhec', l: 'Data do conhecimento dos elementos essenciais' },
      { k: 'preco', l: 'Preço a depositar (€)' }, LOC]),
    gerar: function (p) {
      var n = { v: 0 }, co = /compropriet/.test(p.qualidade || 'compropriet');
      var out = cab(p).concat([_ident(p, 'a_') + ',', '', 'vem propor', '', 'AÇÃO DE PREFERÊNCIA', '', 'contra ' + _v(p.vendedor, 'ALIENANTE') + ' e ' + _v(p.comprador, 'ADQUIRENTE') + ',', '', 'nos termos seguintes:', '']);
      A(['O(A) Autor(a) é ' + (p.qualidade || 'comproprietário') + ' de ' + _v(p.bem, 'BEM') + '.', 'O primeiro réu vendeu ao segundo ' + _v(p.bem, 'BEM OU QUOTA') + ' em ' + _v(p.venda, 'DATA, FORMA E PREÇO') + ', sem dar ao(à) Autor(a) conhecimento do projeto de venda e das respetivas cláusulas.', co ? 'O comproprietário goza de preferência na venda a estranhos da quota de qualquer consorte (art. 1409.º do CC).' : 'O arrendatário há mais de dois anos goza de preferência na venda do local arrendado (art. 1091.º, n.º 1, al. a), do CC).', 'O(A) Autor(a) teve conhecimento dos elementos essenciais da alienação em ' + _v(p.conhec, 'DATA') + ', propondo a ação dentro de seis meses (art. 1410.º, n.º 1, do CC).', 'O(A) Autor(a) depositará o preço devido, de ' + _euros(p.preco) + ', até 15 dias depois de a ação dar entrada (art. 1410.º, n.º 1, do CC).'], out, n);
      out.push('Termos em que deve a ação ser julgada procedente, reconhecendo-se ao(à) Autor(a) o direito de haver para si o bem vendido, substituindo-se ao adquirente na venda, com o cancelamento dos registos a favor deste.', '', 'Valor: ' + _euros(p.preco) + '.', '', 'Junta: procuração forense, certidões de registo, escritura da venda (ou requerimento para a sua junção) e comprovativo da taxa de justiça.');
      return fecho(p, out);
    }
  });

  MINUTAS.push({
    id: 'divisao_coisa_comum', nome: 'Ação de divisão de coisa comum', area: 'Processo Civil',
    desc: 'Pedido para pôr fim à compropriedade, com divisão em espécie ou, sendo indivisível, adjudicação ou venda.',
    base: 'Ninguém é obrigado a permanecer na indivisão, salvo convenção de indivisão por prazo não superior a 5 anos (art. 1412.º do CC). O requerente pede a fixação das quotas e a divisão em substância ou, se a coisa for indivisível, a adjudicação ou venda com repartição do valor, indicando logo as provas (art. 925.º do CPC). Contestação em 30 dias (art. 926.º).',
    campos: [T].concat(ident('a_', 'Requerente')).concat([
      { k: 'consortes', l: 'Outros comproprietários (requeridos) — identificação, um por linha', t: 'area' },
      { k: 'coisa', l: 'Coisa comum (descrição, matriz, registo)' }, { k: 'quotas', l: 'Quotas de cada consorte', ph: 'metade para o requerente e metade para a requerida' },
      { k: 'divisivel', l: 'A coisa é divisível em substância', t: 'check' }, { k: 'valor', l: 'Valor da coisa (€)' }, TEST, LOC]),
    gerar: function (p) {
      var c = _linhas(p.consortes), out = cab(p).concat([_ident(p, 'a_') + ',', '', 'vem propor', '', 'AÇÃO DE DIVISÃO DE COISA COMUM', '', 'contra ' + (c.length ? c.join('; ') : '[OUTROS COMPROPRIETÁRIOS]') + ',', '', 'nos termos seguintes:', '', '1.º', 'Requerente e requeridos são comproprietários de ' + _v(p.coisa, 'COISA COMUM') + ', nas seguintes quotas: ' + _v(p.quotas, 'QUOTAS') + '.', '', '2.º', 'Não existe convenção de indivisão em vigor, e o(a) Requerente não pretende permanecer na indivisão (art. 1412.º, n.º 1, do CC).', '', '3.º', p.divisivel ? 'A coisa é divisível em substância, sem prejuízo do seu valor e utilidade.' : 'A coisa é indivisível, pelo que deve ser adjudicada a algum dos consortes ou vendida, repartindo-se o valor.', '', 'Termos em que requer que, fixadas as quotas, se proceda à ' + (p.divisivel ? 'divisão em substância da coisa comum' : 'adjudicação ou venda da coisa comum, com repartição do valor') + ' (art. 925.º do CPC), citando-se os requeridos para contestar no prazo de 30 dias (art. 926.º do CPC).', '', 'Valor: ' + _euros(p.valor) + '.']);
      prova(out, p); out.push('', 'Junta: procuração forense, certidão predial, caderneta predial e comprovativo da taxa de justiça.');
      return fecho(p, out);
    }
  });

  /* ===================== PROCESSO PENAL ===================== */
  MINUTAS.push({
    id: 'suspensao_provisoria', nome: 'Requerimento de suspensão provisória do processo', area: 'Processo Penal',
    desc: 'Pedido do arguido (ou do assistente) para que o inquérito seja suspenso mediante injunções e regras de conduta.',
    base: 'Aplica-se a crimes cuja pena de prisão não ultrapasse 5 anos, ou a que corresponda sanção não privativa da liberdade; decisão do MP com concordância do juiz de instrução, oficiosamente ou a requerimento do arguido ou do assistente; pressupostos: concordância do arguido e do assistente, ausência de condenação ou suspensão anterior por crime da mesma natureza, não haver internamento, culpa não elevada e suficiência das injunções para a prevenção (art. 281.º do CPP, n.º 1). Injunções e regras de conduta possíveis: n.º 2.',
    campos: [{ k: 'tribunal', l: 'DIAP / Procuradoria' }, P, { k: 'arg', l: 'Arguido' }, { k: 'crime', l: 'Crime indiciado e moldura penal' },
      { k: 'pressupostos', l: 'Factos que mostram os pressupostos (um por linha)', t: 'area', ph: 'Sem antecedentes criminais\nConfessou e mostrou arrependimento\nJá reparou parcialmente o dano' },
      { k: 'injuncoes', l: 'Injunções propostas (uma por linha)', t: 'area', ph: 'Pagar ao ofendido 800 € em 4 prestações\nEntregar 300 € a uma IPSS' }, LOC],
    gerar: function (p) {
      var n = { v: 0 }, inj = _linhas(p.injuncoes), out = ['Ao(À) Magistrado(a) do Ministério Público titular do inquérito', _v(p.tribunal, 'DIAP'), 'Inquérito n.º ' + _v(p.proc, 'N.º'), '', _v(p.arg, 'ARGUIDO') + ', arguido(a) nos autos à margem identificados, vem, ao abrigo do artigo 281.º do Código de Processo Penal, requerer a', '', 'SUSPENSÃO PROVISÓRIA DO PROCESSO', '', 'nos termos seguintes:', ''];
      A(['Está em causa o crime de ' + _v(p.crime, 'CRIME E MOLDURA') + ', cuja pena máxima de prisão não excede 5 anos, ou que admite sanção diferente da prisão.', 'O(A) arguido(a) dá desde já a sua concordância à suspensão e às injunções propostas.'].concat(_linhas(p.pressupostos)).concat(['Estão reunidos os pressupostos do art. 281.º, n.º 1, do CPP, sendo de prever que o cumprimento das injunções responda suficientemente às exigências de prevenção.']), out, n);
      out.push('Propõe as seguintes injunções e regras de conduta (art. 281.º, n.º 2, do CPP):'); (inj.length ? inj : ['[INJUNÇÕES]']).forEach(function (x) { out.push('— ' + x); });
      out.push('', 'Termos em que requer que, obtida a concordância do assistente, se o houver, e do juiz de instrução, seja determinada a suspensão provisória do processo.');
      return fecho(p, out, 'O(A) Defensor(a),');
    }
  });

  MINUTAS.push({
    id: 'restituicao_apreensao', nome: 'Requerimento de restituição de bens apreendidos', area: 'Processo Penal',
    desc: 'Pedido de devolução de objetos ou valores apreendidos que já não são necessários para a prova.',
    base: 'Logo que deixe de ser necessária para a prova, os objetos apreendidos são restituídos a quem de direito; com o trânsito da sentença, restituem-se os não declarados perdidos a favor do Estado; os interessados são notificados para os levantar em 60 dias (art. 186.º do CPP).',
    campos: [T, P, { k: 'req', l: 'Requerente (e qualidade: arguido, ofendido, terceiro proprietário)' },
      { k: 'bens', l: 'Bens apreendidos (um por linha)', t: 'area' }, { k: 'titulo', l: 'Título do direito sobre os bens (fatura, registo…)' },
      { k: 'fase', l: 'Fundamento', t: 'select', o: ['a apreensão já não é necessária para a prova', 'a sentença transitou e os bens não foram declarados perdidos'] }, LOC],
    gerar: function (p) {
      var b = _linhas(p.bens), out = cab(p).concat([_v(p.req, 'REQUERENTE') + ', nos autos à margem identificados, vem requerer a', '', 'RESTITUIÇÃO DE BENS APREENDIDOS', '', 'nos termos seguintes:', '', '1.º', 'Nos autos foram apreendidos os seguintes bens, pertencentes ao(à) Requerente, como resulta de ' + _v(p.titulo, 'TÍTULO') + ':']);
      (b.length ? b : ['[BENS APREENDIDOS]']).forEach(function (x) { out.push('— ' + x); });
      out.push('', '2.º', /transitou/.test(p.fase || '') ? 'A sentença transitou em julgado e os bens não foram declarados perdidos a favor do Estado (art. 186.º, n.º 2, do CPP).' : 'A manutenção da apreensão tornou-se desnecessária para efeitos de prova, estando os bens já examinados e documentados nos autos (art. 186.º, n.º 1, do CPP).', '', 'Termos em que requer a restituição dos bens ao(à) Requerente, com notificação para o seu levantamento.');
      return fecho(p, out);
    }
  });

  MINUTAS.push({
    id: 'cumulo_juridico', nome: 'Requerimento de cúmulo jurídico', area: 'Processo Penal',
    desc: 'Pedido de realização de cúmulo das penas aplicadas em vários processos por crimes em concurso.',
    base: 'Se vários crimes foram cometidos antes de qualquer das condenações se tornar definitiva, aplica-se uma só pena, ponderando globalmente os factos e a personalidade; limite máximo a soma das penas (até 25 anos de prisão ou 900 dias de multa) e mínimo a pena mais elevada (art. 77.º do CP). Conhecimento superveniente do concurso: mesmas regras, com desconto da pena cumprida (art. 78.º). Competência: tribunal da última condenação (art. 471.º do CPP); audiência com defensor e MP (art. 472.º).',
    campos: [{ k: 'tribunal', l: 'Tribunal da última condenação' }, P, { k: 'arg', l: 'Condenado(a)' },
      { k: 'penas', l: 'Condenações (processo, tribunal, data do facto, data do trânsito, pena; uma por linha)', t: 'area' },
      { k: 'personalidade', l: 'Elementos sobre a personalidade e percurso do condenado', t: 'area' }, LOC],
    gerar: function (p) {
      var pl = _linhas(p.penas), out = cab(p).concat([_v(p.arg, 'CONDENADO(A)') + ', vem, ao abrigo do art. 77.º e do art. 78.º do CP e do art. 471.º e do art. 472.º do CPP, requerer a realização de', '', 'CÚMULO JURÍDICO', '', 'nos termos seguintes:', '', '1.º', 'O(A) requerente foi condenado(a) nos seguintes processos:']);
      (pl.length ? pl : ['[PROCESSO — TRIBUNAL — DATA DOS FACTOS — TRÂNSITO — PENA]']).forEach(function (x) { out.push('— ' + x); });
      out.push('', '2.º', 'Todos os crimes foram cometidos antes de alguma das condenações se ter tornado definitiva, encontrando-se em concurso (art. 77.º e art. 78.º do CP).', '', '3.º', 'A pena única deve ser fixada entre a pena mais elevada e a soma das penas concretamente aplicadas, atendendo ao conjunto dos factos e à personalidade revelada pelo(a) condenado(a): ' + _v(p.personalidade, 'PERCURSO, CONDUTA PRISIONAL, INSERÇÃO SOCIAL') + '.', '', '4.º', 'Este tribunal, por ter proferido a última condenação, é o competente (art. 471.º, n.º 2, do CPP).', '', 'Termos em que requer a designação de audiência para realização do cúmulo jurídico, com aplicação de uma pena única, descontando-se a pena já cumprida.');
      return fecho(p, out, 'O(A) Defensor(a),');
    }
  });

  /* ===================== TRABALHO ===================== */
  MINUTAS.push({
    id: 'contrato_sem_termo', nome: 'Contrato de trabalho sem termo', area: 'Trabalho',
    desc: 'Contrato por tempo indeterminado com funções, local, horário, retribuição e período experimental.',
    base: 'O contrato de trabalho não depende de forma especial, salvo disposição legal (art. 110.º do CT); o empregador deve informar o trabalhador sobre os aspetos relevantes do contrato (art. 106.º). Período experimental no contrato por tempo indeterminado: 90 dias em geral; 180 dias para cargos de complexidade técnica, funções de confiança, primeiro emprego ou desempregados de longa duração; 240 dias para direção ou quadro superior (art. 112.º, n.º 1); pode ser excluído por acordo escrito (art. 111.º, n.º 3).',
    campos: ident('e_', 'Empregador').concat(ident('t_', 'Trabalhador')).concat([
      { k: 'funcoes', l: 'Categoria e funções' }, { k: 'localt', l: 'Local de trabalho' }, { k: 'horario', l: 'Período normal de trabalho e horário' },
      { k: 'retrib', l: 'Retribuição base mensal (€)' }, { k: 'subs', l: 'Subsídio de refeição e outras prestações' }, { k: 'inicio', l: 'Data de início' },
      { k: 'pe', l: 'Período experimental', t: 'select', o: ['90 dias', '180 dias', '240 dias', 'excluído por acordo'] }, { k: 'irct', l: 'Instrumento de regulamentação coletiva aplicável (se houver)' }, LOC]),
    gerar: function (p) {
      var out = ['CONTRATO DE TRABALHO SEM TERMO', '', 'Entre:', '', 'EMPREGADOR: ' + _ident(p, 'e_') + ';', '', 'TRABALHADOR(A): ' + _ident(p, 't_') + ';', '', 'é celebrado o presente contrato de trabalho por tempo indeterminado, que se rege pelas cláusulas seguintes:', '',
        'Cláusula 1.ª — Funções', 'O(A) Trabalhador(a) é admitido(a) com a categoria de ' + _v(p.funcoes, 'CATEGORIA E FUNÇÕES') + ', obrigando-se a exercer as funções correspondentes e as que lhe sejam afins ou funcionalmente ligadas.', '',
        'Cláusula 2.ª — Local de trabalho', 'O trabalho é prestado em ' + _v(p.localt, 'LOCAL') + '.', '',
        'Cláusula 3.ª — Tempo de trabalho', 'O período normal de trabalho é de ' + _v(p.horario, 'HORAS DIÁRIAS E SEMANAIS E HORÁRIO') + ', com descanso semanal nos termos da lei.', '',
        'Cláusula 4.ª — Retribuição', 'O(A) Trabalhador(a) aufere a retribuição base mensal de ' + _euros(p.retrib) + ', paga até ao último dia útil de cada mês, acrescida de ' + _v(p.subs, 'SUBSÍDIO DE REFEIÇÃO E OUTRAS PRESTAÇÕES') + ', e, nos termos legais, dos subsídios de férias e natalício.', '',
        'Cláusula 5.ª — Início e duração', 'O contrato tem início em ' + _v(p.inicio, 'DATA') + ' e é celebrado por tempo indeterminado.', '',
        'Cláusula 6.ª — Período experimental', /exclu/.test(p.pe || '') ? 'As partes acordam, por escrito, excluir o período experimental (art. 111.º, n.º 3, do CT).' : 'O período experimental é de ' + (p.pe || '90 dias') + ' (art. 112.º, n.º 1, do CT), durante o qual qualquer das partes pode denunciar o contrato nos termos legais.', '',
        'Cláusula 7.ª — Férias', 'O(A) Trabalhador(a) tem direito a 22 dias úteis de férias por ano, nos termos legais.', '',
        'Cláusula 8.ª — Regime aplicável', 'Em tudo o que não estiver previsto aplica-se o Código do Trabalho' + ((p.irct || '').trim() ? ' e ' + p.irct.trim() : '') + '.', '',
        'Feito em dois exemplares, ficando cada parte com um.'];
      return assinar(p, out, ['O Empregador,', 'O(A) Trabalhador(a),']);
    }
  });

  MINUTAS.push({
    id: 'articulado_motivacao', nome: 'Articulado de motivação do despedimento (empregador)', area: 'Trabalho',
    desc: 'Peça do empregador na ação de impugnação do despedimento, a apresentar após a audiência de partes.',
    base: 'Frustrada a conciliação na audiência de partes, o empregador é notificado para, em 15 dias, apresentar articulado a motivar o despedimento, juntando o procedimento disciplinar (art. 98.º-I do CPT, n.º 4, al. a)). Só pode invocar os factos e fundamentos da decisão comunicada; pode pedir a exclusão da reintegração (art. 98.º-J). Sem articulado ou sem procedimento, o despedimento é declarado ilícito. Contestação do trabalhador em 15 dias (art. 98.º-L).',
    prazo: { d: 15, tipo: 'proc', ev: 'Data da audiência de partes (notificação)', base: 'art. 98.º-I, n.º 4, al. a), do CPT', nota: 'Processo urgente: os prazos correm em férias judiciais (art. 26.º do CPT).' },
    campos: [T, P, { k: 'emp', l: 'Empregador' }, { k: 'trab', l: 'Trabalhador(a)' }, { k: 'decisao', l: 'Decisão de despedimento (data e modalidade)' },
      { k: 'factos', l: 'Factos constantes da decisão (um por linha)', t: 'area' }, { k: 'justa', l: 'Fundamentação da justa causa (um por linha)', t: 'area' },
      { k: 'excluir', l: 'Pedir a exclusão da reintegração (só em microempresa ou cargo de administração/direção — art. 392.º do CT)', t: 'check' }, { k: 'motexcl', l: 'Factos para a exclusão da reintegração', t: 'area' }, TEST, LOC],
    gerar: function (p) {
      var n = { v: 0 }, out = cab(p).concat([_v(p.emp, 'EMPREGADOR') + ', demandado na ação em que é contestado o despedimento de ' + _v(p.trab, 'TRABALHADOR(A)') + ', vem apresentar', '', 'ARTICULADO DE MOTIVAÇÃO DO DESPEDIMENTO', '', 'nos termos seguintes:', '', 'I — DO PROCEDIMENTO', '']);
      A(['Por ' + _v(p.decisao, 'DECISÃO, DATA E MODALIDADE') + ', o empregador despediu o(a) trabalhador(a), após procedimento disciplinar que se junta integralmente.'], out, n);
      out.push('II — DOS FACTOS', ''); A(_linhas(p.factos), out, n, '[FACTOS CONSTANTES DA DECISÃO DE DESPEDIMENTO — SÓ ESTES PODEM SER INVOCADOS (ART. 98.º-J, N.º 1, DO CPT)]');
      out.push('III — DA JUSTA CAUSA', ''); A(_linhas(p.justa), out, n, '[GRAVIDADE, CULPA E IMPOSSIBILIDADE DE SUBSISTÊNCIA DA RELAÇÃO — ART. 351.º DO CT]');
      if (p.excluir) { out.push('IV — DA EXCLUSÃO DA REINTEGRAÇÃO', ''); A(_linhas(p.motexcl).concat(['Requer-se, para o caso de o despedimento ser declarado ilícito, a exclusão da reintegração (art. 98.º-J, n.º 2, do CPT; art. 392.º do CT).']), out, n, '[FACTOS]'); }
      out.push('Termos em que deve o despedimento ser declarado lícito e o empregador absolvido dos pedidos.');
      prova(out, p); out.push('', 'Junta: procuração forense e procedimento disciplinar completo.');
      return fecho(p, out);
    }
  });
})();

/* LEXDESK — minutas profissionais, lote 7: arrendamento, sociedades, fiscal, família, contratos, registos, administração e cartas (modelos originais) */
(function () {
  if (typeof MINUTAS === 'undefined') return;
  var A = function (l, out, n, vazio) { (l.length ? l : [vazio]).forEach(function (f) { n.v++; out.push(n.v + '.º', f, ''); }); };
  var L = function (l, out, vazio) { if (l.length) l.forEach(function (t, i) { out.push((i + 1) + '. ' + t); }); else out.push('1. ' + (vazio || '[NOME, PROFISSÃO E MORADA]')); };
  var fecho = function (p, out, quem) { out.push('', _v(p.local, 'LOCAL') + ', ' + _hoje() + '.', '', quem || 'O(A) Advogado(a),', '', '_______________________________'); return out.join('\n'); };
  var cab = function (p) { var c = ['Exmo.(a) Senhor(a) Juiz(a) de Direito', _v(p.tribunal, 'TRIBUNAL E JUÍZO')]; if ((p.proc || '').trim()) c.push('Processo n.º ' + p.proc.trim()); c.push(''); return c; };
  var T = { k: 'tribunal', l: 'Tribunal e juízo' }, LOC = { k: 'local', l: 'Local' };
  var ident = function (pre, quem) { return [{ k: pre + 'nome', l: quem + ' — nome ou firma' }, { k: pre + 'estado', l: quem + ' — estado civil (se pessoa singular)' }, { k: pre + 'prof', l: quem + ' — profissão (se pessoa singular)' }, { k: pre + 'cc', l: quem + ' — n.º de identificação civil ou de pessoa coletiva' }, { k: pre + 'nif', l: quem + ' — NIF / NIPC' }, { k: pre + 'morada', l: quem + ' — morada ou sede' }]; };
  var assinar = function (p, out, quem) { out.push('', _v(p.local, 'LOCAL') + ', ' + _hoje() + '.', ''); quem.forEach(function (q) { out.push(q, '', '_______________________________', ''); }); return out.join('\n').replace(/\n+$/, ''); };
  var contrato = function (p, titulo, papeis, intro, cl) {
    var out = [titulo, '', 'Entre:', ''];
    papeis.forEach(function (x, i) { out.push((i === 0 ? 'PRIMEIRO' : i === 1 ? 'SEGUNDO' : 'TERCEIRO') + ' OUTORGANTE (' + x[1] + '): ' + _ident(p, x[0]) + ';', ''); });
    out.push(intro, '');
    cl.filter(Boolean).forEach(function (c, i) { out.push('Cláusula ' + (i + 1) + '.ª — ' + c[0], c[1], ''); });
    out.push('Feito em ' + (papeis.length === 2 ? 'dois' : 'três') + ' exemplares de igual valor, ficando cada outorgante com um.');
    return assinar(p, out, papeis.map(function (x) { return 'O ' + x[1] + ','; }));
  };
  var carta = function (dest, morada, assunto, corpo, p, quem, envio) {
    var out = ['Exmo.(a) Senhor(a)', _v(dest, 'DESTINATÁRIO'), _v(morada, 'MORADA'), '', 'ASSUNTO: ' + assunto, ''].concat(corpo);
    out.push('', 'Com os melhores cumprimentos,', '', envio || 'Por carta registada com aviso de receção.');
    return fecho(p, out, quem);
  };

  /* ===================== ARRENDAMENTO ===================== */
  MINUTAS.push({
    id: 'arrend_nh', nome: 'Contrato de arrendamento não habitacional (comércio, serviços)', area: 'Contratos e sociedades',
    desc: 'Arrendamento para loja, escritório ou armazém, com fim, prazo, renda, obras e transmissão da posição.',
    base: 'Forma escrita (art. 1069.º do CC). Regime dos arrendamentos não habitacionais: art. 1108.º e seguintes; duração, denúncia e oposição à renovação livremente fixadas; na falta de estipulação, prazo certo de 5 anos, sem denúncia pelo arrendatário com menos de um ano de antecedência (art. 1110.º). Trespasse e cessão a profissional liberal sem autorização do senhorio, por escrito e com comunicação, com preferência do senhorio (art. 1112.º). Cessão de exploração: comunicação ao senhorio em um mês (art. 1109.º, n.º 2).',
    campos: ident('s_', 'Senhorio').concat(ident('a_', 'Arrendatário')).concat([
      { k: 'locado', l: 'Locado (morada, fração, artigo matricial, licença de utilização)' }, { k: 'fim', l: 'Fim (atividade a exercer)' },
      { k: 'prazo', l: 'Prazo (anos)' }, { k: 'inicio', l: 'Data de início' }, { k: 'renda', l: 'Renda mensal (€, indicar se acresce IVA)' }, { k: 'caucao', l: 'Caução / rendas adiantadas (€)' },
      { k: 'obras', l: 'Obras autorizadas ao arrendatário (se houver)', t: 'area' }, { k: 'carencia', l: 'Período de carência de renda (meses)' }, LOC]),
    gerar: function (p) {
      return contrato(p, 'CONTRATO DE ARRENDAMENTO URBANO PARA FIM NÃO HABITACIONAL', [['s_', 'Senhorio'], ['a_', 'Arrendatário']], 'É celebrado o presente contrato de arrendamento, que se rege pelas cláusulas seguintes e, no omisso, pelos artigos 1064.º e seguintes do Código Civil:', [
        ['Objeto', 'O Senhorio dá de arrendamento ao Arrendatário o imóvel ' + _v(p.locado, 'IDENTIFICAÇÃO DO LOCADO E LICENÇA DE UTILIZAÇÃO') + '.'],
        ['Fim', 'O locado destina-se exclusivamente a ' + _v(p.fim, 'ATIVIDADE') + ', sendo vedada outra utilização sem acordo escrito.'],
        ['Prazo', 'O contrato é celebrado pelo prazo de ' + _v(p.prazo, 'N.º') + ' anos, com início em ' + _v(p.inicio, 'DATA') + ', renovando-se por períodos iguais se nenhuma das partes se opuser com a antecedência de 180 dias (senhorio) ou 120 dias (arrendatário) em relação ao termo.'],
        ['Renda', 'A renda mensal é de ' + _v(p.renda, 'VALOR') + ', paga até ao dia 8 do mês anterior a que respeitar, por transferência bancária, sendo atualizada anualmente segundo o coeficiente legal.' + ((p.carencia || '').trim() ? ' O Arrendatário beneficia de ' + p.carencia.trim() + ' meses de carência de renda para instalação.' : '')],
        ['Caução', 'O Arrendatário entrega ' + _euros(p.caucao) + ' a título de caução, a restituir no fim do contrato, deduzido o que for devido.'],
        ['Obras', (p.obras || '').trim() ? 'O Arrendatário fica autorizado a realizar as seguintes obras, a expensas suas e sem direito a indemnização: ' + p.obras.trim() + '. Quaisquer outras dependem de autorização escrita.' : 'O Arrendatário não pode realizar obras sem autorização escrita do Senhorio, salvo reparações urgentes.'],
        ['Licenças e encargos', 'Cabe ao Arrendatário obter as licenças necessárias à atividade e suportar os consumos; o IMI e as obras de conservação estrutural cabem ao Senhorio.'],
        ['Transmissão', 'O trespasse e a cessão de exploração do estabelecimento seguem a lei, devendo ser comunicados ao Senhorio, que tem direito de preferência se o trespasse for feito por venda ou dação em cumprimento (art. 1109.º e art. 1112.º do CC).'],
        ['Comunicações', 'As comunicações entre as partes fazem-se por carta registada com aviso de receção para as moradas indicadas.']]);
    }
  });

  MINUTAS.push({
    id: 'resp_atualizacao', nome: 'Resposta do arrendatário à atualização da renda', area: 'Cartas e comunicações',
    desc: 'Carta do inquilino a contestar uma atualização de renda irregular (prazo, coeficiente ou falta de comunicação).',
    base: 'Na falta de estipulação escrita: atualização anual pelos coeficientes em vigor; a primeira um ano após o início e as seguintes um ano após a anterior; comunicação escrita com 30 dias de antecedência, indicando o coeficiente e a nova renda; aumentos não feitos podem ser aplicados em anos posteriores, até 3 anos (art. 1077.º do CC).',
    campos: [{ k: 'senh', l: 'Senhorio — nome' }, { k: 's_morada', l: 'Senhorio — morada' }, { k: 'arr', l: 'Arrendatário — nome' }, { k: 'locado', l: 'Locado (morada)' },
      { k: 'comunic', l: 'Data e conteúdo da comunicação recebida' },
      { k: 'vicio', l: 'Problema da atualização', t: 'select', o: ['antecedência inferior a 30 dias', 'menos de um ano desde o início ou a última atualização', 'coeficiente superior ao legal', 'falta de indicação do coeficiente e da nova renda'] },
      { k: 'correto', l: 'Renda que considera correta (€)' }, LOC],
    gerar: function (p) {
      return carta(p.senh, p.s_morada, 'Atualização da renda — ' + _v(p.locado, 'LOCADO'), [
        'Na qualidade de arrendatário(a) do imóvel acima referido, acuso a receção da comunicação de ' + _v(p.comunic, 'DATA E CONTEÚDO') + '.', '',
        'Não posso aceitar a atualização nos termos propostos, porque se verifica o seguinte: ' + (p.vicio || 'antecedência inferior a 30 dias') + '. Na falta de cláusula escrita diferente, a renda só pode ser atualizada uma vez por ano, segundo o coeficiente legal, mediante comunicação escrita com pelo menos 30 dias de antecedência que indique o coeficiente e a nova renda (art. 1077.º do CC).', '',
        (p.correto || '').trim() ? 'Continuarei a pagar a renda de ' + _euros(p.correto) + ', que considero devida, até que me seja feita comunicação conforme à lei.' : 'Continuarei a pagar a renda atual até que me seja feita comunicação conforme à lei.', '',
        'Estou disponível para esclarecer qualquer dúvida.'], p, 'O(A) Arrendatário(a), ' + _v(p.arr, 'NOME') + ',');
    }
  });

  MINUTAS.push({
    id: 'denuncia_arrendatario', nome: 'Denúncia do arrendamento pelo arrendatário (saída antecipada)', area: 'Cartas e comunicações',
    desc: 'Carta do inquilino para sair antes do fim do prazo, depois de decorrido um terço da duração do contrato.',
    base: 'Passado um terço do prazo inicial ou da renovação, o arrendatário pode denunciar o contrato a todo o tempo, com antecedência mínima de 120 dias (contratos de um ano ou mais) ou 60 dias (contratos de menos de um ano) em relação ao termo pretendido (art. 1098.º do CC, n.º 3). Para impedir a renovação no termo, valem as antecedências do n.º 1 do mesmo artigo.',
    campos: [{ k: 'senh', l: 'Senhorio — nome' }, { k: 's_morada', l: 'Senhorio — morada' }, { k: 'arr', l: 'Arrendatário — nome' }, { k: 'locado', l: 'Locado (morada)' },
      { k: 'inicio', l: 'Início do contrato e prazo' }, { k: 'duracao', l: 'Duração do contrato', t: 'select', o: ['um ano ou mais', 'menos de um ano'] }, { k: 'saida', l: 'Data pretendida para a cessação' }, LOC],
    gerar: function (p) {
      var a = /menos/.test(p.duracao || '') ? '60' : '120';
      return carta(p.senh, p.s_morada, 'Denúncia do contrato de arrendamento', [
        'Na qualidade de arrendatário(a) do imóvel sito em ' + _v(p.locado, 'MORADA') + ', cujo contrato teve início em ' + _v(p.inicio, 'DATA E PRAZO') + ', comunico a denúncia do contrato, com efeitos a ' + _v(p.saida, 'DATA DE CESSAÇÃO') + '.', '',
        'Já decorreu um terço do prazo do contrato e é respeitada a antecedência mínima de ' + a + ' dias em relação à data indicada (art. 1098.º do CC (n.º 3)).', '',
        'Entregarei o locado livre de pessoas e bens, no estado em que o recebi, salvo o desgaste do uso normal, e as respetivas chaves, solicitando a marcação de vistoria e a restituição da caução, deduzido o que for legitimamente devido.'], p, 'O(A) Arrendatário(a), ' + _v(p.arr, 'NOME') + ',');
    }
  });

  /* ===================== SOCIEDADES ===================== */
  MINUTAS.push({
    id: 'convocatoria_ag', nome: 'Convocatória de assembleia geral (sociedade por quotas)', area: 'Contratos e sociedades',
    desc: 'Aviso convocatório com ordem do dia, por carta registada, com a antecedência legal.',
    base: 'Nas sociedades por quotas, a convocação cabe a qualquer gerente, por carta registada expedida com pelo menos 15 dias de antecedência, salvo exigência maior (art. 248.º do CSC, n.º 3); qualquer sócio pode pedir a convocação e a inclusão de assuntos (n.º 2). Documentos de prestação de contas patentes na sede desde a convocação (art. 263.º, n.º 1). Convocatória sem dia, hora ou local, ou assinada por quem não tem competência, equivale a falta de convocação (art. 56.º, n.º 2).',
    campos: [{ k: 'firma', l: 'Firma, sede e NIPC' }, { k: 'gerente', l: 'Gerente que convoca' }, { k: 'data', l: 'Data e hora da reunião' }, { k: 'lugar', l: 'Local da reunião' },
      { k: 'ordem', l: 'Ordem do dia (um ponto por linha)', t: 'area', ph: 'Apreciação e aprovação do relatório de gestão e das contas de 2026\nProposta de aplicação de resultados' },
      { k: 'contas', l: 'A ordem do dia inclui contas do exercício', t: 'check' }, LOC],
    gerar: function (p) {
      var o = _linhas(p.ordem), out = ['CONVOCATÓRIA', '', _v(p.firma, 'FIRMA, SEDE E NIPC'), '', 'Nos termos do artigo 248.º, n.º 3, do Código das Sociedades Comerciais, convoco os senhores sócios para a assembleia geral, a realizar no dia ' + _v(p.data, 'DATA E HORA') + ', em ' + _v(p.lugar, 'LOCAL') + ', com a seguinte', '', 'ORDEM DO DIA', ''];
      (o.length ? o : ['[PONTOS A DELIBERAR]']).forEach(function (x, i) { out.push('Ponto ' + (i + 1) + ' — ' + x); });
      if (p.contas) out.push('', 'O relatório de gestão e os documentos de prestação de contas encontram-se disponíveis para consulta dos sócios na sede social, durante as horas de expediente, a partir da data de expedição desta convocatória (art. 263.º do CSC (n.º 1)).');
      out.push('', 'A convocatória é enviada por carta registada a todos os sócios, com a antecedência mínima de 15 dias.');
      return fecho(p, out, 'O(A) Gerente, ' + _v(p.gerente, 'NOME') + ',');
    }
  });

  MINUTAS.push({
    id: 'ata_contas', nome: 'Ata de aprovação de contas e aplicação de resultados', area: 'Contratos e sociedades',
    desc: 'Ata da assembleia geral anual de sociedade por quotas: relatório de gestão, contas e destino dos resultados.',
    base: 'Os gerentes elaboram e submetem aos sócios o relatório de gestão e as contas do exercício (art. 65.º do CSC). Documentos patentes desde a convocação; dispensa de deliberação se todos os sócios forem gerentes e assinarem sem reservas (art. 263.º). Assembleia universal ou deliberação unânime por escrito: art. 54.º.',
    campos: [{ k: 'firma', l: 'Firma, sede, NIPC e capital' }, { k: 'data', l: 'Data, hora e local' }, { k: 'presentes', l: 'Sócios presentes e quotas (um por linha)', t: 'area' }, { k: 'presidente', l: 'Presidente da mesa' },
      { k: 'exercicio', l: 'Exercício' }, { k: 'resultado', l: 'Resultado líquido (€, indicar se negativo)' },
      { k: 'aplicacao', l: 'Aplicação de resultados', ph: 'reserva legal 5 %; resultados transitados o restante' },
      { k: 'universal', l: 'Assembleia universal (todos presentes, sem convocatória)', t: 'check' }, { k: 'voto', l: 'Votação', t: 'select', o: ['por unanimidade', 'por maioria'] }, LOC],
    gerar: function (p) {
      var pr = _linhas(p.presentes), out = ['ATA N.º ____', '', 'Aos ' + _v(p.data, 'DATA, HORA E LOCAL') + ', reuniu a assembleia geral da sociedade ' + _v(p.firma, 'FIRMA, SEDE, NIPC E CAPITAL') + ', estando presentes os seguintes sócios:'];
      (pr.length ? pr : ['[SÓCIO — QUOTA]']).forEach(function (x) { out.push('— ' + x); });
      out.push('', p.universal ? 'Estando presentes todos os sócios e manifestando todos a vontade de que a assembleia se constituísse e deliberasse sobre a ordem do dia, a reunião realizou-se sem formalidades prévias (art. 54.º, n.º 1, do CSC).' : 'A assembleia foi regularmente convocada por carta registada, com a antecedência legal.', '', 'Presidiu ' + _v(p.presidente, 'PRESIDENTE') + '.', '',
        'PONTO 1 — Relatório de gestão e contas do exercício de ' + _v(p.exercicio, 'ANO') + '. Apreciados os documentos, que estiveram patentes aos sócios nos termos legais, foram aprovados ' + (p.voto || 'por unanimidade') + '.', '',
        'PONTO 2 — Aplicação de resultados. Tendo o exercício apresentado um resultado líquido de ' + _v(p.resultado, 'VALOR') + ', foi deliberado ' + (p.voto || 'por unanimidade') + ' aplicá-lo do seguinte modo: ' + _v(p.aplicacao, 'APLICAÇÃO') + '.', '',
        'Nada mais havendo a tratar, foi encerrada a sessão, lavrando-se a presente ata, que vai ser assinada pelos presentes.');
      return assinar(p, out, (pr.length ? pr : ['Sócio']).map(function (x) { return 'O(A) Sócio(a) ' + x.split('—')[0].trim() + ','; }));
    }
  });

  MINUTAS.push({
    id: 'deliberacao_escrita', nome: 'Deliberação unânime por escrito', area: 'Contratos e sociedades',
    desc: 'Deliberação dos sócios tomada por escrito, sem reunião, assinada por todos.',
    base: 'Em qualquer tipo de sociedade, os sócios podem tomar deliberações unânimes por escrito (art. 54.º do CSC, n.º 1). Exige a assinatura de todos os sócios; a falta de algum torna a deliberação inválida (art. 56.º, n.º 1, al. b)).',
    campos: [{ k: 'firma', l: 'Firma, sede e NIPC' }, { k: 'socios', l: 'Todos os sócios e quotas (um por linha)', t: 'area' },
      { k: 'delib', l: 'Deliberações (uma por linha)', t: 'area', ph: 'Nomear gerente Ana Costa, sem remuneração\nAlterar a sede para Rua…' }, LOC],
    gerar: function (p) {
      var s = _linhas(p.socios), d = _linhas(p.delib), out = ['DELIBERAÇÃO UNÂNIME POR ESCRITO', '', _v(p.firma, 'FIRMA, SEDE E NIPC'), '', 'Os abaixo assinados, que são todos os sócios da sociedade, titulares da totalidade do capital social:'];
      (s.length ? s : ['[SÓCIO — QUOTA]']).forEach(function (x) { out.push('— ' + x); });
      out.push('', 'deliberam, por unanimidade e por escrito, ao abrigo do art. 54.º do CSC (n.º 1), o seguinte:', '');
      (d.length ? d : ['[DELIBERAÇÃO]']).forEach(function (x, i) { out.push((i + 1) + '. ' + x); });
      out.push('', 'A presente deliberação só é válida com a assinatura de todos os sócios e será transcrita no livro de atas.');
      return assinar(p, out, (s.length ? s : ['Sócio']).map(function (x) { return 'O(A) Sócio(a) ' + x.split('—')[0].trim() + ','; }));
    }
  });

  MINUTAS.push({
    id: 'renuncia_gerente', nome: 'Carta de renúncia de gerente', area: 'Contratos e sociedades',
    desc: 'Comunicação escrita à sociedade da renúncia ao cargo de gerente, com efeitos oito dias após a receção.',
    base: 'A renúncia de gerente faz-se por escrito dirigido à sociedade e produz efeitos no oitavo dia após a receção; sem justa causa, o renunciante indemniza os prejuízos, salvo se tiver avisado com antecedência conveniente (art. 258.º do CSC). A cessação de funções está sujeita a registo comercial (art. 3.º do CRCom).',
    campos: [{ k: 'firma', l: 'Sociedade — firma e sede' }, { k: 'gerente', l: 'Gerente — nome' }, { k: 'nomeacao', l: 'Data da nomeação (se conhecida)' },
      { k: 'motivo', l: 'Motivo (opcional; indicar se houver justa causa)', t: 'area' }, { k: 'registo', l: 'Pedir à sociedade que promova o registo da cessação', t: 'check' }, LOC],
    gerar: function (p) {
      var corpo = [_v(p.gerente, 'NOME') + ', gerente da sociedade' + ((p.nomeacao || '').trim() ? ', nomeado(a) em ' + p.nomeacao.trim() : '') + ', vem comunicar a sua renúncia ao cargo, que produzirá efeitos oito dias após a receção desta carta (art. 258.º do CSC (n.º 1)).', ''];
      if ((p.motivo || '').trim()) corpo.push('A renúncia funda-se no seguinte: ' + p.motivo.trim(), '');
      corpo.push('Até à data em que a renúncia se torna efetiva, assegurarei a prática dos atos de gestão corrente e a entrega de toda a documentação em meu poder.');
      if (p.registo) corpo.push('', 'Solicito que a sociedade promova o registo da cessação de funções no prazo legal, reservando-me o direito de o requerer eu próprio(a) se não o fizer.');
      return carta(p.firma, '(sede social)', 'Renúncia ao cargo de gerente', corpo, p, 'O(A) Gerente renunciante,');
    }
  });

  /* ===================== FISCAL ===================== */
  MINUTAS.push({
    id: 'revisao_oficiosa', nome: 'Pedido de revisão oficiosa do ato tributário', area: 'Fiscal',
    desc: 'Pedido de revisão de liquidação por erro imputável aos serviços, dentro de quatro anos.',
    base: 'Revisão pela entidade que praticou o ato: por iniciativa do contribuinte no prazo da reclamação administrativa, com fundamento em qualquer ilegalidade; ou por iniciativa da própria AT, quando o erro seja dos serviços, durante 4 anos contados da liquidação ou, enquanto o imposto não for pago, sem limite de tempo (art. 78.º da LGT, n.º 1). Juros indemnizatórios: art. 43.º da LGT.',
    campos: [{ k: 'orgao', l: 'Dirigente do serviço que praticou o ato', ph: 'Diretor de Finanças de…' }, { k: 'req', l: 'Requerente — identificação e NIF' },
      { k: 'ato', l: 'Ato a rever (imposto, período, n.º e data da liquidação, valor)' }, { k: 'erro', l: 'Erro imputável aos serviços (um facto por linha)', t: 'area' },
      { k: 'pago', l: 'O imposto já foi pago (pedir reembolso e juros)', t: 'check' }, { k: 'docs', l: 'Documentos (um por linha)', t: 'area' }, LOC],
    gerar: function (p) {
      var e = _linhas(p.erro), out = ['Exmo.(a) Senhor(a)', _v(p.orgao, 'DIRIGENTE DO SERVIÇO'), '', 'ASSUNTO: Pedido de revisão do ato tributário (art. 78.º da LGT)', '', _v(p.req, 'REQUERENTE') + ', vem requerer a revisão do seguinte ato: ' + _v(p.ato, 'ATO TRIBUTÁRIO') + ', com os fundamentos seguintes:', ''];
      (e.length ? e : ['[DESCRIÇÃO DO ERRO E PROVA]']).forEach(function (x, i) { out.push((i + 1) + '.º', x, ''); });
      out.push((e.length + 1) + '.º', 'O erro é imputável aos serviços e o pedido é apresentado dentro de quatro anos após a liquidação (art. 78.º da LGT (n.º 1)).', '',
        'Termos em que requer a revisão e anulação do ato na parte afetada pelo erro' + (p.pago ? ', com o reembolso do imposto pago em excesso e o pagamento de juros indemnizatórios (art. 43.º da LGT)' : '') + '.', '');
      var d = _linhas(p.docs); out.push('Junta: ' + (d.length ? d.join('; ') : 'nota de liquidação e documentos de prova') + '.');
      return fecho(p, out, 'O(A) Requerente / O(A) Advogado(a),');
    }
  });

  MINUTAS.push({
    id: 'recurso_hier_fiscal', nome: 'Recurso hierárquico tributário', area: 'Fiscal',
    desc: 'Recurso para o superior hierárquico da decisão da AT (por exemplo, de indeferimento de reclamação graciosa).',
    base: 'As decisões da AT admitem recurso hierárquico, dirigido ao mais elevado superior do autor do ato e apresentado perante este no prazo de 30 dias após a notificação; subida em 15 dias, podendo o autor revogar o ato; decisão em 60 dias (art. 66.º do CPPT). É, em regra, facultativo e com efeito devolutivo (art. 67.º).',
    prazo: { d: 30, tipo: 'subst', juizo: true, ev: 'Data da notificação da decisão', base: 'art. 66.º, n.º 2, do CPPT', nota: 'Contagem contínua; o termo passa ao dia útil seguinte se os serviços estiverem encerrados (art. 20.º do CPPT).' },
    campos: [{ k: 'dest', l: 'Superior hierárquico', ph: 'Ministro das Finanças / Diretor-Geral da AT' }, { k: 'autor', l: 'Autor do ato recorrido' }, { k: 'rec', l: 'Recorrente — identificação e NIF' },
      { k: 'decisao', l: 'Decisão recorrida e data da notificação' }, { k: 'fund', l: 'Fundamentos (um por linha)', t: 'area' }, LOC],
    gerar: function (p) {
      var f = _linhas(p.fund), out = ['Exmo.(a) Senhor(a)', _v(p.dest, 'SUPERIOR HIERÁRQUICO'), '(por intermédio de ' + _v(p.autor, 'AUTOR DO ATO') + ')', '', _v(p.rec, 'RECORRENTE') + ', notificado(a) de ' + _v(p.decisao, 'DECISÃO E DATA') + ', vem, nos termos do artigo 66.º do CPPT, interpor', '', 'RECURSO HIERÁRQUICO', '', 'com os fundamentos seguintes:', ''];
      (f.length ? f : ['[FUNDAMENTOS DE FACTO E DE DIREITO]']).forEach(function (x, i) { out.push((i + 1) + '.º', x, ''); });
      out.push('Termos em que requer a revogação da decisão recorrida. Requer ainda que o autor do ato, no prazo de que dispõe para fazer subir o recurso, pondere a sua revogação (art. 66.º do CPPT (n.os 3 e 4)).', '', 'Nota: o recurso é, em regra, facultativo e com efeito devolutivo (art. 67.º do CPPT); a via judicial pode ser preferível.');
      return fecho(p, out, 'O(A) Recorrente / O(A) Advogado(a),');
    }
  });

  MINUTAS.push({
    id: 'prestacoes_ef', nome: 'Pedido de pagamento em prestações na execução fiscal', area: 'Fiscal',
    desc: 'Requerimento ao órgão da execução fiscal para pagar a dívida exequenda em prestações mensais.',
    base: 'As dívidas em execução fiscal podem ser pagas em prestações mensais e iguais, a requerer ao órgão da execução fiscal até à marcação da venda; não se aplica, em regra, a retenções na fonte ou impostos repercutidos não entregues (art. 196.º do CPPT). O número de prestações, os limites e a garantia dependem do valor e da situação do executado (art. 196.º e art. 199.º do CPPT) — confirme os limites em vigor.',
    campos: [{ k: 'orgao', l: 'Órgão da execução fiscal' }, { k: 'proc', l: 'N.º do processo de execução fiscal' }, { k: 'exe', l: 'Executado — identificação e NIF' },
      { k: 'divida', l: 'Dívida (natureza e valor)' }, { k: 'n', l: 'Número de prestações pretendido' },
      { k: 'situacao', l: 'Situação económica (rendimentos, encargos; um por linha)', t: 'area' }, { k: 'garantia', l: 'Garantia oferecida ou pedido de dispensa' }, LOC],
    gerar: function (p) {
      var s = _linhas(p.situacao), out = ['Exmo.(a) Senhor(a) Chefe do', _v(p.orgao, 'ÓRGÃO DA EXECUÇÃO FISCAL'), 'Processo de execução fiscal n.º ' + _v(p.proc, 'N.º'), '', _v(p.exe, 'EXECUTADO') + ', vem, nos termos do artigo 196.º do CPPT, requerer o', '', 'PAGAMENTO EM PRESTAÇÕES', '', 'da dívida exequenda (' + _v(p.divida, 'NATUREZA E VALOR') + '), em ' + _v(p.n, 'N.º') + ' prestações mensais e iguais, pelos seguintes motivos:', ''];
      (s.length ? s : ['[SITUAÇÃO ECONÓMICA QUE IMPEDE O PAGAMENTO IMEDIATO]']).forEach(function (x, i) { out.push((i + 1) + '. ' + x); });
      out.push('', 'Quanto à garantia: ' + _v(p.garantia, 'GARANTIA OFERECIDA OU PEDIDO DE DISPENSA (art. 52.º, n.º 4, da LGT)') + '.', '', 'O pedido é apresentado antes da marcação da venda. Requer a suspensão das diligências executivas enquanto as prestações forem pagas.');
      return fecho(p, out, 'O(A) Executado(a) / O(A) Advogado(a),');
    }
  });

  /* ===================== FAMÍLIA ===================== */
  MINUTAS.push({
    id: 'maior_acompanhado', nome: 'Requerimento de acompanhamento de maior', area: 'Família e sucessões',
    desc: 'Pedido de medidas de acompanhamento para adulto que não consegue exercer os seus direitos sozinho.',
    base: 'Pode ser acompanhado o adulto que, por motivo de saúde, deficiência ou do seu comportamento, não consiga exercer por si, de forma plena e consciente, os seus direitos ou cumprir os seus deveres (art. 138.º do CC); decisão judicial após audição pessoal (art. 139.º); a medida só tem lugar se os deveres de cooperação não bastarem (art. 140.º); requerida pelo próprio ou, com autorização deste (que o tribunal pode suprir), pelo cônjuge, unido de facto, parente sucessível ou MP (art. 141.º); limita-se ao necessário (art. 145.º). Processo urgente (art. 891.º do CPC); conteúdo do requerimento (art. 892.º).',
    campos: [T, { k: 'req', l: 'Requerente — identificação e relação com o beneficiário' }, { k: 'benef', l: 'Beneficiário — identificação completa' },
      { k: 'autoriz', l: 'Autorização do beneficiário', t: 'select', o: ['o beneficiário é o próprio requerente', 'o beneficiário autorizou', 'pede-se o suprimento da autorização'] },
      { k: 'situacao', l: 'Situação clínica e limitações (um facto por linha)', t: 'area' },
      { k: 'medidas', l: 'Medidas pedidas', t: 'area', ph: 'Administração total dos bens\nAutorização prévia para atos de disposição de imóveis' },
      { k: 'acomp', l: 'Acompanhante proposto' }, { k: 'provisorias', l: 'Pedir medidas provisórias urgentes', t: 'check' }, LOC],
    gerar: function (p) {
      var n = { v: 0 }, a = p.autoriz || 'o beneficiário autorizou', m = _linhas(p.medidas);
      var out = cab(p).concat([_v(p.req, 'REQUERENTE') + ', vem, nos termos dos artigos 138.º e seguintes do Código Civil e 891.º e seguintes do Código de Processo Civil, requerer o', '', 'ACOMPANHAMENTO DE MAIOR', '', 'de ' + _v(p.benef, 'BENEFICIÁRIO') + ', nos termos seguintes:', '']);
      A([/próprio/.test(a) ? 'O requerente é o próprio beneficiário (art. 141.º do CC (n.º 1)).' : /suprimento/.test(a) ? 'O beneficiário não está em condições de dar autorização livre e consciente, requerendo-se o seu suprimento (art. 141.º do CC (n.os 2 e 3)).' : 'O beneficiário autorizou a apresentação deste pedido, como resulta do documento junto (art. 141.º do CC (n.º 1)).'].concat(_linhas(p.situacao)).concat(['O beneficiário não consegue exercer sozinho, com plena consciência, os seus direitos, e os deveres gerais de cooperação e assistência não bastam (art. 138.º e art. 140.º do CC).']), out, n, '[SITUAÇÃO CLÍNICA]');
      out.push('Termos em que requer que, após audição pessoal do beneficiário (art. 139.º do CC), sejam decretadas as seguintes medidas, limitadas ao necessário (art. 145.º do CC):'); (m.length ? m : ['[MEDIDAS]']).forEach(function (x) { out.push('— ' + x); });
      out.push('', 'Indica como acompanhante ' + _v(p.acomp, 'ACOMPANHANTE') + '.');
      if (p.provisorias) out.push('', 'Requer, desde já, a adoção de medidas provisórias e urgentes para proteger a pessoa e os bens do beneficiário (art. 139.º do CC (n.º 2); art. 891.º do CPC (n.º 2)).');
      out.push('', 'Junta: relatórios médicos e documentos de identificação (art. 892.º do CPC (n.º 1, al. e))).');
      return fecho(p, out);
    }
  });

  MINUTAS.push({
    id: 'partilha_extra', nome: 'Acordo de partilha extrajudicial (guião)', area: 'Família e sucessões',
    desc: 'Guião da partilha por acordo de todos os herdeiros, a formalizar no notário ou na conservatória.',
    base: 'Havendo acordo de todos os interessados, a partilha faz-se nas conservatórias ou por via notarial; sem acordo, ou em certos casos (incapazes, ausentes), por inventário (art. 2102.º do CC). As tornas compensam quem recebe menos do que o seu quinhão. A partilha de imóveis exige escritura ou procedimento equivalente.',
    campos: [{ k: 'falecido', l: 'Autor da sucessão — nome e data do óbito' }, { k: 'herdeiros', l: 'Herdeiros e quotas (um por linha)', t: 'area' },
      { k: 'bens', l: 'Bens da herança e valores (um por linha)', t: 'area' }, { k: 'adjud', l: 'Adjudicações (quem fica com o quê; uma por linha)', t: 'area' },
      { k: 'tornas', l: 'Tornas (quem paga a quem e quanto)', t: 'area' }, LOC],
    gerar: function (p) {
      var out = ['ACORDO DE PARTILHA — GUIÃO PARA ESCRITURA OU PROCEDIMENTO NA CONSERVATÓRIA', '', 'Herança aberta por óbito de ' + _v(p.falecido, 'NOME E DATA DO ÓBITO') + '.', '', 'HERDEIROS E QUOTAS:'];
      var f = function (k, ph) { var l = _linhas(p[k]); (l.length ? l : [ph]).forEach(function (x) { out.push('— ' + x); }); };
      f('herdeiros', '[HERDEIRO — QUOTA]'); out.push('', 'RELAÇÃO DE BENS:'); f('bens', '[BEM — VALOR]');
      out.push('', 'ADJUDICAÇÕES:'); f('adjud', '[HERDEIRO — BENS ADJUDICADOS]'); out.push('', 'TORNAS:'); f('tornas', '[QUEM PAGA — A QUEM — VALOR — PRAZO]');
      out.push('', 'Os herdeiros declaram estar de acordo com a partilha nos termos indicados, que corresponde aos respetivos quinhões, e dão-se por pagos e satisfeitos, sem prejuízo das tornas devidas (art. 2102.º do CC (n.º 1)).', '', 'Documentos habituais: habilitação de herdeiros, certidões de óbito, cadernetas prediais, certidões do registo predial, comprovativo da participação do imposto do selo.');
      return assinar(p, out, ['Os Herdeiros,']);
    }
  });

  /* ===================== CONTRATOS ===================== */
  MINUTAS.push({
    id: 'fianca', nome: 'Contrato de fiança', area: 'Contratos e sociedades',
    desc: 'Garantia pessoal prestada por terceiro, com ou sem renúncia ao benefício da excussão.',
    base: 'O fiador fica pessoalmente obrigado, e a fiança é acessória da obrigação principal (art. 627.º do CC); a vontade de afiançar é declarada expressamente, na forma exigida para a obrigação principal (art. 628.º); não pode exceder a dívida principal (art. 631.º). Benefício da excussão (art. 638.º), afastado se o fiador renunciar ou se obrigar como principal pagador (art. 640.º).',
    campos: ident('f_', 'Fiador').concat(ident('c_', 'Credor')).concat([
      { k: 'devedor', l: 'Devedor principal' }, { k: 'obrigacao', l: 'Obrigação afiançada (contrato, valor, prazo)' }, { k: 'limite', l: 'Limite máximo da fiança (€)' },
      { k: 'principal', l: 'O fiador assume-se como principal pagador (renuncia à excussão)', t: 'check' }, LOC]),
    gerar: function (p) {
      return contrato(p, 'CONTRATO DE FIANÇA', [['f_', 'Fiador'], ['c_', 'Credor']], 'É celebrado o presente contrato de fiança, que se rege pelas cláusulas seguintes:', [
        ['Objeto', 'O Fiador declara expressamente afiançar o cumprimento da seguinte obrigação de ' + _v(p.devedor, 'DEVEDOR PRINCIPAL') + ' perante o Credor: ' + _v(p.obrigacao, 'OBRIGAÇÃO AFIANÇADA') + ' (art. 627.º e art. 628.º do CC).'],
        ['Limite', 'A fiança garante até ao montante máximo de ' + _euros(p.limite) + ', incluindo juros e despesas, e não excede a dívida principal (art. 631.º do CC).'],
        ['Excussão', p.principal ? 'O Fiador renuncia ao benefício da excussão e assume a posição de principal pagador, podendo ser demandado antes do devedor (art. 640.º, al. a), do CC).' : 'O Fiador mantém o benefício da excussão, podendo recusar o cumprimento enquanto não forem executados os bens do devedor (art. 638.º do CC).'],
        ['Informação', 'O Credor informa o Fiador, por escrito, de qualquer incumprimento do devedor no prazo de 30 dias.'],
        ['Duração', 'A fiança mantém-se enquanto subsistir a obrigação garantida e extingue-se com a sua extinção.']]);
    }
  });

  MINUTAS.push({
    id: 'trespasse', nome: 'Contrato de trespasse de estabelecimento comercial', area: 'Contratos e sociedades',
    desc: 'Transmissão definitiva do estabelecimento comercial, com a posição de arrendatário, sem necessidade de autorização do senhorio.',
    base: 'O trespasse transmite a posição de arrendatário sem autorização do senhorio; não há trespasse sem transferência conjunta dos elementos do estabelecimento ou se for mudado o ramo de comércio; forma escrita e comunicação ao senhorio, que tem preferência na venda, salvo convenção em contrário (art. 1112.º do CC, n.os 1 a 4).',
    campos: ident('t_', 'Trespassante').concat(ident('a_', 'Trespassário')).concat([
      { k: 'estab', l: 'Estabelecimento (designação, ramo, morada)' }, { k: 'elementos', l: 'Elementos transmitidos (um por linha)', t: 'area', ph: 'Equipamento de cozinha\nMobiliário\nMercadorias em stock\nLicenças' },
      { k: 'preco', l: 'Preço (€)' }, { k: 'senhorio', l: 'Senhorio do locado' }, { k: 'preferencia', l: 'O senhorio já renunciou à preferência', t: 'check' }, LOC]),
    gerar: function (p) {
      var e = _linhas(p.elementos);
      return contrato(p, 'CONTRATO DE TRESPASSE', [['t_', 'Trespassante'], ['a_', 'Trespassário']], 'É celebrado o presente contrato de trespasse, que se rege pelas cláusulas seguintes:', [
        ['Objeto', 'O Trespassante transmite ao Trespassário, que adquire, o estabelecimento ' + _v(p.estab, 'DESIGNAÇÃO, RAMO E MORADA') + ', como unidade económica, incluindo a posição de arrendatário do local onde se encontra instalado.'],
        ['Elementos', 'O trespasse abrange, em conjunto, os seguintes elementos: ' + (e.length ? e.join('; ') : '[INSTALAÇÕES, UTENSÍLIOS, MERCADORIAS E OUTROS ELEMENTOS]') + '. O Trespassário mantém o mesmo ramo de atividade (art. 1112.º do CC (n.º 2)).'],
        ['Preço', 'O preço é de ' + _euros(p.preco) + ', pago na data da assinatura.'],
        ['Senhorio', 'O trespasse é comunicado ao senhorio, ' + _v(p.senhorio, 'SENHORIO') + ', ' + (p.preferencia ? 'que renunciou ao direito de preferência, conforme declaração anexa.' : 'para exercício, querendo, do direito de preferência, ficando a eficácia do contrato dependente do seu não exercício (art. 1112.º do CC (n.os 3 e 4)).')],
        ['Dívidas e trabalhadores', 'As dívidas do estabelecimento até à data da transmissão são da responsabilidade do Trespassante. Os contratos de trabalho transmitem-se nos termos do Código do Trabalho.'],
        ['Não concorrência', 'O Trespassante obriga-se a não exercer atividade concorrente num raio de [DISTÂNCIA] durante [PRAZO], na medida permitida por lei.']]);
    }
  });

  MINUTAS.push({
    id: 'cessao_exploracao', nome: 'Contrato de cessão de exploração (locação de estabelecimento)', area: 'Contratos e sociedades',
    desc: 'Cedência temporária e onerosa da exploração de um estabelecimento comercial ou industrial.',
    base: 'Ceder por tempo determinado e mediante pagamento o gozo do prédio juntamente com a exploração do estabelecimento segue, com adaptações, o regime do arrendamento não habitacional; se o local for arrendado, o senhorio não tem de autorizar, mas tem de ser avisado no prazo de um mês (art. 1109.º do CC).',
    campos: ident('c_', 'Cedente').concat(ident('e_', 'Cessionário')).concat([
      { k: 'estab', l: 'Estabelecimento (designação, ramo, morada)' }, { k: 'prazo', l: 'Prazo' }, { k: 'remun', l: 'Remuneração mensal (€)' },
      { k: 'inventario', l: 'Inventário de equipamentos (um por linha)', t: 'area' }, { k: 'arrendado', l: 'O local é arrendado (comunicar ao senhorio)', t: 'check' }, LOC]),
    gerar: function (p) {
      var i = _linhas(p.inventario);
      return contrato(p, 'CONTRATO DE CESSÃO DE EXPLORAÇÃO DE ESTABELECIMENTO', [['c_', 'Cedente'], ['e_', 'Cessionário']], 'É celebrado o presente contrato, que se rege pelas cláusulas seguintes e pelo artigo 1109.º do Código Civil:', [
        ['Objeto', 'O Cedente cede ao Cessionário, temporária e onerosamente, a exploração do estabelecimento ' + _v(p.estab, 'DESIGNAÇÃO, RAMO E MORADA') + ', com o gozo do local e dos bens que o integram.'],
        ['Inventário', 'Os bens cedidos constam do seguinte inventário: ' + (i.length ? i.join('; ') : '[INVENTÁRIO]') + ', devendo ser restituídos no fim do contrato em bom estado, salvo o desgaste normal.'],
        ['Prazo', 'O contrato vigora pelo prazo de ' + _v(p.prazo, 'PRAZO') + '.'],
        ['Remuneração', 'O Cessionário paga ao Cedente ' + _euros(p.remun) + ' por mês, até ao dia 8 de cada mês.'],
        ['Exploração', 'O Cessionário explora o estabelecimento em nome próprio, no mesmo ramo, suportando os encargos, licenças, impostos e seguros da atividade.'],
        p.arrendado ? ['Senhorio', 'O Cedente comunica a cessão ao senhorio no prazo de um mês (art. 1109.º do CC (n.º 2)).'] : null]);
    }
  });

  MINUTAS.push({
    id: 'promessa_arrend', nome: 'Contrato-promessa de arrendamento', area: 'Contratos e sociedades',
    desc: 'Promessa de celebrar um arrendamento futuro (por exemplo, enquanto se concluem obras ou licenças), com sinal.',
    base: 'Ao contrato-promessa aplicam-se as regras do contrato prometido, salvo as de forma e as que não se devam estender (art. 410.º do CC, n.º 1); como o arrendamento urbano exige forma escrita (art. 1069.º), a promessa deve constar de documento assinado pelos promitentes (art. 410.º, n.º 2). Sinal e incumprimento: art. 442.º; execução específica: art. 830.º.',
    campos: ident('s_', 'Promitente senhorio').concat(ident('a_', 'Promitente arrendatário')).concat([
      { k: 'locado', l: 'Imóvel' }, { k: 'fim', l: 'Fim do arrendamento' }, { k: 'renda', l: 'Renda mensal (€)' }, { k: 'prazoarr', l: 'Prazo do arrendamento' },
      { k: 'data', l: 'Data-limite para celebrar o contrato prometido' }, { k: 'condicao', l: 'Condição (ex.: conclusão de obras, licença)' }, { k: 'sinal', l: 'Sinal (€)' }, LOC]),
    gerar: function (p) {
      return contrato(p, 'CONTRATO-PROMESSA DE ARRENDAMENTO', [['s_', 'Promitente Senhorio'], ['a_', 'Promitente Arrendatário']], 'É celebrado o presente contrato-promessa, que se rege pelas cláusulas seguintes:', [
        ['Objeto', 'O Promitente Senhorio promete dar de arrendamento ao Promitente Arrendatário, que promete tomar, o imóvel ' + _v(p.locado, 'IMÓVEL') + ', para ' + _v(p.fim, 'FIM') + '.'],
        ['Condições do contrato prometido', 'O arrendamento será celebrado por escrito, pelo prazo de ' + _v(p.prazoarr, 'PRAZO') + ', com a renda mensal de ' + _euros(p.renda) + ', nos termos da minuta anexa, que faz parte deste contrato.'],
        ['Prazo e condição', 'O contrato prometido será celebrado até ' + _v(p.data, 'DATA') + ((p.condicao || '').trim() ? ', depois de verificada a seguinte condição: ' + p.condicao.trim() : '') + '.'],
        ['Sinal', 'O Promitente Arrendatário entrega ' + _euros(p.sinal) + ' a título de sinal e antecipação da primeira renda (art. 442.º do CC).'],
        ['Incumprimento', 'O incumprimento definitivo imputável a uma das partes confere à outra os direitos previstos no art. 442.º do CC, sem prejuízo da execução específica (art. 830.º do CC).']]);
    }
  });

  MINUTAS.push({
    id: 'permuta', nome: 'Contrato de permuta (troca)', area: 'Contratos e sociedades',
    desc: 'Troca de bens entre as partes, com eventual compensação em dinheiro (tornas).',
    base: 'As normas da compra e venda aplicam-se aos outros contratos onerosos de alienação de bens, como a permuta, na medida em que sejam compatíveis (art. 939.º do CC). Tratando-se de imóveis, exige escritura pública ou documento particular autenticado, como a compra e venda.',
    campos: ident('a_', 'Primeiro permutante').concat(ident('b_', 'Segundo permutante')).concat([
      { k: 'bem1', l: 'Bem entregue pelo primeiro (descrição e valor)' }, { k: 'bem2', l: 'Bem entregue pelo segundo (descrição e valor)' }, { k: 'tornas', l: 'Compensação em dinheiro (quem paga e valor)' },
      { k: 'imoveis', l: 'Envolve imóveis (exige escritura ou documento autenticado)', t: 'check' }, LOC]),
    gerar: function (p) {
      return contrato(p, 'CONTRATO DE PERMUTA', [['a_', 'Primeiro Permutante'], ['b_', 'Segundo Permutante']], 'É celebrado o presente contrato de permuta, que se rege pelas cláusulas seguintes e, no omisso, pelas normas da compra e venda (art. 939.º do CC):', [
        ['Objeto', 'O Primeiro Permutante transmite ao Segundo ' + _v(p.bem1, 'BEM E VALOR') + ' e o Segundo Permutante transmite ao Primeiro ' + _v(p.bem2, 'BEM E VALOR') + '.'],
        ['Compensação', (p.tornas || '').trim() ? 'Para equilibrar as prestações, ' + p.tornas.trim() + '.' : 'As partes consideram as prestações equivalentes, não havendo lugar a compensação em dinheiro.'],
        ['Entrega', 'Os bens são entregues nesta data, livres de ónus e encargos, transmitindo-se a propriedade com o contrato.'],
        ['Garantia', 'Cada permutante responde pelos vícios e ónus do bem que transmite, nos termos da compra e venda.'],
        p.imoveis ? ['Forma e registo', 'Envolvendo imóveis, este acordo será formalizado por escritura pública ou documento particular autenticado, promovendo cada adquirente o registo a seu favor.'] : null]);
    }
  });

  /* ===================== PROCURAÇÕES E REGISTOS ===================== */
  MINUTAS.push({
    id: 'procuracao_imovel', nome: 'Procuração para venda de imóvel', area: 'Geral',
    desc: 'Procuração com poderes especiais para vender um imóvel determinado, a outorgar com a forma do negócio.',
    base: 'Procuração: ato pelo qual alguém atribui voluntariamente a outrem poderes representativos; em regra, a procuração segue a forma imposta ao ato que o procurador fica encarregado de praticar (art. 262.º do CC). A venda de imóveis exige escritura ou documento particular autenticado, pelo que a procuração deve ter forma equivalente (outorgada em notário, advogado ou solicitador). Substituição: art. 264.º.',
    campos: ident('m_', 'Mandante').concat([{ k: 'proc_nome', l: 'Procurador — nome, identificação e morada' },
      { k: 'imovel', l: 'Imóvel (descrição, artigo matricial, descrição predial)' }, { k: 'precomin', l: 'Preço mínimo (€)' },
      { k: 'interesse', l: 'Procuração também no interesse do procurador (irrevogável)', t: 'check' }, { k: 'substab', l: 'Permitir substabelecimento', t: 'check' }, LOC]),
    gerar: function (p) {
      var out = ['PROCURAÇÃO', '', _ident(p, 'm_') + ', constitui seu bastante procurador ' + _v(p.proc_nome, 'PROCURADOR') + ', a quem confere os poderes necessários para vender, pelo preço e condições que entender, mas por valor não inferior a ' + _euros(p.precomin) + ', o seguinte imóvel: ' + _v(p.imovel, 'IMÓVEL') + '.', '',
        'Para o efeito, pode assinar contratos-promessa e o título definitivo de venda, seja escritura pública, seja documento autenticado, receber o preço e dar quitação, requerer registos e cancelamentos junto das conservatórias, pedir certidões e documentos junto de quaisquer serviços públicos, incluindo a Autoridade Tributária, e praticar tudo o que for necessário ao fim indicado.', ''];
      if (p.substab) out.push('Pode substabelecer esta procuração (art. 264.º do CC).', '');
      if (p.interesse) out.push('A procuração é conferida também no interesse do procurador, não podendo ser revogada sem o seu acordo, salvo justa causa, e não caducando por morte ou incapacidade do mandante.', '');
      out.push('FORMA: deve ser outorgada com a forma exigida para a venda (art. 262.º, n.º 2, do CC) — perante notário, ou por documento autenticado por advogado ou solicitador.');
      return assinar(p, out, ['O(A) Mandante,']);
    }
  });

  MINUTAS.push({
    id: 'req_registo', nome: 'Requerimento de registo predial', area: 'Geral',
    desc: 'Pedido de registo de aquisição, hipoteca ou outro facto, com os documentos que o comprovam.',
    base: 'O registo efetua-se a pedido de quem tenha legitimidade, salvo casos de oficiosidade (art. 41.º do CRPredial); o facto a registar tem de estar provado por documento legalmente idóneo (art. 43.º). Factos sujeitos a registo obrigatório e prazos: art. 8.º-A e seguintes. Sem registo, o facto não é oponível a terceiros (art. 5.º).',
    campos: [{ k: 'conserv', l: 'Conservatória' }, { k: 'req', l: 'Requerente — identificação e qualidade' }, { k: 'predio', l: 'Prédio (freguesia, descrição predial, artigo matricial)' },
      { k: 'facto', l: 'Facto a registar', t: 'select', o: ['aquisição por compra', 'aquisição por doação', 'aquisição por sucessão', 'hipoteca', 'cancelamento de hipoteca', 'outro'] },
      { k: 'sujeitos', l: 'Sujeitos ativos e passivos do facto' }, { k: 'docs', l: 'Documentos apresentados (um por linha)', t: 'area' }, LOC],
    gerar: function (p) {
      var d = _linhas(p.docs), out = ['Exmo.(a) Senhor(a) Conservador(a)', _v(p.conserv, 'CONSERVATÓRIA DO REGISTO PREDIAL'), '', 'REQUERIMENTO DE REGISTO', '', 'Requerente: ' + _v(p.req, 'IDENTIFICAÇÃO E QUALIDADE'), 'Prédio: ' + _v(p.predio, 'IDENTIFICAÇÃO'), 'Facto a registar: ' + (p.facto || 'aquisição por compra'), 'Sujeitos: ' + _v(p.sujeitos, 'SUJEITOS'), '', 'Documentos:'];
      (d.length ? d : ['[TÍTULO (ESCRITURA, DPA, HABILITAÇÃO…)]', '[COMPROVATIVO DO IMT E DO IMPOSTO DO SELO, SE DEVIDOS]']).forEach(function (x, i) { out.push((i + 1) + '. ' + x); });
      out.push('', 'Requer a efetivação do registo, nos termos dos artigos 41.º e 43.º do Código do Registo Predial, e a emissão de certidão permanente após a sua realização.');
      return fecho(p, out, 'O(A) Requerente,');
    }
  });

  MINUTAS.push({
    id: 'justificacao', nome: 'Escritura de justificação notarial (guião)', area: 'Geral',
    desc: 'Guião da declaração para obter a primeira inscrição de um prédio sem título (por exemplo, por usucapião).',
    base: 'Quem não disponha de documento para provar o seu direito pode obter a primeira inscrição por escritura de justificação notarial ou processo de justificação (art. 116.º do CRPredial). O justificante declara-se titular com exclusão de outrem, explicando como adquiriu e porque não consegue prová-lo pelos meios habituais; na usucapião, descreve o início e as características da posse (art. 89.º do CNot). Confirmação por três declarantes (art. 96.º). Publicação de extrato e prazo para impugnação (art. 101.º).',
    campos: [{ k: 'just', l: 'Justificante — identificação' }, { k: 'predio', l: 'Prédio (localização, áreas, confrontações, artigo matricial)' },
      { k: 'causa', l: 'Causa da aquisição', t: 'select', o: ['usucapião', 'compra verbal não formalizada seguida de posse', 'partilha verbal'] },
      { k: 'inicio', l: 'Início da posse (data, como começou)' }, { k: 'posse', l: 'Atos de posse e características (pública, pacífica, contínua, de boa-fé)', t: 'area' },
      { k: 'razoes', l: 'Razões por que não tem título' }, { k: 'declar', l: 'Três declarantes (um por linha)', t: 'area' }, LOC],
    gerar: function (p) {
      var d = _linhas(p.declar), out = ['JUSTIFICAÇÃO NOTARIAL — GUIÃO', '', 'JUSTIFICANTE: ' + _v(p.just, 'IDENTIFICAÇÃO'), '', 'DECLARAÇÃO:', '1. O justificante é dono e legítimo possuidor, com exclusão de outrem, do seguinte prédio: ' + _v(p.predio, 'IDENTIFICAÇÃO COMPLETA') + ', omisso no registo predial (ou registado a favor de [TITULAR]).',
        '2. O prédio foi adquirido por ' + (p.causa || 'usucapião') + '. A posse iniciou-se ' + _v(p.inicio, 'DATA E MODO') + '.', '3. Desde então, o justificante pratica os seguintes atos: ' + _v(p.posse, 'ATOS DE POSSE: CULTIVO, OBRAS, PAGAMENTO DE IMPOSTOS…') + ', à vista de todos, sem oposição, de forma contínua e na convicção de exercer direito próprio.',
        '4. Não dispõe de título formal que lhe permita registar o seu direito pelos meios normais, porque ' + _v(p.razoes, 'RAZÕES') + ' (art. 89.º do CNot).', '', 'DECLARANTES (confirmação — art. 96.º do CNot):'];
      (d.length ? d : ['[DECLARANTE 1]', '[DECLARANTE 2]', '[DECLARANTE 3]']).forEach(function (x) { out.push('— ' + x); });
      out.push('', 'Após a escritura, é publicado um extrato; só depois de 30 dias sem impugnação são passadas certidões para registo (art. 101.º do CNot (n.º 2)). Documentos: caderneta predial, certidão negativa do registo (se omisso), planta.');
      return assinar(p, out, ['O(A) Justificante,']);
    }
  });

  /* ===================== ADMINISTRAÇÃO PÚBLICA ===================== */
  MINUTAS.push({
    id: 'acesso_info', nome: 'Pedido de informação, consulta ou certidão no procedimento administrativo', area: 'Processo Administrativo',
    desc: 'Requerimento para conhecer o andamento de um procedimento, consultar o processo ou obter certidão.',
    base: 'Direito dos interessados a serem informados do andamento dos procedimentos (art. 82.º do CPA), a consultar o processo e a obter certidões e reproduções (art. 83.º); certidões passadas sem despacho no prazo de 10 dias (art. 84.º); extensão a quem prove interesse legítimo, mediante despacho (art. 85.º). O acesso a documentos fora de procedimento em curso rege-se por lei própria.',
    campos: [{ k: 'servico', l: 'Serviço / entidade' }, { k: 'procad', l: 'Procedimento (n.º e assunto)' }, { k: 'req', l: 'Requerente — identificação' },
      { k: 'qualidade', l: 'Qualidade', t: 'select', o: ['interessado no procedimento', 'terceiro com interesse legítimo'] }, { k: 'interesse', l: 'Interesse legítimo (se terceiro)' },
      { k: 'pedido', l: 'O que pede', t: 'select', o: ['informação sobre o andamento', 'consulta do processo', 'certidão ou cópia de documentos'] }, { k: 'docs', l: 'Documentos pretendidos (se certidão)', t: 'area' }, LOC],
    gerar: function (p) {
      var t = /terceiro/.test(p.qualidade || ''), pd = p.pedido || 'informação sobre o andamento', d = _linhas(p.docs);
      var out = ['Exmo.(a) Senhor(a) Responsável pela direção do procedimento', _v(p.servico, 'SERVIÇO'), 'Procedimento: ' + _v(p.procad, 'N.º E ASSUNTO'), '', _v(p.req, 'REQUERENTE') + ', ' + (t ? 'com interesse legítimo no conhecimento dos elementos pretendidos, porque ' + _v(p.interesse, 'INTERESSE') + ' (art. 85.º do CPA)' : 'interessado(a) no procedimento acima identificado') + ', vem requerer:', ''];
      if (/andamento/.test(pd)) out.push('Informação sobre o andamento do procedimento: serviço onde se encontra, atos e diligências praticados, deficiências a suprir e decisões tomadas (art. 82.º do CPA).');
      else if (/consulta/.test(pd)) out.push('A marcação de data e hora para consulta do processo (art. 83.º do CPA (n.º 1)).');
      else { out.push('A emissão de certidão (ou reprodução autenticada) dos seguintes documentos, no prazo de 10 dias (art. 83.º do CPA (n.º 3); art. 84.º do CPA):'); (d.length ? d : ['[DOCUMENTOS]']).forEach(function (x) { out.push('— ' + x); }); }
      if (t) out.push('', 'Junta documentos comprovativos do interesse legítimo invocado.');
      return fecho(p, out, 'O(A) Requerente,');
    }
  });

  MINUTAS.push({
    id: 'queixa_provedor', nome: 'Queixa ao Provedor de Justiça', area: 'Processo Administrativo',
    desc: 'Exposição ao Provedor de Justiça sobre ação ou omissão de um serviço público.',
    base: 'Os cidadãos podem apresentar queixas ao Provedor de Justiça por ações ou omissões dos poderes públicos; o Provedor não decide, mas dirige recomendações; a sua atividade é independente dos meios graciosos e contenciosos (art. 23.º da CRP). Atenção: a queixa não suspende os prazos de impugnação administrativa ou judicial.',
    campos: [{ k: 'queix', l: 'Queixoso — nome, NIF, morada, contacto' }, { k: 'entidade', l: 'Entidade visada' }, { k: 'factos', l: 'Factos (um por linha)', t: 'area' },
      { k: 'diligencias', l: 'Diligências já feitas junto da entidade (datas e respostas)', t: 'area' }, { k: 'pretensao', l: 'O que pretende' }, LOC],
    gerar: function (p) {
      var out = ['Exmo.(a) Senhor(a) Provedor(a) de Justiça', '', 'QUEIXA', '', 'Queixoso(a): ' + _v(p.queix, 'IDENTIFICAÇÃO'), 'Entidade visada: ' + _v(p.entidade, 'ENTIDADE'), '', 'Ao abrigo do artigo 23.º da Constituição, apresento queixa pelos factos seguintes:', ''];
      var f = _linhas(p.factos); (f.length ? f : ['[FACTOS]']).forEach(function (x, i) { out.push((i + 1) + '. ' + x); });
      var d = _linhas(p.diligencias); out.push('', 'Diligências já efetuadas:'); (d.length ? d : ['[CONTACTOS COM A ENTIDADE E RESPOSTAS]']).forEach(function (x) { out.push('— ' + x); });
      out.push('', 'Pretensão: ' + _v(p.pretensao, 'PRETENSÃO') + '.', '', 'Solicito a intervenção de V. Ex.ª junto da entidade visada, com as recomendações que entender adequadas. Tenho conhecimento de que esta queixa não suspende os prazos dos meios administrativos e judiciais.');
      return fecho(p, out, 'O(A) Queixoso(a),');
    }
  });

  /* ===================== CARTAS ===================== */
  MINUTAS.push({
    id: 'interpelacao_admonitoria', nome: 'Interpelação admonitória (prazo final)', area: 'Cartas e comunicações',
    desc: 'Carta ao devedor em mora fixando um prazo razoável, findo o qual a obrigação se considera definitivamente incumprida.',
    base: 'Se, em consequência da mora, o credor perder o interesse na prestação (apreciado objetivamente), ou a prestação não for realizada no prazo razoável fixado pelo credor, a obrigação considera-se definitivamente não cumprida (art. 808.º do CC), abrindo caminho à resolução e à indemnização.',
    campos: [{ k: 'dev', l: 'Devedor' }, { k: 'd_morada', l: 'Morada' }, { k: 'cred', l: 'Credor — nome' }, { k: 'contrato', l: 'Contrato e obrigação em falta' },
      { k: 'mora', l: 'Desde quando está em mora' }, { k: 'prazo', l: 'Prazo final concedido (dias)' }, { k: 'consequencia', l: 'Consequência anunciada', t: 'select', o: ['resolução do contrato e indemnização', 'recurso aos tribunais para exigir o cumprimento e a indemnização'] }, LOC],
    gerar: function (p) {
      return carta(p.dev, p.d_morada, 'Interpelação admonitória — fixação de prazo final', [
        'No âmbito de ' + _v(p.contrato, 'CONTRATO E OBRIGAÇÃO') + ', V. Ex.ª encontra-se em mora desde ' + _v(p.mora, 'DATA') + ', apesar de interpelado(a).', '',
        'Fixo-lhe, por isso, o prazo final e improrrogável de ' + _v(p.prazo, '15') + ' dias, a contar da receção desta carta, para cumprir integralmente a sua obrigação.', '',
        'Findo esse prazo sem cumprimento, a obrigação considerar-se-á definitivamente não cumprida (art. 808.º do CC (n.º 1)), e procederei à ' + (p.consequencia || 'resolução do contrato e indemnização') + ', sem necessidade de nova comunicação.'], p, 'O(A) Credor(a), ' + _v(p.cred, 'NOME') + ',');
    }
  });

  MINUTAS.push({
    id: 'reclamacao_spe', nome: 'Reclamação a prestador de serviços essenciais (luz, água, gás, telecomunicações)', area: 'Consumo',
    desc: 'Reclamação contra faturação, cobrança de consumos antigos ou ameaça de corte sem pré-aviso.',
    base: 'Suspensão do serviço só com pré-aviso adequado; por mora, só após advertência escrita com 20 dias de antecedência, que indique o motivo e os meios para a evitar (art. 5.º da Lei n.º 23/96). Direito a fatura mensal discriminada (art. 9.º). O preço prescreve 6 meses após a prestação do serviço; a diferença por erro do prestador caduca 6 meses após o pagamento; exigência de pagamento com 10 dias úteis de antecedência (art. 10.º).',
    campos: [{ k: 'prest', l: 'Prestador' }, { k: 'p_morada', l: 'Morada ou endereço de reclamações' }, { k: 'utente', l: 'Utente — nome, NIF, n.º de cliente, local de consumo' },
      { k: 'problema', l: 'Problema', t: 'select', o: ['cobrança de consumos com mais de 6 meses', 'ameaça ou corte sem pré-aviso de 20 dias', 'fatura não discriminada ou com erros', 'acerto por erro do prestador pago há mais de 6 meses'] },
      { k: 'detalhe', l: 'Detalhes (faturas, datas, valores)', t: 'area' }, LOC],
    gerar: function (p) {
      var pb = p.problema || 'cobrança de consumos com mais de 6 meses', fund = /6 meses/.test(pb) && /cobrança/.test(pb) ? 'O prestador só pode exigir o preço de um serviço durante os seis meses seguintes à sua prestação (art. 10.º da LSPE (n.º 1)), pelo que invoco a prescrição quanto aos consumos com mais de seis meses.' : /corte/.test(pb) ? 'A suspensão do serviço por mora só pode ocorrer depois de advertência escrita com pelo menos 20 dias de antecedência, com indicação do motivo e dos meios para a evitar (art. 5.º da Lei n.º 23/96 (n.º 2 e n.º 3)), o que não sucedeu.' : /acerto/.test(pb) ? 'O direito de cobrar a diferença resultante de erro do prestador caduca seis meses após o pagamento (art. 10.º da LSPE (n.º 2)), prazo já decorrido.' : 'Tenho direito a uma fatura mensal que especifique devidamente os serviços e as tarifas (art. 9.º da Lei n.º 23/96).';
      return carta(p.prest, p.p_morada, 'Reclamação — ' + pb, [
        _v(p.utente, 'UTENTE, NIF, N.º DE CLIENTE E LOCAL'), '', 'Venho reclamar do seguinte: ' + _v(p.detalhe, 'FATURAS, DATAS E VALORES') + '.', '', fund, '',
        'Solicito a correção da situação e a resposta por escrito no prazo de 15 dias. Na falta de resposta satisfatória, recorrerei ao centro de arbitragem de consumo competente e à entidade reguladora do setor.'], p, 'O(A) Utente,', 'Por correio eletrónico para o endereço de reclamações e/ou carta registada; pode também registar no Livro de Reclamações eletrónico.');
    }
  });
})();

/* LEXDESK — minutas profissionais, lote 8: peças do dia a dia do estágio (modelos originais) */
(function () {
  if (typeof MINUTAS === 'undefined') return;
  var A = function (l, out, n, vazio) { (l.length ? l : [vazio]).forEach(function (f) { n.v++; out.push(n.v + '.º', f, ''); }); };
  var fecho = function (p, out, quem) { out.push('', _v(p.local, 'LOCAL') + ', ' + _hoje() + '.', '', quem || 'O(A) Advogado(a),', '', '_______________________________'); return out.join('\n'); };
  var cab = function (p, quem) { var c = [quem || 'Exmo.(a) Senhor(a) Juiz(a) de Direito', _v(p.tribunal, 'TRIBUNAL E JUÍZO')]; c.push('Processo n.º ' + _v(p.proc, 'N.º DO PROCESSO')); c.push(''); return c; };
  var T = { k: 'tribunal', l: 'Tribunal e juízo' }, P = { k: 'proc', l: 'N.º do processo' }, LOC = { k: 'local', l: 'Local' };
  var parte = { k: 'parte', l: 'Parte que representa (nome e posição)', ph: 'Maria Silva, Ré' };

  MINUTAS.push({
    id: 'reducao_multa', nome: 'Requerimento de redução ou dispensa da multa (ato fora de prazo)', area: 'Processo Civil',
    desc: 'Pedido ao juiz para reduzir ou dispensar a multa devida por ato praticado num dos três dias úteis seguintes ao prazo.',
    base: 'O ato pode ser praticado nos três primeiros dias úteis após o termo do prazo, com multa de 10%, 25% ou 40% da taxa de justiça, consoante o dia (art. 139.º, n.º 5, do CPC). O juiz pode, excecionalmente, reduzir ou dispensar a multa em caso de manifesta carência económica ou quando o montante se revele manifestamente desproporcionado (art. 139.º, n.º 8). Em processo penal, o regime aplica-se por remissão do art. 107.º, n.º 5, do CPP. Apresente o pedido com o próprio ato.',
    campos: [T, P, parte, { k: 'ato', l: 'Ato praticado', ph: 'contestação' }, { k: 'dia', l: 'Dia útil em que foi praticado', t: 'select', o: ['1.º dia útil', '2.º dia útil', '3.º dia útil'] },
      { k: 'motivo', l: 'Fundamento', t: 'select', o: ['Manifesta carência económica', 'Montante manifestamente desproporcionado', 'Carência económica e desproporção'] },
      { k: 'factos', l: 'Factos que justificam o pedido (um por linha)', t: 'area', ph: 'A ré está desempregada desde março e vive do subsídio de desemprego…' },
      { k: 'pedido', l: 'O que pede', t: 'select', o: ['Dispensa da multa', 'Redução da multa'] }, { k: 'docs', l: 'Documentos (um por linha)', t: 'area', ph: 'Declaração de IRS; comprovativo do subsídio' }, LOC],
    gerar: function (p) {
      var n = { v: 0 }, out = cab(p).concat([_v(p.parte, 'PARTE REQUERENTE') + ', nos autos à margem identificados, tendo praticado a ' + _v(p.ato, 'ATO') + ' no ' + (p.dia || '1.º dia útil') + ' seguinte ao termo do prazo, vem requerer a', '', (p.pedido || 'DISPENSA DA MULTA').toUpperCase(), '', 'prevista no artigo 139.º, n.º 5, do Código de Processo Civil, nos termos seguintes:', '']);
      A(['O ato foi praticado ao abrigo do artigo 139.º, n.º 5, do CPC, no ' + (p.dia || '1.º dia útil') + ' posterior ao termo do prazo.'].concat(_linhas(p.factos)).concat([(p.motivo || 'Manifesta carência económica') + ' justifica, a título excecional, a ' + (p.pedido === 'Redução da multa' ? 'redução' : 'dispensa') + ' da multa, nos termos do artigo 139.º, n.º 8, do CPC.']), out, n);
      out.push('Termos em que requer a V. Ex.ª que determine a ' + (p.pedido === 'Redução da multa' ? 'redução da multa para o montante que entenda adequado' : 'dispensa do pagamento da multa') + ', admitindo-se o ato praticado.', '');
      var d = _linhas(p.docs); out.push('Junta: ' + (d.length ? d.join('; ') : '[DOCUMENTOS COMPROVATIVOS]') + '.');
      return fecho(p, out);
    }
  });

  MINUTAS.push({
    id: 'impedimento_diligencia', nome: 'Comunicação de impedimento e proposta de novas datas', area: 'Advocacia',
    desc: 'Comunicação do mandatário que tem outra diligência já marcada para a mesma data, com datas alternativas.',
    base: 'Quando a marcação da diligência não for feita por acordo, o mandatário impedido por outro serviço judicial já marcado comunica o facto ao tribunal, identifica a diligência e o processo em causa e propõe datas alternativas, depois de contactar os outros mandatários (art. 151.º, n.º 2, do CPC). O juiz pode alterar a data (n.º 3).',
    prazo: { d: 5, tipo: 'proc', ev: 'Data da notificação do despacho que marcou a diligência', base: 'art. 151.º, n.º 2, do CPC' },
    campos: [T, P, parte, { k: 'dilig', l: 'Diligência marcada neste processo', ph: 'audiência final' }, { k: 'data', l: 'Data e hora marcadas', ph: '12 de março de 2027, às 9h30' },
      { k: 'outra', l: 'Diligência já marcada noutro processo (tribunal, processo e ato)', ph: 'Juízo Local Criminal de Matosinhos, processo n.º …, audiência de julgamento' },
      { k: 'contacto', l: 'Contacto com os outros mandatários', ph: 'O ilustre mandatário do autor manifestou disponibilidade para as datas propostas' },
      { k: 'datas', l: 'Datas alternativas (uma por linha)', t: 'area', ph: '19 de março de 2027, de manhã\n26 de março de 2027, de tarde' }, LOC],
    gerar: function (p) {
      var out = cab(p).concat([_v(p.parte, 'PARTE'), 'nos autos à margem identificados, vem, por intermédio do seu mandatário e invocando o art. 151.º, n.º 2, do CPC, comunicar a V. Ex.ª o seguinte:', '']);
      var n = { v: 0 }; A(['Foi designado o dia ' + _v(p.data, 'DATA E HORA') + ' para a realização de ' + _v(p.dilig, 'DILIGÊNCIA') + '.', 'Na mesma data, o mandatário signatário tem já marcada a seguinte diligência: ' + _v(p.outra, 'TRIBUNAL, PROCESSO E ATO') + '.', _v(p.contacto, 'RESULTADO DO CONTACTO COM OS RESTANTES MANDATÁRIOS') + '.'], out, n);
      out.push('Termos em que, por impedimento resultante de serviço judicial já marcado, requer a V. Ex.ª que a diligência seja reagendada, propondo-se as seguintes datas alternativas:', '');
      var d = _linhas(p.datas); (d.length ? d : ['[DATA ALTERNATIVA]']).forEach(function (x) { out.push('— ' + x); });
      out.push('', 'Junta: comprovativo da marcação da outra diligência.');
      return fecho(p, out);
    }
  });

  MINUTAS.push({
    id: 'justificacao_falta', nome: 'Justificação de falta à audiência', area: 'Processo Civil',
    desc: 'Justificação da falta de uma pessoa convocada para a audiência final, com o respetivo comprovativo.',
    base: 'A falta de quem devia comparecer justifica-se na própria audiência ou nos cinco dias seguintes, salvo se a parte que indicou a pessoa prescindir da sua audição (art. 603.º, n.º 3, do CPC).',
    prazo: { d: 5, tipo: 'proc', ev: 'Data da audiência a que faltou', base: 'art. 603.º, n.º 3, do CPC' },
    campos: [T, P, parte, { k: 'quem', l: 'Quem faltou e em que qualidade', ph: 'a testemunha João Costa' }, { k: 'data', l: 'Data da audiência', ph: '8 de janeiro de 2027' },
      { k: 'motivo', l: 'Motivo da falta (um facto por linha)', t: 'area', ph: 'Esteve internado no Hospital de São João entre 6 e 9 de janeiro.' },
      { k: 'pede', l: 'Requer nova data para a inquirição', t: 'check' }, { k: 'docs', l: 'Documentos (um por linha)', t: 'area', ph: 'Declaração de internamento' }, LOC],
    gerar: function (p) {
      var out = cab(p).concat([_v(p.parte, 'PARTE'), 'nos autos à margem identificados, vem, invocando o art. 603.º, n.º 3, do CPC, justificar a falta de ' + _v(p.quem, 'PESSOA E QUALIDADE') + ' à audiência de ' + _v(p.data, 'DATA') + ', nos termos seguintes:', '']);
      var n = { v: 0 }; A(_linhas(p.motivo).concat(['O motivo descrito impediu a comparência e não é imputável a quem faltou.']), out, n, '[MOTIVO DA FALTA]');
      out.push('Termos em que requer que a falta seja julgada justificada' + (p.pede ? ' e que seja designada nova data para a respetiva inquirição' : '') + '.', '');
      var d = _linhas(p.docs); out.push('Junta: ' + (d.length ? d.join('; ') : '[COMPROVATIVO]') + '.');
      return fecho(p, out);
    }
  });

  MINUTAS.push({
    id: 'gravacao_audiencia', nome: 'Requerimento de cópia da gravação ou de arguição da sua deficiência', area: 'Processo Civil',
    desc: 'Pedido de disponibilização da gravação da audiência ou invocação de falta ou deficiência da gravação.',
    base: 'A audiência final é gravada em todos os casos, e as partes têm acesso à gravação dois dias depois do ato (art. 155.º, n.os 1 e 3, do CPC). Quem quiser alegar que a gravação falta ou tem falhas dispõe de 10 dias, contados desde que a recebe (n.º 4).',
    prazo: { d: 10, tipo: 'proc', ev: 'Data em que a gravação foi disponibilizada', base: 'art. 155.º, n.º 4, do CPC', nota: 'O prazo aplica-se à arguição da falta ou deficiência; o pedido de cópia pode ser feito a todo o tempo.' },
    campos: [T, P, parte, { k: 'tipo', l: 'O que pretende', t: 'select', o: ['Disponibilização da gravação', 'Arguição de falta ou deficiência da gravação'] },
      { k: 'sessao', l: 'Sessão da audiência (data)', ph: '8 de janeiro de 2027' }, { k: 'disp', l: 'Data em que a gravação foi disponibilizada (se aplicável)' },
      { k: 'vicio', l: 'Depoimentos ou passagens afetados (um por linha)', t: 'area', ph: 'Depoimento da testemunha B, entre os minutos 12 e 25: inaudível.' }, LOC],
    gerar: function (p) {
      var arg = p.tipo === 'Arguição de falta ou deficiência da gravação';
      var out = cab(p).concat([_v(p.parte, 'PARTE'), 'nos autos à margem identificados, vem, com base no n.º ' + (arg ? '4' : '3') + ' do art. 155.º do CPC, ' + (arg ? 'arguir a falta ou deficiência da gravação da audiência de ' + _v(p.sessao, 'DATA') + ', disponibilizada em ' + _v(p.disp, 'DATA DA DISPONIBILIZAÇÃO') + ', nos termos seguintes:' : 'requerer a disponibilização da gravação da audiência realizada em ' + _v(p.sessao, 'DATA') + '.'), '']);
      if (arg) { var n = { v: 0 }; A(_linhas(p.vicio).concat(['As deficiências descritas impedem a reapreciação do que foi declarado e prejudicam o exercício do direito ao recurso.']), out, n, '[DEPOIMENTOS AFETADOS]'); out.push('Termos em que requer que seja declarada a deficiência da gravação nas passagens indicadas e repetidos os depoimentos afetados.'); }
      else out.push('Para o efeito, indica que a gravação pode ser disponibilizada por via eletrónica, no processo.');
      return fecho(p, out);
    }
  });

  MINUTAS.push({
    id: 'confianca_processo', nome: 'Pedido de confiança do processo físico', area: 'Advocacia',
    desc: 'Pedido para levar o processo em papel para exame fora da secretaria, quando há peças sem versão eletrónica.',
    base: 'Os mandatários constituídos e os que exercem o patrocínio por nomeação oficiosa podem pedir, por escrito ou verbalmente, que lhes seja confiado o suporte físico de processo pendente com atos ou documentos sem representação eletrónica (art. 165.º, n.º 1, do CPC). A secretaria faculta-o por cinco dias, prazo que pode ser reduzido; a recusa é fundamentada e admite reclamação para o juiz (n.os 3 e 4).',
    campos: [T, P, parte, { k: 'qual', l: 'Qualidade do mandatário', t: 'select', o: ['mandatário constituído', 'patrono nomeado oficiosamente', 'defensor nomeado'] },
      { k: 'pecas', l: 'Peças ou documentos sem versão eletrónica (um por linha)', t: 'area', ph: 'Documentos juntos em papel na audiência prévia' }, LOC],
    gerar: function (p) {
      var out = ['Exmo.(a) Senhor(a) Escrivão(ã) de Direito', _v(p.tribunal, 'TRIBUNAL E JUÍZO'), 'Processo n.º ' + _v(p.proc, 'N.º DO PROCESSO'), ''];
      out.push('O signatário, na qualidade de ' + (p.qual || 'mandatário constituído') + ' de ' + _v(p.parte, 'PARTE') + ', vem, com base no n.º 1 do art. 165.º do CPC, requerer que lhe seja confiado o suporte físico do processo, para exame fora da secretaria, pelo prazo legal de cinco dias.', '');
      var l = _linhas(p.pecas); out.push('O pedido justifica-se por constarem do processo atos e documentos sem representação eletrónica, designadamente:'); (l.length ? l : ['[PEÇAS OU DOCUMENTOS]']).forEach(function (x) { out.push('— ' + x); });
      return fecho(p, out);
    }
  });

  MINUTAS.push({
    id: 'pedido_certidao', nome: 'Pedido de certidão (processo civil)', area: 'Advocacia',
    desc: 'Requerimento à secretaria para emissão de certidão de peças ou atos do processo.',
    base: 'Sem esperar despacho, a secretaria emite as certidões pedidas pelas partes, por advogados ou por quem mostre ter interesse atendível nelas (art. 170.º, n.º 1, do CPC). Nos processos com publicidade limitada do art. 164.º, a certidão depende de despacho sobre a justificação escrita da sua necessidade (art. 170.º, n.º 2).',
    campos: [T, P, parte, { k: 'pecas', l: 'Peças a certificar (uma por linha)', t: 'area', ph: 'Sentença proferida em 10 de novembro de 2026, com nota de trânsito em julgado' },
      { k: 'fim', l: 'Finalidade (obrigatória nos processos do art. 164.º)', ph: 'instruir a execução da sentença' }, { k: 'formato', l: 'Formato', t: 'select', o: ['eletrónico', 'papel'] }, LOC],
    gerar: function (p) {
      var out = ['Exmo.(a) Senhor(a) Escrivão(ã) de Direito', _v(p.tribunal, 'TRIBUNAL E JUÍZO'), 'Processo n.º ' + _v(p.proc, 'N.º DO PROCESSO'), ''];
      out.push(_v(p.parte, 'PARTE') + ', nos autos à margem identificados, vem, nos termos do art. 170.º do CPC, requerer a emissão de certidão, em formato ' + (p.formato || 'eletrónico') + ', das seguintes peças:', '');
      var l = _linhas(p.pecas); (l.length ? l : ['[PEÇAS A CERTIFICAR]']).forEach(function (x, i) { out.push((i + 1) + '. ' + x); });
      if ((p.fim || '').trim()) out.push('', 'A certidão destina-se a ' + p.fim.trim() + '.');
      return fecho(p, out);
    }
  });

  MINUTAS.push({
    id: 'consulta_inquerito', nome: 'Requerimento de consulta do processo e cópias (inquérito)', area: 'Processo Penal',
    desc: 'Pedido do arguido, assistente, ofendido ou lesado para consultar o inquérito e obter cópias ou gravações.',
    base: 'Na fase de inquérito, os sujeitos e participantes ali indicados (entre eles o arguido, o assistente e o ofendido) podem pedir para consultar o processo, obter cópias ou certidões e aceder às gravações das declarações, salvo oposição fundamentada do Ministério Público em processo sujeito a segredo de justiça (art. 89.º, n.º 1, do CPP). Havendo oposição, decide o juiz (n.º 2).',
    campos: [{ k: 'tribunal', l: 'Serviço do Ministério Público', ph: 'DIAP do Porto — 2.ª Secção' }, { k: 'proc', l: 'N.º do inquérito' }, { k: 'parte', l: 'Nome do requerente' },
      { k: 'qual', l: 'Qualidade', t: 'select', o: ['arguido', 'assistente', 'ofendido', 'lesado', 'responsável civil'] },
      { k: 'elem', l: 'Elementos pretendidos (um por linha)', t: 'area', ph: 'Auto de notícia\nDeclarações prestadas pela testemunha X (gravação)' }, LOC],
    gerar: function (p) {
      var out = ['Ao(À) Exmo.(a) Magistrado(a) do Ministério Público', _v(p.tribunal, 'SERVIÇO DO MINISTÉRIO PÚBLICO'), 'Inquérito n.º ' + _v(p.proc, 'N.º DO INQUÉRITO'), ''];
      out.push(_v(p.parte, 'REQUERENTE') + ', ' + (p.qual || 'arguido') + ' nos autos à margem identificados, vem, com base no n.º 1 do art. 89.º do CPP, requerer a consulta do processo e a obtenção de cópia, em formato digital, dos seguintes elementos:', '');
      var l = _linhas(p.elem); (l.length ? l : ['[ELEMENTOS PRETENDIDOS]']).forEach(function (x, i) { out.push((i + 1) + '. ' + x); });
      out.push('', 'Caso V. Ex.ª entenda opor-se, requer que o pedido seja apresentado ao juiz de instrução, nos termos do artigo 89.º, n.º 2, do CPP.');
      return fecho(p, out, 'O(A) Defensor(a) / Advogado(a),');
    }
  });

  MINUTAS.push({
    id: 'dispensa_defensor', nome: 'Pedido de dispensa do patrocínio pelo defensor nomeado', area: 'Processo Penal',
    desc: 'Pedido do defensor oficioso para ser dispensado do patrocínio, com indicação da causa.',
    base: 'O tribunal pode libertar o defensor nomeado do patrocínio quando este invoque um motivo que considere justo (art. 66.º, n.º 2, do CPP); enquanto não for substituído, mantém-se nos atos seguintes (n.º 4). Os fundamentos não devem revelar factos sujeitos a segredo profissional. Confirme também as regras do sistema de acesso ao direito sobre escusa e substituição.',
    campos: [T, P, { k: 'parte', l: 'Arguido (nome)' }, { k: 'data', l: 'Data da nomeação' },
      { k: 'causa', l: 'Causa invocada (um facto por linha, sem revelar segredo profissional)', t: 'area', ph: 'O signatário patrocinou anteriormente o ofendido num processo conexo.' }, LOC],
    gerar: function (p) {
      var out = cab(p).concat(['O signatário, nomeado defensor do arguido ' + _v(p.parte, 'ARGUIDO') + ' em ' + _v(p.data, 'DATA DA NOMEAÇÃO') + ', vem, com base no n.º 2 do art. 66.º do CPP, requerer a', '', 'DISPENSA DO PATROCÍNIO', '', 'com os fundamentos seguintes:', '']);
      var n = { v: 0 }; A(_linhas(p.causa).concat(['A situação descrita constitui causa justa de dispensa e impede o exercício da defesa com a independência exigida.', 'O signatário mantém-se em funções até ser substituído, nos termos do artigo 66.º, n.º 4, do CPP.']), out, n, '[CAUSA DA DISPENSA]');
      out.push('Termos em que requer que seja dispensado do patrocínio e nomeado outro defensor ao arguido.');
      return fecho(p, out, 'O(A) Defensor(a),');
    }
  });
})();
