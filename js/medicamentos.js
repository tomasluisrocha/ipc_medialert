window.MediAlert ??= {};

MediAlert.medications = (() => {
  /* Catálogo, ficha e regras demonstrativas de interação. */
  const catalogue = [
    {id:'warfarina', name:'Varfarina', active:'Varfarina'},
    {id:'ibuprofeno', name:'Ibuprofeno', active:'Ibuprofeno', dose:'400 mg'},
    {id:'amlodipina-a', name:'Amlodipina · marca A', active:'Amlodipina', dose:'5 mg'},
    {id:'amlodipina-b', name:'Amlodipina · marca B', active:'Amlodipina', dose:'5 mg'},
    ...[
      ['paracetamol','Paracetamol'], ['aspirina','Aspirina','Ácido acetilsalicílico'],
      ['naproxeno','Naproxeno'], ['simvastatina','Sinvastatina'],
      ['amoxicilina','Amoxicilina'], ['cetirizina','Cetirizina'],
      ['loratadina','Loratadina'], ['metformina','Metformina'],
      ['omeprazol','Omeprazol'], ['pantoprazol','Pantoprazol'],
      ['atorvastatina','Atorvastatina'], ['losartan','Losartan'],
      ['enalapril','Enalapril'], ['bisoprolol','Bisoprolol'],
      ['salbutamol','Salbutamol'], ['levotiroxina','Levotiroxina'],
      ['azitromicina','Azitromicina'], ['fluconazol','Fluconazol'],
      ['sertralina','Sertralina'], ['doxiciclina','Doxiciclina']
    ].map(([id,name,active=name])=>({id,name,active}))
  ];
  const sources = {
    anticoagulacao:['Royal United Hospitals Bath NHS', 'https://www.ruh.nhs.uk/patients/patient_information/ANT006_Warfarin.pdf'],
    naproxeno:['NHS · Naproxeno', 'https://www.nhs.uk/medicines/naproxen/'],
    sinvastatina:['MHRA · Sinvastatina e amlodipina', 'https://www.gov.uk/drug-safety-update/simvastatin-dose-limitations-with-concomitant-amlodipine-or-diltiazem']
  };
  const rules = [
    {pair:['warfarina','ibuprofeno'],severity:'Grave',risk:'A varfarina reduz a coagulação e o ibuprofeno pode provocar lesões no estômago. Em conjunto, aumenta o risco de hemorragia, incluindo gastrointestinal.',source:'anticoagulacao'},
    {pair:['warfarina','aspirina'],severity:'Grave',risk:'A aspirina reduz a agregação das plaquetas. Com o efeito anticoagulante da varfarina, aumenta o risco de hemorragia.',source:'anticoagulacao'},
    {pair:['warfarina','naproxeno'],severity:'Grave',risk:'O naproxeno pode causar úlceras e hemorragia gastrointestinal. O efeito anticoagulante da varfarina agrava esse risco.',source:'naproxeno'},
    {pair:['warfarina','paracetamol'],severity:'Moderada',risk:'O uso regular ou prolongado de paracetamol pode elevar o INR, uma medida do efeito anticoagulante da varfarina, e aumentar o risco de hemorragia. O alerta refere-se ao uso repetido.',source:'anticoagulacao'},
    {pair:['ibuprofeno','naproxeno'],severity:'Moderada',risk:'Ambos são anti-inflamatórios da mesma classe. Juntos, aumentam o risco de úlcera e de hemorragia gastrointestinal.',source:'naproxeno'},
    ...['amlodipina-a','amlodipina-b'].map(id=>({pair:[id,'simvastatina'],severity:'Moderada',risk:'A amlodipina pode aumentar a exposição à sinvastatina, o que aumenta o risco de lesão muscular (miopatia).',source:'sinvastatina'}))
  ];
  const byId = id => catalogue.find(m => m.id===id);
  const regular = ['warfarina', 'ibuprofeno', 'amlodipina-a', 'amlodipina-b'].map(byId);
  const baseline = new Set(regular.map(m=>m.id));

  const severityOrder=['Grave','Moderada','Leve'];
  const sortedRules = selection => getRules(selection).sort((a,b)=>severityOrder.indexOf(a.severity)-severityOrder.indexOf(b.severity));
  const getRules = selection => rules.filter(r=>r.pair.every(id=>selection.has(id)));
  function groups(selection){
    const map = new Map();
    for(const m of catalogue.filter(m=>selection.has(m.id))){
      if(!map.has(m.active)) map.set(m.active,[]);
      map.get(m.active).push(m);
    }
    return [...map].filter(([,meds])=>meds.length>1);
  }

  return { catalogue, sources, byId, regular, baseline, sortedRules, groups };
})();
