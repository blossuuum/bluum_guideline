/* ===== CONFIGURATION : tout ce qui se modifie souvent est ici ===== */
window.SITE = {
  logo: 'assets/images/logo.png',
  linksUrl: ' https://blossuum.carrd.co/',               // bouton LINKS du menu
  refsheetMoreUrl: 'https://drive.google.com/drive/folders/1os90UBpVXgJajibHQyK5CUwzguJnKLYj?usp=drive_link',        // bouton SEE MORE
  nav: [                       // menu : ajouter / retirer une page ici
    { id: 'home',      label: 'Home',      href: 'index.html' },
    { id: 'guideline', label: 'Guideline', href: 'guideline.html' },
    { id: 'story',     label: 'Story',     href: 'story.html' }
  ],
  petals: {
    images: ['assets/petals/petal-1.png', 'assets/petals/petal-2.png', 'assets/petals/petal-3.png'],
    count: 28,                 // nombre de pétales à l'écran
    size: [18, 34],            // taille min / max (px)
    speed: [30, 70],           // vitesse de chute min / max (px/s)
    sway: [20, 50]             // amplitude du balancement (px)
  }
};
