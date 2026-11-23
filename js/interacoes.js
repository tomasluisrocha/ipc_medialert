(() => {
  const { $, badge, count, icon } = MediAlert.ui;
  const { baseline, byId, catalogue, regular, sortedRules, sources } = MediAlert.medications;

  const storageKey = `medialert:${new URL('./', location.href).pathname}:simulation`;
  const openedFromFicha = new URLSearchParams(location.search).get('origem') === 'ficha';

  let selected;
  let filter;
  let undoState;
  let redoState;
  let feedback;

  function readSimulation() {
    try {
      return JSON.parse(sessionStorage.getItem(storageKey)) ?? {};
    } catch {
      return {};
    }
  }

  function saveSimulation() {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify({
        selected: [...selected],
        filter,
        undo: undoState ? [...undoState] : null,
        redo: redoState ? [...redoState] : null,
        feedback
      }));
    } catch {
      // A simulação continua a funcionar enquanto a página estiver aberta.
    }
  }

  function loadSimulation() {
    const state = readSimulation();
    selected = new Set(state.selected ?? baseline);
    filter = openedFromFicha ? 'Todas' : (state.filter ?? 'Todas');
    undoState = state.undo ? new Set(state.undo) : undefined;
    redoState = state.redo ? new Set(state.redo) : undefined;
    feedback = state.feedback ?? '';
    $('severity').value = filter;
    refresh();
  }

  const normalize = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  function showMatches(){
    const q=normalize($('query').value.trim());
    if(!q){
      $('matches').replaceChildren();
      $('search-status').textContent='';
      return;
    }
    const matches=catalogue.filter(m=>!baseline.has(m.id) && normalize(m.name+' '+m.active).includes(q));
    const isPrescribed=regular.some(m=>normalize(m.name+' '+m.active).includes(q));
    $('search-status').textContent=matches.length
      ? count(matches.length,'medicamento encontrado','medicamentos encontrados')
      : isPrescribed?'Esse medicamento já consta na ficha. Consulte a lista de medicação prescrita.'
        : 'Sem resultados no catálogo. Experimente outro nome ou princípio ativo.';
    $('matches').innerHTML=matches.map(m=>`<li>
      <div><strong>${m.name}</strong>${m.active===m.name?'':`<br><small>${m.active}</small>`}</div>${selected.has(m.id)?badge('Em teste','origin-test'):`<button class="btn" data-add="${m.id}" aria-label="Testar ${m.name}">Testar</button>`}</li>`).join('');
  }
  const isTest = id => !baseline.has(id);
  function resultGroup(title, entries){
    if(!entries.length) return '';
    return `<section class="result-group">
      <h3 class="mini-head">${title}</h3>${entries.map(r=>`<article class="result">
      <div class="result-badges">${badge(icon('alert')+r.severity,r.severity.toLowerCase())}</div>
      <h4>${r.pair.map(id=>byId(id).name).join(' + ')}</h4>${r.pair.some(isTest)?`<p>${r.pair.filter(isTest).map(id=>byId(id).name).join(' e ')} · Em teste</p>`:''}<p class="risk">${r.risk}</p>
      <p class="source"><a href="${sources[r.source][1]}" target="_blank" rel="noopener noreferrer">Fonte · ${sources[r.source][0]}</a>
      </p>
      </article>`).join('')}</section>`;
  }
  function showResults(){
    const found=sortedRules(selected);
    const visible=found.filter(r=>filter==='Todas'||r.severity===filter);
    $('results-summary').textContent=filter==='Todas'
      ? count(found.length,'interação registada','interações registadas')
      : `${visible.length} de ${count(found.length,'interação registada','interações registadas')}`;
    if(!visible.length){
      $('results').innerHTML=`<p class="empty">${found.length?'Nenhuma interação com a gravidade selecionada.':selected.size<2?'Selecione pelo menos dois medicamentos para comparar.':'Nenhuma interação registada no catálogo demonstrativo para esta seleção. A cobertura do catálogo é parcial.'}</p>`;
      if(found.length) $('results').innerHTML+=`<div class="empty">
      <button class="btn" data-clear-filter>Mostrar todas as gravidades</button>
      </div>`;
      return;
    }
    const withCandidate=visible.filter(r=>r.pair.some(isTest));
    const current=visible.filter(r=>!r.pair.some(isTest));
    const testing=[...selected].some(isTest);
    const candidateSummary=testing&&!withCandidate.length?
      '<p class="empty">Sem interações registadas com os medicamentos em teste para este filtro. O catálogo tem cobertura parcial.</p>':'';
    $('results').innerHTML=resultGroup('Com medicamentos em teste',withCandidate)+candidateSummary+
      resultGroup('Entre medicamentos já prescritos',current);
  }
  function medicationRow(m){
    const included=selected.has(m.id);
    return `<li ${included?'':'class="excluded"'}>
      <div><strong>${m.name}</strong><br><small>${[m.dose,included?'':'Excluído da simulação'].filter(Boolean).join(' · ')}</small>
      </div>${included?`<button class="btn" data-remove="${m.id}" aria-label="Retirar ${m.name} da simulação">Retirar</button>`:`<button class="btn" data-add="${m.id}" aria-label="Reincluir ${m.name} na simulação">Reincluir</button>`}</li>`;
  }
  function refresh(){
    showMatches();
    const candidates=catalogue.filter(m=>isTest(m.id)&&selected.has(m.id));
    const prescribedCount=regular.filter(m=>selected.has(m.id)).length;
    $('current-count').textContent=`${prescribedCount} de ${regular.length} em análise`;
    $('test-count').textContent=`${candidates.length} em teste`;
    $('prescribed').innerHTML=regular.map(medicationRow).join('');
    $('selection').innerHTML=candidates.map(medicationRow).join('')||'<li class="empty">Ainda não adicionou medicamentos à simulação.</li>';
    showResults();
    $('sim-status').textContent=feedback;
    $('view').querySelector('[data-history="undo"]').disabled=!undoState;
    $('view').querySelector('[data-history="redo"]').disabled=!redoState;
    const changed=selected.size!==baseline.size||[...baseline].some(id=>!selected.has(id));
    $('view').querySelector('[data-reset]').disabled=!changed;
    $('ficha-context').hidden=!(openedFromFicha&&changed);
    $('ficha-context').textContent='Tem uma simulação em curso. Para analisar apenas a medicação atual, escolha «Repor medicação da ficha».';
  }
  function change(message, mutation){
    undoState=new Set(selected);
    redoState=undefined;
    mutation();
    feedback=message;
    saveSimulation();
    refresh();
  }
  function restoreHistory(direction){
    const previous=direction==='undo'?undoState:redoState;
    if(!previous) return;
    if(direction==='undo'){
      redoState=selected;
      undoState=undefined;
      feedback='Última alteração desfeita.';
    }else{
      undoState=selected;
      redoState=undefined;
      feedback='Última alteração refeita.';
    }
    selected=previous;
    saveSimulation();
    refresh();
    $('view').querySelector(`[data-history="${direction==='undo'?'redo':'undo'}"]`).focus();
  }
  $('view').addEventListener('input',e=>{if(e.target.id==='query') showMatches();});
  $('view').addEventListener('change',e=>{if(e.target.id==='severity'){filter=e.target.value;saveSimulation();showResults();}});
  $('view').addEventListener('click',e=>{
    const button=e.target.closest('button');
    if(!button) return;
    const {add,remove,reset,history,clearFilter}=button.dataset;
    if(history) restoreHistory(history);
    if(clearFilter!==undefined){
      filter='Todas';
      $('severity').value=filter;
      saveSimulation();
      showResults();
      $('severity').focus();
    }
    if(add){
      change(`${byId(add).name} em análise.`,()=>selected.add(add));
      if(isTest(add)) $('query').focus();
      else $('prescribed').querySelector(`[data-remove="${add}"]`).focus();
    }
    if(remove){
      const dialog=$('confirm-removal');
      dialog.dataset.medication=remove;
      dialog.returnValue='';
      $('removal-title').textContent=`Retirar ${byId(remove).name} da simulação?`;
      $('removal-detail').textContent=isTest(remove)
        ? 'Este medicamento sai da lista de testes e deixa de contar para os resultados. Pode adicioná-lo novamente pela pesquisa.'
        : 'Este medicamento deixa de contar para os resultados da simulação. Continua prescrito na ficha do utente.';
      dialog.showModal();
    }
    if(reset!==undefined){
      change('Medicação da ficha reposta na simulação.',()=>{selected=new Set(baseline);});
      $('view').querySelector('[data-history="undo"]').focus();
    }
  });
  $('confirm-removal').addEventListener('close',e=>{
    const dialog=e.currentTarget;
    if(dialog.returnValue!=='remove') return;
    const id=dialog.dataset.medication;
    change(`${byId(id).name} retirado da simulação.`,()=>selected.delete(id));
    if(isTest(id)) $('query').focus();
    else $('prescribed').querySelector(`[data-add="${id}"]`).focus();
  });
  document.addEventListener('keydown',e=>{
    if(e.key!=='/'||e.ctrlKey||e.metaKey||e.altKey||e.defaultPrevented) return;
    if($('confirm-removal').open||e.target.closest('input, textarea, select, [contenteditable]')) return;
    e.preventDefault();
    $('query').focus();
  });

  loadSimulation();

  window.addEventListener('pageshow', event => {
    if (event.persisted) loadSimulation();
  });
})();
