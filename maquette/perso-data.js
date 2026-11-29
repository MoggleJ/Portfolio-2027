// Contenu de la page personnelle (perso.html), ouverte en tirant le drapeau de la planète.
// todo: true = texte ou visuel à fournir par Jade. Au sprint 3, ce fichier rejoindra content/ (FR et EN).
window.PERSO = {
  intro: "Vous avez tiré le drapeau. Voici ce qui m'occupe en dehors du travail : les voyages, les photos, les livres et les petits montages électroniques.",
  // pays visités : lat et lon placent le repère sur le globe ASCII
  trips: [
    { name: "France", where: "Le Mans, ma base", lat: 48.0, lon: 0.2, note: "Là où tout a commencé, et où se fait l'alternance." },
    { name: "Destination à compléter", todo: true },
    { name: "Destination à compléter", todo: true },
  ],
  // carnet photo : src vide = emplacement « photo à venir » avec un paysage ASCII
  photos: [
    { src: "", caption: "Photo de voyage à venir", scene: "mountains", todo: true },
    { src: "", caption: "Photo de voyage à venir", scene: "sea", todo: true },
    { src: "", caption: "Photo de voyage à venir", scene: "city", todo: true },
    { src: "", caption: "Photo de voyage à venir", scene: "sea", todo: true },
    { src: "", caption: "Photo de voyage à venir", scene: "mountains", todo: true },
    { src: "", caption: "Photo de voyage à venir", scene: "city", todo: true },
  ],
  books: {
    text: "Romans et essais : une curiosité qui nourrit aussi la veille technique.",
    list: [
      { title: "Titre à compléter", todo: true },
      { title: "Titre à compléter", todo: true },
      { title: "Titre à compléter", todo: true },
      { title: "Titre à compléter", todo: true },
    ],
  },
  manga: {
    text: "Des récits au long cours, de One Piece aux classiques de l'animation.",
    favorite: "One Piece",
    list: [{ title: "Autres coups de cœur à compléter", todo: true }],
  },
  maker: {
    text: "Consoles portables, petits robots et impression 3D, hors du cadre scolaire.",
    link: { label: "Voir la console portable", href: "https://github.com/MoggleJ/Console_SpaceInvidersVersion" },
  },
  childhood: {
    text: "Les dessins animés et les contes, avec une place à part pour La Petite Fille aux allumettes d'Andersen.",
    list: [{ title: "Dessins animés préférés à compléter", todo: true }],
  },
};
