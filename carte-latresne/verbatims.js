const clips = {
  college: {
    title:'Les retards en car',
    transcript:[
      '« Y a des retards, je suis déjà arrivée plusieurs fois en retard, 4 ou 5 fois je dirais. »',
      '« Depuis le début de l’année [septembre 2026] ? »',
      '« Ouais, depuis le début de l’année. »',
      '« À cause des embouteillages ? »',
      '« À cause des embouteillages, des fois on peut arriver vers 8 h 25, qui est l’heure du collège, mais du coup on a pas la récréation. »'
    ]
  },
  bourg: {
    title:'Bourg de Latresne : un trajet différent le matin et le soir',
    transcript:['« C’est simple, le matin je ne prends jamais le bourg de Latresne parce que c’est bouché de chez bouché à 8 h, donc je passe par le rond-point de la DGA [Aérocampus] et je fais le tour pour venir jusqu’ici. Et le soir, vu qu’il y a des travaux sur Camblanes, je passe par le bourg de Latresne. »']
  },
  liberation: {
    title:'Avenue de la Libération : le sens unique',
    transcript:['« Le problème de cette ville qui est en sens unique, parce que si c’est bouché là-bas [D10 direction Camblanes], ça remonte des fois jusqu’en haut de la côte. »']
  },
  '5dec': {
    title:'Un témoignage sur les retards de car',
    transcript:['« Des retards un petit peu, en effet oui, parce que par moments les matins, ça fait depuis que je suis au lycée que je prends, bon on va dire que ça fait presque cinq ans que je prends cette ligne, donc oui. »']
  },
  bouliac: {
    title:'Quand la rocade et les quais sont bouchés',
    transcript:['« Si la rocade est bouchée, si les quais sont bouchés, nous ben voilà, bah ça sera bouché ici au niveau de la nationale [rond-point de Bouliac]. »']
  }
};

const safe = value => String(value).replace(/[&<>"']/g, s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[s]);

export function renderVerbatims(keys) {
  return keys.map(key => {
    const clip = clips[key];
    return `<section class="verbatim-item">
      <h3>${safe(clip.title)}</h3>
      <audio controls controlslist="nodownload" preload="none" aria-label="Écouter : ${safe(clip.title)}" src="./assets/verbatims/${safe(key)}.mp3">Ce navigateur ne permet pas de lire l’audio.</audio>
      <div class="verbatim-transcript" aria-label="Retranscription">
        ${clip.transcript.map(row=>`<p>${safe(row)}</p>`).join('')}
      </div>
    </section>`;
  }).join('');
}
