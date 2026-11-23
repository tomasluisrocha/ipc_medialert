(() => {
  const { $, badge, count, icon } = MediAlert.ui;
  const { baseline, byId, groups, regular, sortedRules } = MediAlert.medications;

  function profile(){
    const interactions=sortedRules(baseline), duplicates=groups(baseline);
    const severity=interactions[0]?.severity;
    return `<section>
      <h2 class="section-label">Alertas de medicação</h2>
      <div class="grid">
      <article class="card ${severity?.toLowerCase()??'clear'}">
      <div class="card-head"><span class="glyph">${icon('alert')}</span>
      <h3>Interações medicamentosas</h3>
      </div>
      <span class="badge">${severity?`Gravidade máxima · ${severity}`:'Sem interações no cenário'}</span>
      <p>${count(interactions.length,'interação detetada','interações detetadas')}${interactions.length?` · ${interactions[0].pair.map(id=>byId(id).name).join(' + ')} é o par mais grave`:''}</p><a class="btn primary" href="interacoes.html?origem=ficha">Ver interações</a>
      </article>
      <article class="card duplicate">
      <div class="card-head"><span class="glyph">${icon('duplicate')}</span>
      <h3>Possível duplicação</h3>
      </div>
      <span class="badge">${count(duplicates.length,'princípio ativo repetido','princípios ativos repetidos')}</span>
      <p>${duplicates.map(([active,meds])=>`${active} · ${count(meds.length,'medicamento','medicamentos')}`).join(' · ')||'Sem princípios ativos repetidos no cenário'}</p><a class="btn" href="duplicados.html">Ver duplicados</a>
      </article>
      </div>
      </section>
      <section class="panel spaced">
      <div class="panel-head">
      <h2>Medicação atual</h2>${badge(count(regular.length,'medicamento','medicamentos'),'clear')}</div>
      <div class="table-wrap">
      <table aria-label="Medicação atual">
      <thead>
      <tr>
      <th scope="col">Medicamento</th>
      <th scope="col">Princípio ativo</th>
      <th scope="col">Dosagem</th>
      <th scope="col">Duplicação</th>
      </tr>
      </thead>
      <tbody>
      ${regular.map(m=>`<tr>
      <td class="med-name">${m.name}</td>
      <td>${m.active}</td>
      <td>${m.dose??'—'}</td>
      <td>${duplicates.some(([a])=>a===m.active)?`<a href="duplicados.html" class="badge duplicate">${icon('duplicate')} Possível duplicação</a>`:'—'}</td>
      </tr>`).join('')}
      </tbody>
      </table>
      </div>
      </section>`;
  }

  $('view').innerHTML = profile();
})();
