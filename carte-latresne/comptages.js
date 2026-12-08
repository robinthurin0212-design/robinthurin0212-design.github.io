const number = new Intl.NumberFormat('fr-FR', {maximumFractionDigits: 1});
export const format = value => number.format(value);
export const fieldSource = 'https://docs.google.com/document/d/1mKi_tQ0IGwCIGhgpXHdRAqSZUUNJEs37YHNZQm_r36A/edit?tab=t.kuy39nxvto6j';
export const inseeLatresne = 'https://www.insee.fr/fr/statistiques/8996633?geo=COM-33234';
export const inseeGironde = 'https://www.insee.fr/fr/statistiques/8996633?geo=DEP-33';

// Raw movements and durations from « Retour terrain Latresne », tab « Comptage ».
// Do not fill missing times or turn a count of passages into unique vehicles.
export const counts = {
  arcins: {
    site:'Rond-point d’Arcins / ZI des Augustins', period:'30 min par sens · horaire non renseigné',
    flows:[['Bordeaux → Latresne',647],['Latresne → Bordeaux',457]]
  },
  arcinsChemin: {
    site:'Chemin d’Arcins · personnes', period:'Horaire et durée non renseignés', unit:'personnes',
    flows:[['En sortie de Latresne',62],['En entrée à Latresne',35]]
  },
  marieMatin: {
    site:'Rond-point Marie Blachère · matin', period:'8 h 15–8 h 45',
    flows:[['Latresne → Camblanes (vers l’aire)',75],['Latresne → Bordeaux',132],['Camblanes → Latresne',94]]
  },
  marieSoir: {
    site:'Marie Blachère ↔ aire de covoiturage · soir',
    // Créneau effectif confirmé par Robin ; l’onglet indiquait la plage 17 h 16–17 h 55.
    period:'17 h 25–17 h 55',
    flows:[['Marie Blachère → aire de covoiturage',625],['Aire de covoiturage → Marie Blachère',388]]
  },
  camblanes: {
    site:'D10 · aire de covoiturage, côté Camblanes', period:'17 h 30–18 h 30',
    flows:[['Vers Camblanes-et-Meynac',464],['En sortie de Camblanes-et-Meynac',263]]
  },
  latresne: {
    site:'D10 · aire de covoiturage, entrées et sorties de Latresne', period:'18 h–18 h 30',
    flows:[['Vers Latresne',252],['En sortie de Latresne',216]]
  },
  liaison: {
    site:'Liaison locale · 5 Décembre ↔ Marie Blachère', period:'18 h–18 h 30',
    flows:[['5 Décembre → Marie Blachère',188],['Marie Blachère → 5 Décembre',125]]
  },
  cenac: {
    site:'D240 · route de Cénac, rond-point d’Aérocampus',
    total:{period:'8 h 21–8 h 51',count:326,minutes:30},
    samples:[
      {label:'En entrée à Latresne',period:'8 h 40–8 h 45',count:60,minutes:5},
      {label:'En sortie de Latresne',period:'8 h 46–8 h 51',count:24,minutes:5}
    ]
  }
};

// Insee, RP 2023, ACT G2 (Latresne, Gironde) and ACT T4 (Latresne).
export const commuteModes = [
  ['Voiture, camion ou fourgonnette',83,70.2],
  ['Transports en commun',3.6,12.6],
  ['Vélo, y compris électrique',3.9,6.8],
  ['Marche, rollers ou patinette',1.7,4.4],
  ['Deux-roues motorisé',2.9,2],
  ['Pas de déplacement',5.1,4]
];
export const workplace = [['Dans la commune de résidence',19.5],['Dans une autre commune',80.5]];
export const sum = group => group.flows.reduce((total,[,n])=>total+n,0);
export const share = (group,n) => n*100/sum(group);
const link = `<p class="count-source"><a href="${fieldSource}" target="_blank" rel="noopener noreferrer">Relevés d’origine · Retour terrain Latresne, onglet Comptage</a></p>`;

function bars(rows, max, scaleLabel) {
  return `<div class="count-bars">${rows.map(({label, value, text})=>`
    <div class="count-bar-row"><div><span>${label}</span><strong>${text}</strong></div>
      <div class="count-rate" aria-hidden="true"><span style="width:${100*value/max}%"></span></div></div>`).join('')}
    <div class="count-axis" aria-hidden="true"><span>0</span><span>${scaleLabel}</span></div>
  </div>`;
}

function directionChart(group, {rawOnly=false}={}) {
  const max = rawOnly ? Math.ceil(Math.max(...group.flows.map(([,n])=>n))/100)*100 : 100;
  const rows = group.flows.map(([label,n])=>{
    const value = rawOnly ? n : share(group,n);
    return {label,value,text:rawOnly ? `${format(n)} passages` : `${format(n)} ${group.unit || 'passages'} · ${format(value)} %`};
  });
  return `<div class="count-group"><h4>${group.site}</h4>
    <p class="count-meta">${group.period}${rawOnly?'':` · ${format(sum(group))} ${group.unit || 'passages'} pour les mouvements relevés`}</p>
    ${bars(rows,max,rawOnly?`${format(max)} passages`:'100 %')}</div>`;
}

const {arcins,arcinsChemin,marieMatin,marieSoir,camblanes,latresne,liaison,cenac} = counts;
export const roadCounts = {
  d113: `<section class="road-chart"><h3>Passages relevés sur la D113</h3>
    ${directionChart(marieMatin)}
    ${directionChart(marieSoir)}
    <p class="count-method">Créneau de comptage du soir confirmé par l’équipe : 17 h 25–17 h 55 (30 min). Les relevés du matin et du soir ne suivent pas les mêmes trajets.</p>
    ${directionChart(arcins,{rawOnly:true})}
    <p class="count-method">Sans heure à Arcins, on ne peut pas savoir si les deux sens ont été relevés simultanément ni s’ils recoupent les autres relevés.</p>
    <details class="count-group"><summary>Relevé distinct sur le chemin d’Arcins</summary>${directionChart(arcinsChemin)}</details></section>${link}`,
  d10: `<section class="road-chart"><h3>Passages relevés à l’aire de covoiturage</h3>
    ${directionChart(camblanes)}${directionChart(latresne)}
    <p class="count-method">Les créneaux à l’aire se chevauchent de 18 h à 18 h 30. Ne pas additionner ces relevés : un même véhicule a pu être compté à plusieurs endroits. Aucun relevé à La Seleyre n’est documenté dans l’onglet Comptage.</p>
    <h3>Relevé distinct entre deux ronds-points</h3>${directionChart(liaison)}</section>${link}`,
  d240: `<section class="road-chart"><h3>${cenac.site}</h3>
    <p><strong>${cenac.total.count} voitures</strong> dans les deux sens de ${cenac.total.period} (${cenac.total.minutes} min), soit en moyenne ${format(cenac.total.count/cenac.total.minutes)} voitures/min.</p>
    <h3>Deux observations de cinq minutes</h3>${bars(cenac.samples.map(({label,period,count})=>({
      label:`${label} · ${period}`,value:count,text:`${count} voitures`
    })),60,'60 voitures')}
    <p class="count-method">Les sens sont observés sur deux créneaux différents. Ces résultats ne donnent pas la répartition des deux sens au même moment. Ces deux plages sont comprises dans celle du relevé de 30 minutes : ne pas ajouter leurs résultats aux 326 voitures.</p></section>${link}`
};
