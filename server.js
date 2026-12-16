// Serveur de développement local : sert simplement les fichiers statiques.
// En production, l'appli est hébergée sur GitHub Pages (aucun backend).
const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname)));

app.listen(PORT, () => {
  console.log(`Sailinglish running on http://localhost:${PORT}`);
});
