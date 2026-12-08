const number = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 });
const countSource = '<p class="count-source"><a href="https://docs.google.com/document/d/1mKi_tQ0IGwCIGhgpXHdRAqSZUUNJEs37YHNZQm_r36A/edit?tab=t.kuy39nxvto6j" target="_blank" rel="noopener noreferrer">Source des relevés · Retour terrain Latresne</a></p>';

const pairedCounts = {
  d113: [
    { site: 'Rond-point d’Arcins / ZI des Augustins', period: '30 min, horaire non renseigné', minutes: 30,
      flows: [['Bordeaux → Latresne', 647], ['Latresne → Bordeaux', 457]] },
    { site: 'Marie Blachère ↔ aire de covoiturage', period: 'Soir · 30 min comptées entre 17 h 16 et 17 h 55', minutes: 30,
      flows: [['Vers l’aire de covoiturage', 625], ['Vers Marie Blachère', 388]] }
  ],
  d10: [
    { site: 'Aire de covoiturage · liaison avec Camblanes', period: 'Soir · 17 h 30–18 h 30', minutes: 60,
      flows: [['Vers Camblanes-et-Meynac', 464], ['Depuis Camblanes-et-Meynac', 263]] },
    { site: 'Aire de covoiturage · entrées et sorties de Latresne', period: 'Soir · 18 h–18 h 30', minutes: 30,
      flows: [['Vers Latresne', 252], ['En sortie de Latresne', 216]] },
    { site: 'Liaison locale · 5 Décembre ↔ Marie Blachère', period: 'Soir · 18 h–18 h 30', minutes: 30,
      flows: [['Vers Marie Blachère', 188], ['Vers le 5 Décembre', 125]] }
  ]
};

const cenacCounts = [
  { label: 'Deux sens réunis', period: 'Matin · 8 h 21–8 h 51', minutes: 30, count: 326 },
  { label: 'Vers Latresne', period: 'Matin · 8 h 40–8 h 45', minutes: 5, count: 60 },
  { label: 'En sortie de Latresne', period: 'Matin · 8 h 46–8 h 51', minutes: 5, count: 24 }
];

function format(value) {
  return number.format(value);
}

function approxRate(count, minutes) {
  return `≈ ${format(Math.round(count / minutes))} véh./min`;
}

function pairedChart(groups) {
  return `<section class="road-chart"><h3>Répartition des passages par sens</h3>${groups.map(({ site, period, minutes, flows }) => {
    const total = flows.reduce((sum, [, count]) => sum + count, 0);
    const [first, second] = flows.map(([label, count]) => ({ label, percent: 100 * count / total }));
    return `<div class="count-group"><h4>${site}</h4>
      <p class="count-meta">${period} · <strong>${format(total)} véhicules</strong> · ${approxRate(total, minutes)}</p>
      <div class="count-stack" style="--share:${first.percent}%" aria-hidden="true"><span></span><span></span></div>
      <ul class="count-legend">
        <li><span class="count-key"></span><span>${first.label}</span><strong>${format(first.percent)} %</strong></li>
        <li><span class="count-key"></span><span>${second.label}</span><strong>${format(second.percent)} %</strong></li>
      </ul></div>`;
  }).join('')}</section>`;
}

function rateChart(groups) {
  const scaleMax = Math.ceil(Math.max(...groups.map(({ count, minutes }) => count / minutes)));
  return `<section class="road-chart"><h3>Cadence moyenne observée</h3>
    <p class="count-meta">En véhicules par minute, sur une même échelle de 0 à ${scaleMax}.</p>
    ${groups.map(({ label, period, count, minutes }) => {
      const rate = count / minutes;
      return `<div class="count-group"><h4>${label}</h4>
        <p class="count-meta">${period} · <strong>${approxRate(count, minutes)}</strong></p>
        <div class="count-rate" aria-hidden="true"><span style="width:${100 * rate / scaleMax}%"></span></div></div>`;
    }).join('')}</section>`;
}

export const roadCounts = {
  d113: `<p>Les témoignages de terrain décrivent des bouchons vers Bordeaux le matin et des retours plus chargés de Bordeaux vers Latresne le soir. Les comptages ci-dessous donnent des repères sur des créneaux précis.</p>
    <p><strong>Le matin, à Marie Blachère.</strong> Entre 8 h 15 et 8 h 45, le mouvement de Latresne vers Bordeaux est le plus important des trois relevés. Il représente ${format(100 * 132 / (75 + 132 + 94))} % des ${format(75 + 132 + 94)} passages recensés pour ces mouvements.</p>
    <p><strong>Le soir, sur le tronçon sud.</strong> Pendant les 30 minutes observées entre 17 h 16 et 17 h 55, près de 62 % des passages vont de Marie Blachère vers l’aire de covoiturage. Le relevé ne précise pas d’où viennent ces véhicules au-delà du rond-point.</p>
    ${pairedChart(pairedCounts.d113)}
    <p class="count-method">Le relevé d’Arcins est à lire comme une observation ponctuelle, son horaire étant inconnu. On ne peut pas savoir s’il recoupe le relevé de Marie Blachère. Les deux secteurs peuvent être comparés, mais leur addition ne donne pas un nombre de véhicules différents.</p>
    <details class="count-group"><summary>Relevé sur le chemin d’Arcins</summary>
      <p class="count-meta">${format(62 + 35)} personnes recensées, dont ${format(100 * 62 / (62 + 35))} % en sortie de Latresne. La durée et l’heure du relevé ne sont pas précisées.</p>
    </details>${countSource}`,
  d10: `<p><strong>Trois relevés du soir.</strong> De 17 h 30 à 18 h 30, près de 64 % des passages du relevé côté Camblanes vont vers Camblanes. Entre 18 h et 18 h 30, le relevé sur les entrées et sorties de Latresne indique un écart plus faible, avec près de 54 % des passages vers Latresne.</p>
    ${pairedChart(pairedCounts.d10)}
    <p class="count-method">Les relevés à l’aire se chevauchent entre 18 h et 18 h 30. Le 5 Décembre et Marie Blachère sont observés sur ce même créneau. Un même véhicule a pu passer à plusieurs postes : on compare les flux par poste et par créneau. Ces relevés du soir ne renseignent pas la pointe du matin. La source ne donne aucun comptage à La Seleyre.</p>${countSource}`,
  d240: `<p><strong>Le matin, au rond-point d’Aérocampus.</strong> Sur la route de Cénac, ${format(cenacCounts[0].count)} voitures sont passées dans les deux sens entre 8 h 21 et 8 h 51, soit ${approxRate(cenacCounts[0].count, cenacCounts[0].minutes)}.</p>
    ${rateChart(cenacCounts)}
    <p class="count-method">Les deux relevés par sens couvrent des périodes successives de cinq minutes, à 8 h 40 et à 8 h 46. La cadence est donc comparable à titre indicatif, mais ces chiffres ne donnent pas la répartition des deux sens au même moment. Ces deux plages se situent dans le relevé de trente minutes. Les comptages du soir sur la D10 et la D113 décrivent d’autres conditions de circulation.</p>${countSource}`
};
