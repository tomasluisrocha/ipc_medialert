(() => {
  const { $, badge, count, icon } = MediAlert.ui;
  const { baseline, groups } = MediAlert.medications;

  function duplicates(){
    const data=groups(baseline);
    return data.map(([active,meds])=>`<section class="panel group">
      <div class="panel-head">
      <div class="row-title"><span class="glyph duplicate">${icon('duplicate')}</span>
      <div>
      <h2>${active}</h2>
      <p class="muted">Princípio ativo em comum</p>
      </div>
      </div>${badge(count(meds.length,'medicamento','medicamentos'),'duplicate')}</div>
      <div class="table-wrap">
      <table aria-label="Medicamentos com ${active}">
      <thead>
      <tr>
      <th scope="col">Medicamento</th>
      <th scope="col">Dosagem</th>
      <th scope="col">Origem</th>
      </tr>
      </thead>
      <tbody>${meds.map((m,i)=>`<tr>
      <td class="med-name">${m.name}</td>
      <td>${m.dose??'—'}</td>
      <td>Prescrição simulada ${i+1}</td>
      </tr>`).join('')}</tbody>
      </table>
      </div>
      </section>`).join('');
  }

  $('duplicate-groups').innerHTML = duplicates();
})();
