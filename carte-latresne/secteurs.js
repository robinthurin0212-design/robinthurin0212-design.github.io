import { counts } from './comptages.js?v=20261208-poles';

export const sectorNotes = {
  aire: {
    observation: 'Au sud, près du carrefour D113–D10, le parking, l’arrêt de car et les arceaux donnent déjà une base pour changer de mode.',
    diagnostic: 'L’aire dessert l’entrée sud, mais ne couvre pas les arrivées du nord. L’accès à l’arrêt et la continuité avec la piste cyclable restent à améliorer.',
    solution: 'Conserver le parking et son accès, rendre le pôle visible par une arche et une signalétique, améliorer le stationnement vélo et étudier une liaison séparée vers la piste. La stratégie repose sur un pôle sud et un seul pôle nord : La Seleyre ou Arcins.'
  },
  arcins: {
    observation: `Au rond-point des Augustins, le relevé indique ${counts.arcins.flows[0][1]} passages de Bordeaux vers Latresne et ${counts.arcins.flows[1][1]} en sens inverse, sur 30 minutes par sens. L’horaire est inconnu.`,
    diagnostic: 'Le terrain non artificialisé est proche de la D113. Le foncier, l’inondabilité et les accès à la piste et au car doivent être vérifiés ; les comptages ne mesurent pas la demande de covoiturage.',
    solution: 'Étudier un pôle compact sur la D113, avec quelques places, des arceaux et un raccordement sûr à la piste et au car. C’est l’alternative à La Seleyre pour compléter le pôle sud, pas un deuxième pôle au nord.'
  },
  seleyre: {
    observation: 'Près du rond-point de la D10, le parking des commerces (secteur de Stop Fruit 33) est déjà aménagé. L’arrêt La Seleyre est desservi par la ligne 481.',
    diagnostic: 'Le site permettrait de réutiliser un parking, mais sa capacité libre et le cheminement jusqu’à l’arrêt restent à vérifier. Il n’y a pas de comptage routier documenté à La Seleyre.',
    solution: 'Tester en priorité quelques places partagées si les commerces et le propriétaire sont d’accord et si l’accès à l’arrêt est sûr. Sinon, étudier Arcins. Les deux options répondent au même besoin : compléter le pôle sud par un seul pôle nord.'
  },
  marie: {
    observation: `Le matin (${counts.marieMatin.period}), ${counts.marieMatin.flows[1][1]} passages sont relevés de Latresne vers Bordeaux. Le soir (${counts.marieSoir.period}), ${counts.marieSoir.flows[0][1]} passages vont vers l’aire et ${counts.marieSoir.flows[1][1]} dans l’autre sens.`,
    diagnostic: 'Ces comptages ponctuels ne mesurent ni les files ni la part du transit, et un passage vers l’aire n’est pas une entrée au parking. Ce rond-point est présenté en diagnostic seul.'
  }
};
const documents = {
  "aire": {
    "diagnostic": "https://docs.google.com/document/d/19BecpFYsCYi_CjSesUaM7pDBHv8j-1NTNW7cvcpOvjY/edit?tab=t.0",
    "solution": "https://docs.google.com/document/d/19BecpFYsCYi_CjSesUaM7pDBHv8j-1NTNW7cvcpOvjY/edit?tab=t.13vj83ra5l4r"
  },
  "arcins": {
    "diagnostic": "https://docs.google.com/document/d/1pMxxStmprGrII7nXZrg3OlbFVszfO2uowgSofQ7OlW0/edit?tab=t.0",
    "solution": "https://docs.google.com/document/d/1pMxxStmprGrII7nXZrg3OlbFVszfO2uowgSofQ7OlW0/edit?tab=t.aiz6latlgzoa"
  },
  "seleyre": {
    "diagnostic": "https://docs.google.com/document/d/1xa2Ah-G-wJ3oPP5ucitjleQvH1kbT2BOUUTDJvFxHwM/edit?tab=t.0",
    "solution": "https://docs.google.com/document/d/1xa2Ah-G-wJ3oPP5ucitjleQvH1kbT2BOUUTDJvFxHwM/edit?tab=t.fgip6iwtrsiy"
  },
  "marie": {
    "diagnostic": "https://docs.google.com/document/d/11kn7Txm_QLULrNSgtQS1Gvg55OkFDmTBwob2mzPpUuM/edit?tab=t.0"
  }
};
for (const [site, links] of Object.entries(documents)) sectorNotes[site].documents = links;
