import { counts } from './comptages.js?v=20261208-audit';

export const sectorNotes = {
  "aire": {
    "observation": "Au sud de Latresne, le parking se trouve au carrefour de la D113 et de la D10, près d’un arrêt de car. La piste cyclable passe plus au nord.",
    "diagnostic": "Le stationnement et la desserte sont déjà en place. Il manque une liaison cyclable continue avec la piste et un trajet plus lisible entre les places et l’arrêt.",
    "solution": "Conserver le parking, rendre l’entrée et l’accès au car plus lisibles, et installer des arceaux et un abri vélo. Étudier une liaison séparée de la départementale jusqu’à la piste existante.",
    "document": "https://docs.google.com/document/d/19BecpFYsCYi_CjSesUaM7pDBHv8j-1NTNW7cvcpOvjY/view",
    "diagnosticAnchor": "#heading=h.4pjk97460vc8",
    "solutionAnchor": "#heading=h.qi25u3q4mm0x"
  },
  "arcins": {
    "observation": `La D113 dessert le secteur des Augustins. Au rond-point, ${counts.arcins.flows[0][1]} passages de Bordeaux vers Latresne et ${counts.arcins.flows[1][1]} en sens inverse, sur 30 minutes par sens. L’horaire n’est pas renseigné.`,
    "diagnostic": "Le secteur est bien placé pour capter des trajets venant du nord. Le terrain envisagé est privé et non aménagé. Il reste à vérifier les accès au site, le raccordement vélo, la desserte en car et les contraintes de la parcelle.",
    "solution": "Vérifier avec le propriétaire et le gestionnaire de la D113 si une petite emprise peut accueillir du covoiturage et des vélos avec des accès sûrs. Comparer cette option au partage du parking de La Seleyre.",
    "document": "https://docs.google.com/document/d/1pMxxStmprGrII7nXZrg3OlbFVszfO2uowgSofQ7OlW0/view",
    "diagnosticAnchor": "#heading=h.6rt7fl6cvs1i",
    "solutionAnchor": "#heading=h.wea8us8frdzx"
  },
  "seleyre": {
    "observation": "Le rond-point se trouve sur la D10. La carte montre aussi l’arrêt La Seleyre de la ligne 481. Le secteur dispose d’un parking de commerces.",
    "diagnostic": "Le parking déjà aménagé pourrait accueillir un usage partagé. Il reste à mesurer les places disponibles et à vérifier le trajet à pied entre le parking et l’arrêt.",
    "solution": "Compter les places libres aux heures d’ouverture. Avec l’accord des propriétaires et des commerçants, tester quelques places de covoiturage et repérer un cheminement sûr vers l’arrêt.",
    "document": "https://docs.google.com/document/d/1xa2Ah-G-wJ3oPP5ucitjleQvH1kbT2BOUUTDJvFxHwM/view",
    "diagnosticAnchor": "#heading=h.bf0v0vqloi58",
    "solutionAnchor": "#heading=h.omakxicqicft"
  },
  "marie": {
    "observation": `Sur la D113, le matin (${counts.marieMatin.period}) : ${counts.marieMatin.flows[1][1]} passages de Latresne vers Bordeaux. Le soir, ${counts.marieSoir.flows[0][1]} vers l’aire et ${counts.marieSoir.flows[1][1]} dans l’autre sens (${counts.marieSoir.period}).`,
    "diagnostic": "Les comptages ponctuels donnent le sens des flux aux heures observées. Il manque des relevés des files d’attente, des traversées et des trajets qui traversent Latresne sans s’y arrêter.",
    "solution": "Répéter les comptages aux mêmes heures sur plusieurs jours et observer les traversées à pied et à vélo. Les résultats permettront de cibler les aménagements du rond-point et de la liaison vers le pôle sud.",
    "document": "https://docs.google.com/document/d/11kn7Txm_QLULrNSgtQS1Gvg55OkFDmTBwob2mzPpUuM/view",
    "diagnosticAnchor": "#heading=h.q74pwibxlkvt",
    "solutionAnchor": "#heading=h.ja26yvd9qlwe"
  }
};
