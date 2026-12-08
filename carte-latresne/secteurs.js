import { counts, sum } from './comptages.js?v=20261208-seleyre-acces';

export const sectorNotes = {
  aire: {
    observation: `À l’entrée sud, le parking, le car et les arceaux sont déjà présents. Au niveau du rond-point, côté Camblanes sur la D10 : ${sum(counts.camblanes)} passages en une heure.`,
    diagnostic: 'L’aire dessert l’entrée sud, mais ne couvre pas les arrivées du nord. L’accès à l’arrêt et la continuité avec la piste cyclable restent à améliorer.',
    solution: 'Conserver le parking et son accès, rendre le pôle visible par une arche et une signalétique, améliorer le stationnement vélo et étudier une liaison séparée vers la piste. La stratégie repose sur un pôle sud et un seul pôle nord : La Seleyre ou Arcins.'
  },
  arcins: {
    observation: `À l’entrée nord sur la D113, ${counts.arcins.flows[0][1]} passages de Bordeaux vers Latresne en 30 minutes au rond-point des Augustins.`,
    diagnostic: 'Le terrain repéré près du rond-point est privé et non artificialisé. La piste longe la Garonne, mais la proximité des axes ne suffit pas à garantir une correspondance facile.',
    solution: 'Étudier un pôle compact sur la D113, avec quelques places, des arceaux et un raccordement sûr à la piste et au car. C’est l’alternative à La Seleyre pour compléter le pôle sud, pas un deuxième pôle au nord.'
  },
  seleyre: {
    observation: `Au rond-point de La Seleyre sur la D10, ${sum(counts.seleyre)} passages en entrée et en sortie de Latresne ont été relevés en 30 minutes. À proximité, le parking des commerces (secteur de Stop Fruit 33) est déjà aménagé et l’arrêt La Seleyre est desservi par la ligne 481.`,
    diagnostic: 'Le parking dessert déjà les commerces. Une ligne de désir, tracée par les passages à pied, relie le rond-point à l’arrêt de car situé au sud. La disponibilité des places du parking n’est pas établie.',
    solution: 'Tester en priorité quelques places partagées si les commerces et le propriétaire sont d’accord et si l’accès à l’arrêt est sûr. Sinon, étudier Arcins. Les deux options répondent au même besoin : compléter le pôle sud par un seul pôle nord.'
  },
  marie: {
    observation: 'Sur la D113, le rond-point relie le trajet vers l’aire de covoiturage et la liaison locale avec le 5 Décembre.',
    diagnostic: 'Sur le terrain, les bouchons et la circulation rapide vers le sud compliquent le passage des cyclistes.'
  }
};
const documents = {
  "aire": {
    "diagnostic": "https://docs.google.com/document/d/19BecpFYsCYi_CjSesUaM7pDBHv8j-1NTNW7cvcpOvjY/edit?tab=t.0",
    "solution": "https://docs.google.com/document/d/1t1pL2t-FQG0m3zJpVriGhdVsr2HWYmhnUqTqJ3mEXFA/edit?tab=t.0"
  },
  "arcins": {
    "diagnostic": "https://docs.google.com/document/d/1pMxxStmprGrII7nXZrg3OlbFVszfO2uowgSofQ7OlW0/edit?tab=t.0",
    "solution": "https://docs.google.com/document/d/1t1pL2t-FQG0m3zJpVriGhdVsr2HWYmhnUqTqJ3mEXFA/edit?tab=t.15aeipy943ph"
  },
  "seleyre": {
    "diagnostic": "https://docs.google.com/document/d/1xa2Ah-G-wJ3oPP5ucitjleQvH1kbT2BOUUTDJvFxHwM/edit?tab=t.0",
    "solution": "https://docs.google.com/document/d/1t1pL2t-FQG0m3zJpVriGhdVsr2HWYmhnUqTqJ3mEXFA/edit?tab=t.15aeipy943ph"
  },
  "marie": {
    "diagnostic": "https://docs.google.com/document/d/11kn7Txm_QLULrNSgtQS1Gvg55OkFDmTBwob2mzPpUuM/edit?tab=t.0"
  }
};
for (const [site, links] of Object.entries(documents)) sectorNotes[site].documents = links;
