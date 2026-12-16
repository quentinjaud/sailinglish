// ===================== DATA =====================
const DATA = [
  // --- LE BATEAU : Parties ---
  { fr: "La proue / l'avant", en: "Bow", cat: "boat", hint: "La partie avant du bateau", confusers: ["Stern", "Transom"] },
  { fr: "La poupe / l'arrière", en: "Stern", cat: "boat", hint: "La partie arrière", confusers: ["Bow", "Transom"] },
  { fr: "Bâbord", en: "Port", cat: "boat", hint: "Le côté gauche (en regardant vers l'avant)", confusers: ["Starboard", "Harbour / Port"] },
  { fr: "Tribord", en: "Starboard", cat: "boat", hint: "Le côté droit", confusers: ["Port", "Starboard tack"] },
  { fr: "La barre", en: "Helm / Tiller", cat: "boat", hint: "Ce qui permet de diriger", confusers: ["Rudder", "Helmsman"] },
  { fr: "Le gouvernail", en: "Rudder", cat: "boat", hint: "La pale immergée sous la barre", confusers: ["Helm / Tiller", "Keel"] },
  { fr: "La bôme", en: "Boom", cat: "boat", hint: "L'espar horizontal en bas de la grand-voile", confusers: ["Mast", "Vang / Kicking strap"] },
  { fr: "Le mât", en: "Mast", cat: "boat", hint: "Le poteau vertical qui porte les voiles", confusers: ["Boom", "Shroud"] },
  { fr: "La quille", en: "Keel", cat: "boat", hint: "L'aileron sous la coque", confusers: ["Centreboard / Daggerboard", "Rudder", "Bilge"] },
  { fr: "La coque", en: "Hull", cat: "boat", hint: "Le corps du bateau", confusers: ["Deck", "Bilge", "Planking / Topsides"] },
  { fr: "La dérive", en: "Centreboard / Daggerboard", cat: "boat", hint: "Plan anti-dérive rétractable", confusers: ["Keel", "Rudder"] },
  { fr: "Le cockpit", en: "Cockpit", cat: "boat", hint: "L'espace où se tient l'équipage", confusers: ["Deck", "Saloon"] },
  { fr: "Le pont", en: "Deck", cat: "boat", hint: "La surface supérieure du bateau", confusers: ["Hull", "Cockpit", "Freeboard"] },
  { fr: "Le tableau arrière", en: "Transom", cat: "boat", hint: "Surface plate à l'arrière", confusers: ["Stern", "Hull"] },
  { fr: "Les fonds", en: "Bilge", cat: "boat", hint: "Le fond intérieur de la coque", confusers: ["Hull", "Keel", "Draft / Draught"] },
  { fr: "Le bordé", en: "Planking / Topsides", cat: "boat", hint: "Revêtement extérieur de la coque", confusers: ["Hull", "Freeboard", "Deck"] },
  { fr: "La ligne de flottaison", en: "Waterline", cat: "boat", hint: "Limite eau/air sur la coque", confusers: ["Freeboard", "Draft / Draught"] },
  { fr: "Le franc-bord", en: "Freeboard", cat: "boat", hint: "Hauteur entre l'eau et le pont", confusers: ["Waterline", "Draft / Draught", "Deck"] },
  { fr: "Le tirant d'eau", en: "Draft / Draught", cat: "boat", hint: "Profondeur sous l'eau", confusers: ["Freeboard", "Waterline", "Keel"] },

  // --- LE BATEAU : Gréement ---
  { fr: "Le hauban", en: "Shroud", cat: "rigging", hint: "Câble latéral tenant le mât", confusers: ["Forestay", "Backstay"] },
  { fr: "L'étai", en: "Forestay", cat: "rigging", hint: "Câble avant tenant le mât", confusers: ["Backstay", "Shroud"] },
  { fr: "Le pataras", en: "Backstay", cat: "rigging", hint: "Câble arrière tenant le mât", confusers: ["Forestay", "Shroud"] },
  { fr: "La drisse", en: "Halyard", cat: "rigging", hint: "Cordage pour hisser une voile", confusers: ["Sheet", "Vang / Kicking strap"] },
  { fr: "L'écoute", en: "Sheet", cat: "rigging", hint: "Cordage pour régler l'angle de la voile", confusers: ["Halyard", "Traveller"] },
  { fr: "Le taquet", en: "Cleat", cat: "rigging", hint: "Pièce pour bloquer un cordage", confusers: ["Winch", "Block / Pulley", "Shackle"] },
  { fr: "Le winch", en: "Winch", cat: "rigging", hint: "Treuil pour reprendre un cordage", confusers: ["Cleat", "Block / Pulley"] },
  { fr: "La poulie", en: "Block / Pulley", cat: "rigging", hint: "Roue pour guider un cordage", confusers: ["Winch", "Shackle"] },
  { fr: "La grand-voile", en: "Mainsail", cat: "rigging", hint: "La voile principale, sur le mât", confusers: ["Jib / Genoa", "Spinnaker"] },
  { fr: "Le foc / génois", en: "Jib / Genoa", cat: "rigging", hint: "Voile d'avant", confusers: ["Mainsail", "Spinnaker"] },
  { fr: "Le spi / spinnaker", en: "Spinnaker", cat: "rigging", hint: "Grande voile légère pour le vent arrière", confusers: ["Jib / Genoa", "Mainsail"] },
  { fr: "Le hale-bas", en: "Vang / Kicking strap", cat: "rigging", hint: "Maintient la bôme vers le bas", confusers: ["Cunningham", "Halyard", "Boom"] },
  { fr: "Le cunningham", en: "Cunningham", cat: "rigging", hint: "Tension du guindant de la grand-voile", confusers: ["Vang / Kicking strap", "Luff"] },
  { fr: "Le guindant", en: "Luff", cat: "rigging", hint: "Bord d'attaque de la voile", confusers: ["Leech", "Foot"] },
  { fr: "La chute", en: "Leech", cat: "rigging", hint: "Bord de fuite de la voile", confusers: ["Luff", "Foot"] },
  { fr: "Le bordure", en: "Foot", cat: "rigging", hint: "Bord inférieur de la voile", confusers: ["Luff", "Leech"] },
  { fr: "Le point d'écoute", en: "Clew", cat: "rigging", hint: "Coin arrière-bas de la voile", confusers: ["Tack", "Head"] },
  { fr: "Le point d'amure", en: "Tack", cat: "rigging", hint: "Coin avant-bas de la voile", confusers: ["Clew", "Head", "Tacking"] },
  { fr: "Le point de drisse", en: "Head", cat: "rigging", hint: "Coin supérieur de la voile", confusers: ["Clew", "Tack"] },
  { fr: "La latte", en: "Batten", cat: "rigging", hint: "Raidisseur inséré dans la voile", confusers: ["Cunningham", "Leech"] },
  { fr: "Le chariot d'écoute", en: "Traveller", cat: "rigging", hint: "Rail de réglage de l'écoute de GV", confusers: ["Sheet", "Cleat"] },
  { fr: "La manille", en: "Shackle", cat: "rigging", hint: "Pièce en U pour connecter", confusers: ["Snap shackle", "Cleat"] },
  { fr: "Le mousqueton", en: "Snap shackle", cat: "rigging", hint: "Manille à ouverture rapide", confusers: ["Shackle", "Block / Pulley"] },

  // --- ALLURES & NAVIGATION ---
  { fr: "Au près / près serré", en: "Close-hauled", cat: "sailing", hint: "Navigation au plus près du vent", confusers: ["Close reach", "Beam reach", "Beating / Working to windward"] },
  { fr: "Au bon plein", en: "Close reach", cat: "sailing", hint: "Entre le près et le travers", confusers: ["Close-hauled", "Beam reach", "Broad reach"] },
  { fr: "Au travers", en: "Beam reach", cat: "sailing", hint: "Vent perpendiculaire au bateau", confusers: ["Close reach", "Broad reach"] },
  { fr: "Au largue", en: "Broad reach", cat: "sailing", hint: "Vent 3/4 arrière", confusers: ["Beam reach", "Running / Downwind", "Close reach"] },
  { fr: "Vent arrière / portant", en: "Running / Downwind", cat: "sailing", hint: "Vent venant de l'arrière", confusers: ["Broad reach", "Head to wind / In irons"] },
  { fr: "Face au vent / bout au vent", en: "Head to wind / In irons", cat: "sailing", hint: "Le bateau fait face au vent", confusers: ["Close-hauled", "Running / Downwind", "Windward"] },
  { fr: "Au vent", en: "Windward", cat: "sailing", hint: "Du côté d'où vient le vent", confusers: ["Leeward", "Head to wind / In irons"] },
  { fr: "Sous le vent", en: "Leeward", cat: "sailing", hint: "Du côté opposé au vent", confusers: ["Windward", "To drift / Leeway"] },
  { fr: "Tribord amures", en: "Starboard tack", cat: "sailing", hint: "Vent vient de tribord", confusers: ["Port tack", "Starboard"] },
  { fr: "Bâbord amures", en: "Port tack", cat: "sailing", hint: "Vent vient de bâbord", confusers: ["Starboard tack", "Port"] },
  { fr: "Remonter au vent", en: "Beating / Working to windward", cat: "sailing", hint: "Progresser face au vent en zigzag", confusers: ["Close-hauled", "Tacking", "Windward"] },
  { fr: "Faire route", en: "Making way", cat: "sailing", hint: "Avancer, avoir de l'erre", confusers: ["Way / Headway", "Heading / Course"] },
  { fr: "L'erre", en: "Way / Headway", cat: "sailing", hint: "Vitesse résiduelle du bateau", confusers: ["Making way", "To drift / Leeway"] },
  { fr: "Dériver", en: "To drift / Leeway", cat: "sailing", hint: "Se déplacer latéralement sous le vent", confusers: ["Leeward", "Way / Headway", "Centreboard / Daggerboard"] },

  // --- MANŒUVRES ---
  { fr: "Virement de bord", en: "Tacking", cat: "manoeuvres", hint: "Passer le nez du bateau face au vent", confusers: ["Jibing / Gybing", "Heading up / Luffing"] },
  { fr: "Empannage", en: "Jibing / Gybing", cat: "manoeuvres", hint: "Passer l'arrière du bateau dans le vent", confusers: ["Tacking", "Bearing away"] },
  { fr: "Mettre à la cape", en: "Heaving to", cat: "manoeuvres", hint: "Position d'attente, voiles contre", confusers: ["Reefing", "Head to wind / In irons"] },
  { fr: "Prendre un ris", en: "Reefing", cat: "manoeuvres", hint: "Réduire la surface de voile", confusers: ["Lowering / Dropping sails", "Heaving to"] },
  { fr: "Hisser les voiles", en: "Hoisting sails", cat: "manoeuvres", hint: "Monter les voiles", confusers: ["Lowering / Dropping sails", "Halyard"] },
  { fr: "Affaler / descendre les voiles", en: "Lowering / Dropping sails", cat: "manoeuvres", hint: "Descendre les voiles", confusers: ["Hoisting sails", "Reefing"] },
  { fr: "Lofer", en: "Heading up / Luffing", cat: "manoeuvres", hint: "Tourner vers le vent", confusers: ["Bearing away", "Tacking", "Luff"] },
  { fr: "Abattre", en: "Bearing away", cat: "manoeuvres", hint: "Tourner en s'éloignant du vent", confusers: ["Heading up / Luffing", "Jibing / Gybing"] },
  { fr: "Chavirer", en: "Capsizing", cat: "manoeuvres", hint: "Le bateau se retourne", confusers: ["To capsize (dinghy)", "To run aground"] },
  { fr: "Dessaler", en: "To capsize (dinghy)", cat: "manoeuvres", hint: "Chavirer en dériveur", confusers: ["Capsizing", "To run aground"] },
  { fr: "Accoster / s'amarrer", en: "Mooring / Docking", cat: "manoeuvres", hint: "Se mettre à quai", confusers: ["To cast off / To get underway", "To anchor"] },
  { fr: "Appareiller", en: "To cast off / To get underway", cat: "manoeuvres", hint: "Quitter le quai, partir", confusers: ["Mooring / Docking", "Making way"] },
  { fr: "Remorquer", en: "To tow", cat: "manoeuvres", hint: "Tirer un bateau derrière soi", confusers: ["To cast off / To get underway", "Mooring / Docking"] },
  { fr: "Échouer", en: "To run aground", cat: "manoeuvres", hint: "Toucher le fond", confusers: ["To refloat / To get off", "Capsizing"] },
  { fr: "Déséchouer", en: "To refloat / To get off", cat: "manoeuvres", hint: "Se remettre à flot après échouage", confusers: ["To run aground", "To tow"] },

  // --- NŒUDS ---
  { fr: "Nœud de chaise", en: "Bowline", cat: "knots", hint: "Boucle qui ne se serre pas" },
  { fr: "Nœud de taquet", en: "Cleat hitch", cat: "knots", hint: "Pour amarrer sur un taquet" },
  { fr: "Nœud de huit", en: "Figure-eight knot", cat: "knots", hint: "Nœud d'arrêt en bout de cordage" },
  { fr: "Nœud de cabestan", en: "Clove hitch", cat: "knots", hint: "Pour s'attacher à un poteau" },
  { fr: "Nœud plat", en: "Reef knot / Square knot", cat: "knots", hint: "Pour relier deux bouts de même diamètre" },
  { fr: "Tour mort et deux demi-clefs", en: "Round turn and two half hitches", cat: "knots", hint: "Amarrage solide à un anneau" },
  { fr: "Nœud de laguis", en: "Slipped reef knot", cat: "knots", hint: "Nœud plat facile à défaire" },

  // --- MÉTÉO & MER ---
  { fr: "Le vent", en: "Wind", cat: "weather", confusers: ["Breeze", "Gust"] },
  { fr: "La rafale", en: "Gust", cat: "weather", hint: "Renforcement brusque du vent", confusers: ["Squall", "Breeze", "Lull"] },
  { fr: "Le courant", en: "Current", cat: "weather", confusers: ["Tide", "Tidal stream / Tidal current"] },
  { fr: "La marée", en: "Tide", cat: "weather", confusers: ["Current", "Tidal range", "Swell"] },
  { fr: "La houle", en: "Swell", cat: "weather", confusers: ["Rough sea", "Tide"] },
  { fr: "La brise", en: "Breeze", cat: "weather", hint: "Vent léger", confusers: ["Gust", "Lull", "Wind"] },
  { fr: "Le grain", en: "Squall", cat: "weather", hint: "Coup de vent bref et violent", confusers: ["Gust", "Gale", "Storm"] },
  { fr: "Coup de vent", en: "Gale", cat: "weather", hint: "Vent fort (force 8)", confusers: ["Storm", "Squall", "Gust"] },
  { fr: "Tempête", en: "Storm", cat: "weather", hint: "Vent très fort (force 10)", confusers: ["Gale", "Squall"] },
  { fr: "La brume / le brouillard", en: "Mist / Fog", cat: "weather" },
  { fr: "L'accalmie", en: "Lull", cat: "weather", hint: "Période de vent faible entre deux rafales", confusers: ["Breeze", "Gust", "Calm sea"] },
  { fr: "Vent de terre", en: "Offshore wind", cat: "weather", hint: "Souffle de la terre vers la mer", confusers: ["Onshore wind"] },
  { fr: "Vent du large", en: "Onshore wind", cat: "weather", hint: "Souffle de la mer vers la terre", confusers: ["Offshore wind"] },
  { fr: "Le baromètre", en: "Barometer", cat: "weather" },
  { fr: "Marée haute / pleine mer", en: "High tide / High water", cat: "weather", confusers: ["Low tide / Low water", "Tidal range"] },
  { fr: "Marée basse / basse mer", en: "Low tide / Low water", cat: "weather", confusers: ["High tide / High water", "Tidal range"] },
  { fr: "Le marnage", en: "Tidal range", cat: "weather", hint: "Différence entre haute et basse mer", confusers: ["Tide", "Tidal stream / Tidal current"] },
  { fr: "Le courant de marée", en: "Tidal stream / Tidal current", cat: "weather", confusers: ["Current", "Tidal range", "Tide"] },
  { fr: "Mer agitée", en: "Rough sea", cat: "weather", confusers: ["Calm sea", "Swell", "Gale"] },
  { fr: "Mer calme", en: "Calm sea", cat: "weather", confusers: ["Rough sea", "Lull"] },
  { fr: "L'échelle de Beaufort", en: "Beaufort scale", cat: "weather", hint: "Échelle de force du vent" },

  // --- PORT & MOUILLAGE ---
  { fr: "Le port", en: "Harbour / Port", cat: "port", confusers: ["Marina", "Port"] },
  { fr: "Le quai", en: "Quay / Dock", cat: "port", confusers: ["Pontoon / Jetty", "Slipway / Boat ramp"] },
  { fr: "Le ponton", en: "Pontoon / Jetty", cat: "port", confusers: ["Quay / Dock", "Slipway / Boat ramp"] },
  { fr: "L'ancre", en: "Anchor", cat: "port", confusers: ["Anchor chain", "Anchorage", "To anchor"] },
  { fr: "Mouiller", en: "To anchor", cat: "port", hint: "Jeter l'ancre", confusers: ["Anchor", "Anchorage", "Mooring / Docking"] },
  { fr: "Le mouillage", en: "Anchorage", cat: "port", hint: "Zone où l'on mouille", confusers: ["To anchor", "Marina", "Harbour / Port"] },
  { fr: "La chaîne d'ancre", en: "Anchor chain", cat: "port", confusers: ["Anchor", "Mooring line"] },
  { fr: "L'amarre", en: "Mooring line", cat: "port", hint: "Cordage d'amarrage", confusers: ["Anchor chain", "Sheet", "Mooring buoy"] },
  { fr: "Le bollard / la bitte", en: "Bollard", cat: "port", hint: "Poteau d'amarrage sur le quai", confusers: ["Cleat", "Fender"] },
  { fr: "La bouée", en: "Buoy", cat: "port", confusers: ["Mooring buoy", "Lifebuoy / Life ring", "Beacon / Mark"] },
  { fr: "La bouée de corps-mort", en: "Mooring buoy", cat: "port", confusers: ["Buoy", "Lifebuoy / Life ring"] },
  { fr: "Le pare-battage", en: "Fender", cat: "port", hint: "Protection entre bateau et quai", confusers: ["Bollard", "Buoy"] },
  { fr: "La capitainerie", en: "Harbour master's office", cat: "port" },
  { fr: "La cale de mise à l'eau", en: "Slipway / Boat ramp", cat: "port", confusers: ["Quay / Dock", "Pontoon / Jetty"] },
  { fr: "La marina", en: "Marina", cat: "port", confusers: ["Harbour / Port", "Anchorage"] },
  { fr: "L'écluse", en: "Lock", cat: "port", hint: "Sas pour changer de niveau d'eau" },

  // --- SÉCURITÉ ---
  { fr: "Le gilet de sauvetage", en: "Life jacket / Life vest", cat: "safety", confusers: ["Lifebuoy / Life ring", "Life raft", "Safety harness"] },
  { fr: "Homme à la mer", en: "Man overboard (MOB)", cat: "safety", confusers: ["Mayday", "Pan-pan"] },
  { fr: "La bouée couronne", en: "Lifebuoy / Life ring", cat: "safety", confusers: ["Life jacket / Life vest", "Life raft", "Buoy"] },
  { fr: "Le radeau de survie", en: "Life raft", cat: "safety", confusers: ["Lifebuoy / Life ring", "Life jacket / Life vest"] },
  { fr: "La fusée de détresse", en: "Distress flare", cat: "safety", confusers: ["Handheld flare", "Smoke signal"] },
  { fr: "Le feu à main", en: "Handheld flare", cat: "safety", confusers: ["Distress flare", "Smoke signal"] },
  { fr: "Le fumigène", en: "Smoke signal", cat: "safety", confusers: ["Distress flare", "Handheld flare"] },
  { fr: "La VHF", en: "VHF radio", cat: "safety", confusers: ["Mayday", "Pan-pan"] },
  { fr: "Mayday", en: "Mayday", cat: "safety", hint: "Appel de détresse vital", confusers: ["Pan-pan", "Man overboard (MOB)"] },
  { fr: "Pan-pan", en: "Pan-pan", cat: "safety", hint: "Appel d'urgence non vital", confusers: ["Mayday", "Man overboard (MOB)"] },
  { fr: "Le harnais", en: "Safety harness", cat: "safety", confusers: ["Life jacket / Life vest", "Jackline / Safety line"] },
  { fr: "La ligne de vie", en: "Jackline / Safety line", cat: "safety", confusers: ["Safety harness", "Mooring line"] },
  { fr: "Le coupe-circuit", en: "Kill cord / Kill switch", cat: "safety", hint: "Arrêt moteur d'urgence" },
  { fr: "Écoper", en: "To bail out", cat: "safety", hint: "Vider l'eau du bateau", confusers: ["Leak", "Bilge"] },
  { fr: "La voie d'eau", en: "Leak", cat: "safety", hint: "Entrée d'eau dans la coque", confusers: ["To bail out", "Bilge"] },

  // --- VIE À BORD ---
  { fr: "L'équipage", en: "Crew", cat: "life" },
  { fr: "Le skipper / chef de bord", en: "Skipper", cat: "life" },
  { fr: "L'équipier", en: "Crew member", cat: "life" },
  { fr: "Le barreur", en: "Helmsman", cat: "life" },
  { fr: "Le quart", en: "Watch", cat: "life", hint: "Période de veille en navigation" },
  { fr: "La cambuse", en: "Galley stores", cat: "life", hint: "Provisions de bord" },
  { fr: "La cuisine / le carré cuisine", en: "Galley", cat: "life", hint: "La cuisine du bateau" },
  { fr: "Le carré", en: "Saloon", cat: "life", hint: "Pièce à vivre du bateau" },
  { fr: "La couchette", en: "Berth / Bunk", cat: "life", hint: "Le lit du bateau" },
  { fr: "Le mal de mer", en: "Seasickness", cat: "life" },
  { fr: "Tribordais", en: "Starboard watch", cat: "life", hint: "L'équipe de quart tribord" },
  { fr: "Bâbordais", en: "Port watch", cat: "life", hint: "L'équipe de quart bâbord" },
  { fr: "Les cabinets / les toilettes", en: "Head", cat: "life", hint: "Les toilettes du bateau" },
  { fr: "Le mouillé", en: "Wet locker", cat: "life", hint: "Casier pour les vêtements mouillés" },

  // --- NAVIGATION ---
  { fr: "La carte marine", en: "Chart", cat: "navigation" },
  { fr: "Le compas", en: "Compass", cat: "navigation" },
  { fr: "Le cap", en: "Heading / Course", cat: "navigation" },
  { fr: "Le relèvement", en: "Bearing", cat: "navigation", hint: "Angle vers un point de référence" },
  { fr: "Le loch", en: "Log", cat: "navigation", hint: "Instrument mesurant la vitesse/distance" },
  { fr: "Le sondeur", en: "Depth sounder / Echo sounder", cat: "navigation" },
  { fr: "Le GPS", en: "GPS", cat: "navigation" },
  { fr: "La latitude", en: "Latitude", cat: "navigation" },
  { fr: "La longitude", en: "Longitude", cat: "navigation" },
  { fr: "Le nœud (vitesse)", en: "Knot", cat: "navigation", hint: "Unité de vitesse : 1 mille nautique/heure" },
  { fr: "Le mille nautique", en: "Nautical mile", cat: "navigation", hint: "1852 mètres" },
  { fr: "Le phare", en: "Lighthouse", cat: "navigation" },
  { fr: "La balise", en: "Beacon / Mark", cat: "navigation" },
  { fr: "Le chenal", en: "Channel / Fairway", cat: "navigation", hint: "Passage navigable balisé" },
  { fr: "Les hauts-fonds", en: "Shoals / Shallows", cat: "navigation", hint: "Zones peu profondes" },
  { fr: "L'amer", en: "Landmark / Seamark", cat: "navigation", hint: "Point de repère visible depuis la mer" },

  // --- COMMANDES D'ENCADREMENT ---
  { fr: "Paré à virer !", en: "Ready about!", cat: "commands", hint: "Prévenir l'équipage avant un virement" },
  { fr: "On vire !", en: "Helm's a-lee! / Tacking!", cat: "commands", hint: "Annoncer le virement" },
  { fr: "Paré à empanner !", en: "Stand by to jibe!", cat: "commands", hint: "Prévenir avant un empannage" },
  { fr: "On empanne !", en: "Jibe ho!", cat: "commands", hint: "Annoncer l'empannage" },
  { fr: "Choque l'écoute de grand-voile", en: "Ease the mainsheet", cat: "commands", hint: "Relâcher l'écoute de GV" },
  { fr: "Borde l'écoute de foc", en: "Trim the jib", cat: "commands", hint: "Reprendre l'écoute de foc" },
  { fr: "Borde !", en: "Trim! / Sheet in!", cat: "commands", hint: "Tirer sur l'écoute pour tendre la voile" },
  { fr: "Choque !", en: "Ease! / Let out!", cat: "commands", hint: "Relâcher l'écoute" },
  { fr: "Abats !", en: "Bear away!", cat: "commands", hint: "Tourner pour s'éloigner du vent" },
  { fr: "Lofe !", en: "Head up!", cat: "commands", hint: "Tourner vers le vent" },
  { fr: "Tiens le cap !", en: "Hold your course! / Steady!", cat: "commands", hint: "Maintenir la direction actuelle" },
  { fr: "Homme à la mer !", en: "Man overboard! (MOB)", cat: "commands", hint: "Quelqu'un est tombé à l'eau" },
  { fr: "Largue la drisse !", en: "Release the halyard!", cat: "commands", hint: "Lâcher la drisse pour descendre la voile" },
  { fr: "Hisse !", en: "Hoist! / Haul away!", cat: "commands", hint: "Monter la voile" },
  { fr: "Étarque !", en: "Tension! / Haul tight!", cat: "commands", hint: "Mettre le cordage sous tension" },
  { fr: "Attention à la bôme !", en: "Watch the boom! / Heads up!", cat: "commands", hint: "La bôme va passer, baissez la tête" },
  { fr: "Pare-à-mouiller !", en: "Stand by to anchor!", cat: "commands", hint: "Se préparer à jeter l'ancre" },
  { fr: "Mouille !", en: "Let go the anchor! / Drop anchor!", cat: "commands", hint: "Jeter l'ancre" },
  { fr: "Rappel !", en: "Hike out! / Lean out!", cat: "commands", hint: "Se pencher au vent pour contrebalancer" },
  { fr: "Tout le monde au rappel !", en: "All hands hike out!", cat: "commands", hint: "Tout l'équipage au rappel" },
  { fr: "Au vent !", en: "Windward side!", cat: "commands", hint: "Allez du côté au vent" },
  { fr: "Sous le vent !", en: "Leeward side!", cat: "commands", hint: "Allez du côté sous le vent" },
  { fr: "On rentre au port", en: "We're heading back to port", cat: "commands", hint: "Retour vers le port" },
  { fr: "Mets ton gilet !", en: "Put your life jacket on!", cat: "commands", hint: "Sécurité : porter le gilet de sauvetage" },
  { fr: "Tiens-toi bien !", en: "Hold on tight!", cat: "commands", hint: "S'accrocher, ça va bouger" },
  { fr: "Prends la barre", en: "Take the helm", cat: "commands", hint: "Prendre le contrôle de la direction" },
  { fr: "Largue tout !", en: "Let everything go!", cat: "commands", hint: "Lâcher toutes les écoutes (urgence)" },
];

// ===================== PHRASES (instructor sentences) =====================
const PHRASES = [
  // --- Départ / préparation ---
  { fr: "On va commencer par hisser la grand-voile, tenez-vous prêts.", en: "We'll start by hoisting the mainsail, stand by.", cat: "depart", keywords: ["hoisting", "mainsail", "stand by"] },
  { fr: "Vérifiez que les pare-battages sont bien en place avant d'appareiller.", en: "Check that the fenders are properly in place before casting off.", cat: "depart", keywords: ["fenders", "casting off"] },
  { fr: "Larguez les amarres avant et arrière.", en: "Cast off the bow and stern lines.", cat: "depart", keywords: ["cast off", "bow", "stern"] },
  { fr: "Tout le monde met son gilet de sauvetage avant de sortir du port.", en: "Everyone puts on a life jacket before leaving the harbour.", cat: "depart", keywords: ["life jacket", "harbour"] },
  { fr: "On va border le foc dès qu'on aura passé la bouée verte.", en: "We'll trim the jib as soon as we've passed the green buoy.", cat: "depart", keywords: ["trim", "jib", "buoy"] },

  // --- Navigation / allures ---
  { fr: "On est au près serré, il faut border davantage l'écoute de grand-voile.", en: "We're close-hauled, we need to trim the mainsheet more.", cat: "nav", keywords: ["close-hauled", "trim", "mainsheet"] },
  { fr: "Le vent a tourné, on peut abattre un peu pour passer au largue.", en: "The wind has shifted, we can bear away a bit to go on a broad reach.", cat: "nav", keywords: ["wind", "bear away", "broad reach"] },
  { fr: "Attention, le vent vient de tribord, on est tribord amures.", en: "Careful, the wind is coming from starboard, we're on starboard tack.", cat: "nav", keywords: ["starboard", "tack"] },
  { fr: "On va longer la côte au travers avant de remonter au vent.", en: "We'll sail along the coast on a beam reach before beating to windward.", cat: "nav", keywords: ["beam reach", "beating", "windward"] },
  { fr: "Tiens ton cap au 270, on fait route vers le phare.", en: "Hold your course at 270, we're heading for the lighthouse.", cat: "nav", keywords: ["course", "270", "lighthouse"] },

  // --- Manoeuvres ---
  { fr: "Paré à virer ! On vire dans 5 secondes.", en: "Ready about! We're tacking in 5 seconds.", cat: "manoeuvre", keywords: ["ready about", "tacking"] },
  { fr: "On va empanner, faites attention à la bôme.", en: "We're going to jibe, watch out for the boom.", cat: "manoeuvre", keywords: ["jibe", "boom"] },
  { fr: "Choque l'écoute de foc et borde de l'autre côté après le virement.", en: "Ease the jib sheet and trim on the other side after the tack.", cat: "manoeuvre", keywords: ["ease", "jib sheet", "trim", "tack"] },
  { fr: "Le vent forcit, on va prendre un ris dans la grand-voile.", en: "The wind is picking up, we're going to reef the mainsail.", cat: "manoeuvre", keywords: ["wind", "reef", "mainsail"] },
  { fr: "Affale la grand-voile doucement, en contrôlant la drisse.", en: "Lower the mainsail gently, controlling the halyard.", cat: "manoeuvre", keywords: ["lower", "mainsail", "halyard"] },
  { fr: "Il faut se mettre à la cape, le grain arrive.", en: "We need to heave to, the squall is coming.", cat: "manoeuvre", keywords: ["heave to", "squall"] },

  // --- Réglages ---
  { fr: "La voile faseye, il faut border un peu.", en: "The sail is luffing, you need to trim a bit.", cat: "reglage", keywords: ["luffing", "trim"] },
  { fr: "Choque deux mains d'écoute de grand-voile.", en: "Ease two hands of mainsheet.", cat: "reglage", keywords: ["ease", "mainsheet"] },
  { fr: "Reprends du cunningham, le creux est trop reculé.", en: "Take up some cunningham, the draft is too far aft.", cat: "reglage", keywords: ["cunningham", "draft", "aft"] },
  { fr: "Étarque la drisse de foc, il y a des plis dans le guindant.", en: "Tension the jib halyard, there are creases in the luff.", cat: "reglage", keywords: ["jib halyard", "luff"] },

  // --- Mouillage / port ---
  { fr: "On va mouiller ici, prépare l'ancre et la chaîne.", en: "We're going to anchor here, prepare the anchor and chain.", cat: "mouillage", keywords: ["anchor", "chain"] },
  { fr: "Donne assez de chaîne, il faut trois fois la profondeur.", en: "Pay out enough chain, you need three times the depth.", cat: "mouillage", keywords: ["chain", "three", "depth"] },
  { fr: "Mettez les pare-battages à tribord, on va s'amarrer à couple.", en: "Put the fenders on starboard, we're going to raft up.", cat: "mouillage", keywords: ["fenders", "starboard", "raft up"] },
  { fr: "Lance l'amarre au gars sur le ponton.", en: "Throw the mooring line to the guy on the pontoon.", cat: "mouillage", keywords: ["mooring line", "pontoon"] },

  // --- Sécurité / urgence ---
  { fr: "Homme à la mer ! Quelqu'un le montre du doigt en permanence.", en: "Man overboard! Someone keep pointing at them at all times.", cat: "securite", keywords: ["man overboard", "pointing"] },
  { fr: "On va faire un MOB, tout le monde à son poste.", en: "We're going to do a MOB drill, everyone to your stations.", cat: "securite", keywords: ["mob", "drill", "stations"] },
  { fr: "Accrochez votre harnais à la ligne de vie si vous montez sur le pont.", en: "Clip your harness to the jackline if you go on deck.", cat: "securite", keywords: ["harness", "jackline", "deck"] },
  { fr: "Vérifiez que les fusées de détresse ne sont pas périmées.", en: "Check that the distress flares are not expired.", cat: "securite", keywords: ["distress flares", "expired"] },

  // --- Météo / conditions ---
  { fr: "Le baromètre chute, on va rentrer au port.", en: "The barometer is dropping, we're heading back to port.", cat: "meteo", keywords: ["barometer", "dropping", "port"] },
  { fr: "La marée descend, attention aux hauts-fonds dans le chenal.", en: "The tide is going out, watch out for the shallows in the channel.", cat: "meteo", keywords: ["tide", "shallows", "channel"] },
  { fr: "Il y a du courant de marée, on va dériver sous le vent.", en: "There's a tidal current, we're going to drift to leeward.", cat: "meteo", keywords: ["tidal current", "drift", "leeward"] },
];

const PHRASE_CATEGORIES = {
  all:       { label: "Toutes" },
  depart:    { label: "Départ" },
  nav:       { label: "Navigation" },
  manoeuvre: { label: "Manœuvres" },
  reglage:   { label: "Réglages" },
  mouillage: { label: "Mouillage" },
  securite:  { label: "Sécurité" },
  meteo:     { label: "Météo" },
};

const MAX_QUIZ_SIZE = 20;

// Category metadata
const CATEGORIES = {
  all:        { label: "Tout",          icon: "" },
  boat:       { label: "Bateau",        icon: "" },
  rigging:    { label: "Gréement",      icon: "" },
  sailing:    { label: "Allures",       icon: "" },
  manoeuvres: { label: "Manœuvres",     icon: "" },
  knots:      { label: "Nœuds",         icon: "" },
  weather:    { label: "Météo",         icon: "" },
  port:       { label: "Port",          icon: "" },
  safety:     { label: "Sécurité",      icon: "" },
  life:       { label: "Vie à bord",    icon: "" },
  navigation: { label: "Navigation",    icon: "" },
  commands:   { label: "Commandes",     icon: "" },
};

// ===================== PERSISTENCE =====================
let currentUser = null;
let progressCache = {};
// progressCache structure:
// {
//   terms: { "French Term": { correct, wrong, lastSeen, interval, ease, nextReview } },
//   sessions: [ { date, mode, cat, correct, wrong, total, duration } ],
//   streak: { current, best, lastDate }
// }

function ensureProgressStructure() {
  if (!progressCache.terms) {
    // Migrate old flat format
    const oldTerms = {};
    Object.keys(progressCache).forEach(key => {
      if (key !== 'terms' && key !== 'sessions' && key !== 'streak') {
        oldTerms[key] = progressCache[key];
      }
    });
    progressCache = {
      terms: Object.keys(oldTerms).length > 0 ? oldTerms : {},
      sessions: progressCache.sessions || [],
      streak: progressCache.streak || { current: 0, best: 0, lastDate: null }
    };
  }
  if (!progressCache.sessions) progressCache.sessions = [];
  if (typeof progressCache.notes !== 'string') progressCache.notes = '';
  if (!progressCache.streak) progressCache.streak = { current: 0, best: 0, lastDate: null };
}

// Spaced Repetition (SM-2 simplified)
// interval: days until next review
// ease: multiplier (starts at 2.5, min 1.3)
// nextReview: timestamp of when to review
function updateSRS(termData, correct) {
  if (!termData.interval) termData.interval = 0;
  if (!termData.ease) termData.ease = 2.5;

  if (correct) {
    if (termData.interval === 0) {
      termData.interval = 1;
    } else if (termData.interval === 1) {
      termData.interval = 6;
    } else {
      termData.interval = Math.round(termData.interval * termData.ease);
    }
    termData.ease = Math.max(1.3, termData.ease + 0.1);
  } else {
    termData.interval = 0;
    termData.ease = Math.max(1.3, termData.ease - 0.2);
  }
  termData.nextReview = Date.now() + termData.interval * 24 * 60 * 60 * 1000;
}

function updateStreak() {
  const streak = progressCache.streak;
  const today = new Date().toISOString().slice(0, 10);
  if (streak.lastDate === today) return; // Already counted today

  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  if (streak.lastDate === yesterday) {
    streak.current++;
  } else {
    streak.current = 1;
  }
  streak.best = Math.max(streak.best, streak.current);
  streak.lastDate = today;
}

let sessionStartTime = null;

// Progression stockée sur l'appareil (localStorage), une clé par pseudo
const PROGRESS_PREFIX = 'sailinglish_progress_';

function loadProgress(user) {
  try {
    return JSON.parse(localStorage.getItem(PROGRESS_PREFIX + user) || '{}') || {};
  } catch {
    return {};
  }
}

function listLocalUsers() {
  const users = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(PROGRESS_PREFIX)) users.push(key.slice(PROGRESS_PREFIX.length));
  }
  return users.sort();
}

// Demande au navigateur de ne pas purger le stockage (best effort)
if (navigator.storage && navigator.storage.persist) {
  navigator.storage.persist().catch(() => {});
}

async function login() {
  const input = document.getElementById('loginInput');
  const name = input.value.trim().replace(/[^a-zA-Z0-9_-]/g, '');
  if (!name) return;
  currentUser = name;
  localStorage.setItem('sailinglish_user', name);

  progressCache = loadProgress(currentUser);
  ensureProgressStructure();
  syncProgress();

  document.getElementById('loginScreen').classList.add('hidden');
  document.getElementById('menu').classList.remove('hidden');
  document.getElementById('userLabel').textContent = currentUser;
  updateMastery();
  updateDailyReviewCount();
}

function logout() {
  currentUser = null;
  localStorage.removeItem('sailinglish_user');
  document.getElementById('menu').classList.add('hidden');
  document.getElementById('dashboard').classList.add('hidden');
  document.getElementById('loginScreen').classList.remove('hidden');
  document.getElementById('loginInput').value = '';
  loadExistingUsers();
}

// Load existing users into login screen
function loadExistingUsers() {
  try {
    const users = listLocalUsers();
    const container = document.getElementById('existingUsers');
    container.innerHTML = '';
    if (users.length > 0) {
      document.getElementById('existingLabel').classList.remove('hidden');
      users.forEach(name => {
        const chip = document.createElement('button');
        chip.className = 'user-chip';
        chip.textContent = name;
        chip.onclick = () => {
          document.getElementById('loginInput').value = name;
          login();
        };
        container.appendChild(chip);
      });
    }
  } catch {}
}

// Auto-login if user was previously set
async function autoLogin() {
  const saved = localStorage.getItem('sailinglish_user');
  if (saved) {
    document.getElementById('loginInput').value = saved;
    await login();
  } else {
    loadExistingUsers();
  }
}

function saveProgress() {
  if (!currentUser) return;
  try {
    localStorage.setItem(PROGRESS_PREFIX + currentUser, JSON.stringify(progressCache));
  } catch (e) {
    console.error('Sauvegarde impossible', e);
  }
  scheduleSync();
}

// ===================== SYNCHRO SERVEUR (optionnelle) =====================
// Active uniquement si l'appli est servie par server.js avec SYNC_TOKEN
// et que le jeton a été saisi dans le tableau de bord.
const SYNC_TOKEN_KEY = 'sailinglish_sync_token';
const SYNC_LAST_KEY = 'sailinglish_sync_last_';
let syncAvailable = null;   // null = inconnu, true/false après /api/health
let syncTimer = null;
let syncInFlight = false;

async function checkSyncAvailable() {
  if (syncAvailable !== null) return syncAvailable;
  try {
    const res = await fetch('api/health', { cache: 'no-store' });
    const data = res.ok ? await res.json() : null;
    syncAvailable = !!(data && data.sync);
  } catch {
    syncAvailable = false;
  }
  return syncAvailable;
}

function scheduleSync() {
  clearTimeout(syncTimer);
  syncTimer = setTimeout(syncProgress, 4000);
}

async function syncProgress() {
  clearTimeout(syncTimer);
  const token = localStorage.getItem(SYNC_TOKEN_KEY);
  if (!currentUser || !token || syncInFlight || !navigator.onLine) return;
  if (!(await checkSyncAvailable())) return;
  syncInFlight = true;
  const user = currentUser;
  try {
    const res = await fetch(`api/progress/${encodeURIComponent(user)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(progressCache),
      cache: 'no-store',
    });
    if (res.status === 401) { setSyncStatus('Jeton refusé par le serveur.', true); return; }
    if (!res.ok) { setSyncStatus(`Erreur serveur (${res.status}).`, true); return; }
    const merged = await res.json();
    if (user !== currentUser) return;
    // Fusion avec ce qui a pu changer pendant la requête
    progressCache = mergeProgress(progressCache, merged);
    ensureProgressStructure();
    localStorage.setItem(PROGRESS_PREFIX + user, JSON.stringify(progressCache));
    localStorage.setItem(SYNC_LAST_KEY + user, new Date().toISOString());
    setSyncStatus();
    if (!document.getElementById('menu').classList.contains('hidden')) {
      updateMastery();
      updateDailyReviewCount();
    }
  } catch {
    setSyncStatus('Serveur injoignable, nouvel essai plus tard.', true);
  } finally {
    syncInFlight = false;
  }
}

function setSyncStatus(errorText) {
  const el = document.getElementById('syncStatus');
  if (!el) return;
  if (errorText) {
    el.textContent = errorText;
    el.classList.add('error');
    return;
  }
  el.classList.remove('error');
  const token = localStorage.getItem(SYNC_TOKEN_KEY);
  const last = currentUser && localStorage.getItem(SYNC_LAST_KEY + currentUser);
  if (!token) el.textContent = 'Synchro désactivée : saisir le jeton du serveur.';
  else if (last) el.textContent = `Dernière synchro : ${new Date(last).toLocaleString('fr-FR', { timeZone: 'Europe/Paris' })}`;
  else el.textContent = 'Jamais synchronisé.';
}

async function renderSyncSection() {
  const section = document.getElementById('syncSection');
  const available = await checkSyncAvailable();
  section.classList.toggle('hidden', !available);
  if (!available) return;
  document.getElementById('syncToken').value = localStorage.getItem(SYNC_TOKEN_KEY) || '';
  setSyncStatus();
}

function saveSyncToken() {
  const token = document.getElementById('syncToken').value.trim();
  if (token) localStorage.setItem(SYNC_TOKEN_KEY, token);
  else localStorage.removeItem(SYNC_TOKEN_KEY);
  setSyncStatus();
  syncProgress().then(() => { if (document.getElementById('dashboard').offsetParent) renderDashboard(); });
}

window.addEventListener('online', () => syncProgress());
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') syncProgress();
});

// ===================== EXPORT / IMPORT =====================
function exportProgress() {
  if (!currentUser) return;
  const payload = {
    app: 'sailinglish',
    version: 1,
    user: currentUser,
    exportedAt: new Date().toISOString(),
    progress: progressCache,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `sailinglish-${currentUser}-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  setBackupMsg('Sauvegarde téléchargée.');
}

function importProgress(event) {
  const file = event.target.files && event.target.files[0];
  event.target.value = '';
  if (!file || !currentUser) return;
  const reader = new FileReader();
  reader.onload = () => {
    let data;
    try {
      data = JSON.parse(reader.result);
    } catch {
      setBackupMsg('Fichier illisible (JSON invalide).', true);
      return;
    }
    // Accepte un export Sailinglish ou un ancien fichier serveur brut
    const progress = data && data.app === 'sailinglish' ? data.progress : data;
    if (!progress || typeof progress !== 'object' || (!progress.terms && !progress.sessions)) {
      setBackupMsg('Ce fichier ne ressemble pas à une sauvegarde Sailinglish.', true);
      return;
    }
    if (!confirm(`Remplacer la progression de « ${currentUser} » par celle du fichier ?`)) return;
    progressCache = progress;
    ensureProgressStructure();
    saveProgress();
    renderDashboard();
    updateMastery();
    updateDailyReviewCount();
    setBackupMsg('Progression importée.');
  };
  reader.readAsText(file);
}

function setBackupMsg(text, isError) {
  const el = document.getElementById('backupMsg');
  el.textContent = text;
  el.classList.toggle('error', !!isError);
  el.classList.remove('hidden');
  setTimeout(() => el.classList.add('hidden'), 4000);
}

// ===================== SERVICE WORKER (PWA) =====================
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  });
}

function recordAnswer(termFr, correct) {
  ensureProgressStructure();
  if (!progressCache.terms[termFr]) progressCache.terms[termFr] = { correct: 0, wrong: 0, lastSeen: 0, interval: 0, ease: 2.5, nextReview: 0 };
  const t = progressCache.terms[termFr];
  if (correct) t.correct++;
  else t.wrong++;
  t.lastSeen = Date.now();
  updateSRS(t, correct);
  saveProgress();
}

function recordSession(mode, cat, correct, wrong, total) {
  ensureProgressStructure();
  updateStreak();
  progressCache.sessions.push({
    date: new Date().toISOString(),
    mode: mode,
    cat: cat,
    correct: correct,
    wrong: wrong,
    total: total,
    duration: sessionStartTime ? Math.round((Date.now() - sessionStartTime) / 1000) : 0
  });
  // Keep last 100 sessions max
  if (progressCache.sessions.length > 100) {
    progressCache.sessions = progressCache.sessions.slice(-100);
  }
  saveProgress();
  syncProgress();
}

function getMastery(filterCat) {
  ensureProgressStructure();
  const source = selectedMode === 'phrases' ? PHRASES : DATA;
  const items = filterCat === 'all' ? source : source.filter(d => d.cat === filterCat);
  if (items.length === 0) return 0;
  let mastered = 0;
  items.forEach(item => {
    const p = progressCache.terms[item.fr];
    if (p && p.correct >= 3 && p.correct > p.wrong) mastered++;
  });
  return Math.round((mastered / items.length) * 100);
}

function sortByWeakness(items) {
  ensureProgressStructure();
  const now = Date.now();
  return [...items].sort((a, b) => {
    const pa = progressCache.terms[a.fr] || { correct: 0, wrong: 0, lastSeen: 0, nextReview: 0 };
    const pb = progressCache.terms[b.fr] || { correct: 0, wrong: 0, lastSeen: 0, nextReview: 0 };
    // Priority: items due for review (nextReview <= now) come first
    const aDue = pa.nextReview <= now ? 0 : 1;
    const bDue = pb.nextReview <= now ? 0 : 1;
    if (aDue !== bDue) return aDue - bDue;
    // Then by score (weakest first)
    const scoreA = pa.correct - pa.wrong;
    const scoreB = pb.correct - pb.wrong;
    if (scoreA !== scoreB) return scoreA - scoreB;
    return pa.lastSeen - pb.lastSeen;
  });
}

function getTermsDueForReview() {
  ensureProgressStructure();
  const now = Date.now();
  return DATA.filter(item => {
    const p = progressCache.terms[item.fr];
    if (!p) return true; // Never seen = due
    return p.nextReview <= now;
  });
}

// ===================== STATE =====================
let selectedMode = null;
let selectedCat = null;
let currentData = [];
let currentIndex = 0;
let goodCount = 0;
let badCount = 0;
let answered = false;

// Flashcard state
let flashcardDeck = [];
let reviewDeck = [];
let cardFlipped = false;
let cardTransitioning = false;

// Match state
let matchItems = [];
let matchRound = 0;
let matchSelectedFr = null;
let matchSelectedEn = null;
let matchPairsLeft = 0;

// Write state
let writeAnswered = false;

// ===================== INIT =====================
function initCatChips(forPhrases) {
  const container = document.getElementById('catChips');
  container.innerHTML = '';
  const cats = forPhrases ? PHRASE_CATEGORIES : CATEGORIES;
  const source = forPhrases ? PHRASES : DATA;
  Object.keys(cats).forEach(key => {
    const btn = document.createElement('button');
    btn.className = 'btn';
    btn.dataset.cat = key;
    const count = key === 'all' ? source.length : source.filter(d => d.cat === key).length;
    btn.textContent = `${cats[key].label} (${count})`;
    btn.onclick = () => selectCategory(key);
    container.appendChild(btn);
  });
}

initCatChips();

// Login on Enter key
document.getElementById('loginInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') login();
});

// Auto-login
autoLogin();

// ===================== MENU =====================
function selectMode(mode) {
  const wasPhrases = selectedMode === 'phrases';
  const isPhrases = mode === 'phrases';
  selectedMode = mode;
  document.querySelectorAll('[data-mode]').forEach(b => b.classList.toggle('active', b.dataset.mode === mode));
  if (wasPhrases !== isPhrases) {
    selectedCat = null;
    initCatChips(isPhrases);
    updateMastery();
  }
  updateStartBtn();
}

function selectCategory(cat) {
  selectedCat = cat;
  document.querySelectorAll('[data-cat]').forEach(b => b.classList.toggle('active', b.dataset.cat === cat));
  updateStartBtn();
  updateMastery();
}

function updateStartBtn() {
  document.getElementById('startBtn').disabled = !(selectedMode && selectedCat);
}

function updateMastery() {
  const section = document.getElementById('masterySection');
  if (!selectedCat) { section.classList.add('hidden'); return; }
  const pct = getMastery(selectedCat);
  section.classList.remove('hidden');
  document.getElementById('masteryLabel').textContent = `${pct} % maîtrisé`;
  document.getElementById('masteryFill').style.width = `${pct}%`;
}

// ===================== GAME START =====================
function startGame() {
  if (selectedMode === 'phrases') {
    currentData = PHRASES.filter(d => selectedCat === 'all' || d.cat === selectedCat);
    shuffle(currentData);
    launchGame(currentData);
  } else {
    currentData = DATA.filter(d => selectedCat === 'all' || d.cat === selectedCat);
    currentData = sortByWeakness(currentData).slice(0, MAX_QUIZ_SIZE);
    launchGame(currentData);
  }
}

function startDailyReview() {
  const dueTerms = getTermsDueForReview();
  if (dueTerms.length === 0) {
    const msg = document.getElementById('dailyReviewMsg');
    msg.classList.remove('hidden');
    setTimeout(() => msg.classList.add('hidden'), 3000);
    return;
  }
  selectedMode = 'quiz';
  selectedCat = 'review';
  currentData = sortByWeakness(dueTerms).slice(0, 30);
  launchGame(currentData);
}

function updateDailyReviewCount() {
  const count = getTermsDueForReview().length;
  document.getElementById('dailyReviewCount').textContent = count > 0 ? count : '';
}

function launchGame(items) {
  currentData = items;
  currentIndex = 0;
  goodCount = 0;
  badCount = 0;
  sessionStartTime = Date.now();

  document.getElementById('menu').classList.add('hidden');
  document.getElementById('endScreen').classList.add('hidden');
  document.getElementById('game').classList.remove('hidden');

  // Hide all mode areas
  document.getElementById('quizArea').classList.add('hidden');
  document.getElementById('flashcardArea').classList.add('hidden');
  document.getElementById('matchArea').classList.add('hidden');
  document.getElementById('writeArea').classList.add('hidden');
  document.getElementById('oralArea').classList.add('hidden');

  updateScoreBar();

  if (selectedMode === 'quiz') {
    document.getElementById('quizArea').classList.remove('hidden');
    showQuestion();
  } else if (selectedMode === 'flashcard') {
    document.getElementById('flashcardArea').classList.remove('hidden');
    flashcardDeck = [...currentData];
    reviewDeck = [];
    showFlashcard();
  } else if (selectedMode === 'match') {
    document.getElementById('matchArea').classList.remove('hidden');
    matchRound = 0;
    startMatchRound();
  } else if (selectedMode === 'write') {
    document.getElementById('writeArea').classList.remove('hidden');
    document.getElementById('writeLabel').textContent = 'Comment dit-on en anglais :';
    showWriteQuestion();
  } else if (selectedMode === 'phrases') {
    document.getElementById('writeArea').classList.remove('hidden');
    document.getElementById('writeLabel').textContent = 'Traduis cette consigne :';
    showWriteQuestion();
  } else if (selectedMode === 'oral') {
    document.getElementById('oralArea').classList.remove('hidden');
    showOralQuestion();
  }
}

// ===================== QUIZ =====================
function showQuestion() {
  if (currentIndex >= currentData.length) { endGame(); return; }

  answered = false;
  const item = currentData[currentIndex];

  document.getElementById('questionText').textContent = item.fr;
  const hintEl = document.getElementById('questionHint');
  if (item.hint) {
    hintEl.textContent = item.hint;
    hintEl.classList.remove('hidden');
  } else {
    hintEl.classList.add('hidden');
  }

  // Generate 4 options (1 correct + 3 distractors, preferring confusers)
  const distractors = [];
  if (item.confusers && item.confusers.length > 0) {
    const shuffledConfusers = [...item.confusers];
    shuffle(shuffledConfusers);
    shuffledConfusers.forEach(c => {
      if (distractors.length < 3 && c !== item.en) distractors.push(c);
    });
  }
  if (distractors.length < 3) {
    const pool = DATA.filter(d => d.en !== item.en && !distractors.includes(d.en) && (selectedCat === 'all' || d.cat === item.cat));
    shuffle(pool);
    pool.forEach(d => { if (distractors.length < 3) distractors.push(d.en); });
  }
  const options = [item.en, ...distractors];
  shuffle(options);

  const grid = document.getElementById('optionsGrid');
  grid.innerHTML = '';
  options.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className = 'option-btn';
    btn.dataset.key = i + 1;
    btn.textContent = opt;
    btn.onclick = () => answered ? speak(opt, { manual: true }) : answerQuiz(btn, opt, item.en);
    grid.appendChild(btn);
  });

  document.getElementById('nextBtn').classList.add('hidden');
  document.getElementById('quizAudioHint').classList.add('hidden');
}

function answerQuiz(btn, selected, correct) {
  if (answered) return;
  answered = true;

  const item = currentData[currentIndex];
  const isCorrect = selected === correct;
  if (isCorrect) {
    goodCount++;
    btn.classList.add('correct');
    spawnConfetti(btn);
  } else {
    badCount++;
    btn.classList.add('wrong');
    const qCard = document.querySelector('.question-card');
    qCard.classList.add('shake');
    setTimeout(() => qCard.classList.remove('shake'), 400);
    document.querySelectorAll('.option-btn').forEach(b => {
      if (b.textContent === correct) b.classList.add('correct');
    });
  }
  recordAnswer(item.fr, isCorrect);

  document.querySelectorAll('.option-btn').forEach(b => b.classList.add('disabled'));
  currentIndex++;
  updateScoreBar();
  document.getElementById('nextBtn').classList.remove('hidden');
  if (ttsSupported) {
    document.getElementById('quizAudioHint').classList.remove('hidden');
    autoSpeak(correct);
  }
}

function nextQuestion() {
  showQuestion();
}

// ===================== FLASHCARD =====================
function showFlashcard() {
  if (flashcardDeck.length === 0) {
    if (reviewDeck.length > 0) {
      flashcardDeck = [...reviewDeck];
      shuffle(flashcardDeck);
      reviewDeck = [];
    } else {
      endGame();
      return;
    }
  }

  const card = document.getElementById('flashcard');
  const wasFlipped = cardFlipped;
  cardFlipped = false;
  cardTransitioning = true;

  function loadNextContent() {
    const item = flashcardDeck[0];
    document.getElementById('cardFront').textContent = item.fr;
    document.getElementById('cardBack').textContent = item.en;

    const hintEl = document.getElementById('cardHint');
    if (item.hint) {
      hintEl.textContent = item.hint;
      hintEl.classList.remove('hidden');
    } else {
      hintEl.classList.add('hidden');
    }

    const remaining = flashcardDeck.length + reviewDeck.length;
    document.getElementById('flashcardProgress').textContent =
      `${goodCount} maîtrisé(s) · ${remaining} restante(s) · ${reviewDeck.length} à revoir`;
    cardTransitioning = false;
  }

  if (wasFlipped) {
    card.classList.remove('flipped');
    setTimeout(loadNextContent, 520);
  } else {
    loadNextContent();
  }
}

function flipCard() {
  if (cardTransitioning) return;
  cardFlipped = !cardFlipped;
  document.getElementById('flashcard').classList.toggle('flipped', cardFlipped);
  if (cardFlipped && flashcardDeck[0]) autoSpeak(flashcardDeck[0].en);
}

function speakCurrentCard() {
  if (flashcardDeck[0]) speak(flashcardDeck[0].en, { manual: true });
}

function flashcardAnswer(knew) {
  if (cardTransitioning) return;
  const item = flashcardDeck.shift();
  if (knew) {
    goodCount++;
  } else {
    badCount++;
    reviewDeck.push(item);
  }
  recordAnswer(item.fr, knew);
  currentIndex++;
  updateScoreBar();
  showFlashcard();
}

// ===================== MATCH =====================
const MATCH_SIZE = 6;

function startMatchRound() {
  const start = matchRound * MATCH_SIZE;
  if (start >= currentData.length) { endGame(); return; }

  matchItems = currentData.slice(start, start + MATCH_SIZE);
  matchPairsLeft = matchItems.length;
  matchSelectedFr = null;
  matchSelectedEn = null;

  const colFr = document.getElementById('matchColFr');
  const colEn = document.getElementById('matchColEn');
  colFr.innerHTML = '';
  colEn.innerHTML = '';

  // Shuffle EN column independently
  const shuffledEn = shuffle([...matchItems]);

  matchItems.forEach((item, i) => {
    const cardFr = document.createElement('div');
    cardFr.className = 'match-card';
    cardFr.textContent = item.fr;
    cardFr.dataset.fr = item.fr;
    cardFr.onclick = () => selectMatchFr(cardFr);
    colFr.appendChild(cardFr);
  });

  shuffledEn.forEach((item, i) => {
    const cardEn = document.createElement('div');
    cardEn.className = 'match-card';
    cardEn.textContent = item.en;
    cardEn.dataset.en = item.en;
    cardEn.dataset.fr = item.fr; // the correct FR match
    cardEn.onclick = () => selectMatchEn(cardEn);
    colEn.appendChild(cardEn);
  });

  document.getElementById('matchInfo').textContent =
    `Associe les paires · ${start + 1}–${Math.min(start + MATCH_SIZE, currentData.length)} sur ${currentData.length}`;
}

function selectMatchFr(card) {
  if (card.classList.contains('matched')) return;
  // Deselect previous
  document.querySelectorAll('#matchColFr .match-card.selected').forEach(c => c.classList.remove('selected'));
  card.classList.add('selected');
  matchSelectedFr = card;
  tryMatch();
}

function selectMatchEn(card) {
  if (card.classList.contains('matched')) return;
  document.querySelectorAll('#matchColEn .match-card.selected').forEach(c => c.classList.remove('selected'));
  card.classList.add('selected');
  matchSelectedEn = card;
  tryMatch();
}

function tryMatch() {
  if (!matchSelectedFr || !matchSelectedEn) return;

  const frText = matchSelectedFr.dataset.fr;
  const correctFr = matchSelectedEn.dataset.fr;

  if (frText === correctFr) {
    // Correct match
    matchSelectedFr.classList.remove('selected');
    matchSelectedEn.classList.remove('selected');
    matchSelectedFr.classList.add('matched');
    matchSelectedEn.classList.add('matched');
    goodCount++;
    recordAnswer(frText, true);
    autoSpeak(matchSelectedEn.dataset.en);
    currentIndex++;
    matchPairsLeft--;
    updateScoreBar();

    if (matchPairsLeft === 0) {
      matchRound++;
      setTimeout(() => startMatchRound(), 600);
    }
  } else {
    // Wrong match
    badCount++;
    recordAnswer(frText, false);
    currentIndex++;
    updateScoreBar();

    const fr = matchSelectedFr;
    const en = matchSelectedEn;
    fr.classList.add('wrong-flash');
    en.classList.add('wrong-flash');
    fr.classList.remove('selected');
    en.classList.remove('selected');

    setTimeout(() => {
      fr.classList.remove('wrong-flash');
      en.classList.remove('wrong-flash');
    }, 500);
  }

  matchSelectedFr = null;
  matchSelectedEn = null;
}

// ===================== SCORE & END =====================
function updateScoreBar() {
  document.getElementById('goodScore').textContent = '✓ ' + goodCount;
  document.getElementById('badScore').textContent = '✗ ' + badCount;
  document.getElementById('totalScore').textContent = currentIndex + ' / ' + currentData.length;
}

function endGame() {
  stopRecognition();
  document.getElementById('game').classList.add('hidden');
  document.getElementById('endScreen').classList.remove('hidden');

  recordSession(selectedMode, selectedCat, goodCount, badCount, currentData.length);

  const pct = currentData.length > 0 ? Math.round((goodCount / currentData.length) * 100) : 0;
  document.getElementById('endStats').innerHTML =
    `<span class="good">✓ ${goodCount} bonne(s)</span><br>` +
    `<span class="bad">✗ ${badCount} erreur(s)</span><br>` +
    `Score : <strong>${pct}%</strong>`;
}

function backToMenu() {
  stopAudio();
  document.getElementById('game').classList.add('hidden');
  document.getElementById('endScreen').classList.add('hidden');
  document.getElementById('menu').classList.remove('hidden');
  updateMastery();
  updateDailyReviewCount();
}

// ===================== DASHBOARD =====================
function showDashboard() {
  document.getElementById('menu').classList.add('hidden');
  document.getElementById('dashboard').classList.remove('hidden');
  renderDashboard();
}

function closeDashboard() {
  document.getElementById('dashboard').classList.add('hidden');
  document.getElementById('menu').classList.remove('hidden');
  updateMastery();
  updateDailyReviewCount();
}

function renderDashboard() {
  ensureProgressStructure();
  renderSyncSection();

  // Stats cards
  let mastered = 0;
  const now = Date.now();
  let due = 0, learning = 0, known = 0;
  DATA.forEach(item => {
    const p = progressCache.terms[item.fr];
    if (p && p.correct >= 3 && p.correct > p.wrong) mastered++;
    if (!p || p.nextReview <= now) {
      due++;
    } else if (p.interval >= 21) {
      known++;
    } else {
      learning++;
    }
  });

  document.getElementById('dashMastered').textContent = mastered;
  document.getElementById('dashStreak').textContent = progressCache.streak.current || 0;
  document.getElementById('dashSessions').textContent = progressCache.sessions.length;
  document.getElementById('srsDue').textContent = due;
  document.getElementById('srsLearning').textContent = learning;
  document.getElementById('srsKnown').textContent = known;

  // Radar chart
  drawRadarChart();

  // Heatmap
  drawHeatmap();

  // Progress curve
  drawProgressCurve();

  // Session list
  renderSessionList();

  // Notes
  document.getElementById('userNotes').value = progressCache.notes || '';
}

function saveNotes() {
  ensureProgressStructure();
  progressCache.notes = document.getElementById('userNotes').value;
  progressCache.notesUpdatedAt = Date.now();
  saveProgress();

  const btn = document.getElementById('notesSaveBtn');
  btn.classList.add('saved');
  setTimeout(() => btn.classList.remove('saved'), 600);
}

function drawRadarChart() {
  const canvas = document.getElementById('radarCanvas');
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const cx = W / 2, cy = H / 2;
  const R = Math.min(cx, cy) - 40;

  ctx.clearRect(0, 0, W, H);

  const cats = Object.keys(CATEGORIES).filter(k => k !== 'all');
  const n = cats.length;
  const angleStep = (2 * Math.PI) / n;
  const startAngle = -Math.PI / 2;

  // Draw grid circles
  ctx.strokeStyle = 'rgba(158,149,144,0.2)';
  ctx.lineWidth = 1;
  [0.25, 0.5, 0.75, 1].forEach(frac => {
    ctx.beginPath();
    ctx.arc(cx, cy, R * frac, 0, 2 * Math.PI);
    ctx.stroke();
  });

  // Draw axes & labels
  ctx.fillStyle = '#9e9590';
  ctx.font = '11px Atkinson Hyperlegible Next, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  cats.forEach((cat, i) => {
    const angle = startAngle + i * angleStep;
    const x = cx + R * Math.cos(angle);
    const y = cy + R * Math.sin(angle);

    ctx.strokeStyle = 'rgba(158,149,144,0.15)';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(x, y);
    ctx.stroke();

    const lx = cx + (R + 22) * Math.cos(angle);
    const ly = cy + (R + 22) * Math.sin(angle);
    ctx.fillText(CATEGORIES[cat].label, lx, ly);
  });

  // Draw data polygon
  const values = cats.map(cat => getMastery(cat) / 100);

  ctx.beginPath();
  ctx.fillStyle = 'rgba(242, 193, 46, 0.2)';
  ctx.strokeStyle = 'rgba(242, 193, 46, 0.8)';
  ctx.lineWidth = 2;

  values.forEach((v, i) => {
    const angle = startAngle + i * angleStep;
    const x = cx + R * v * Math.cos(angle);
    const y = cy + R * v * Math.sin(angle);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Draw dots
  values.forEach((v, i) => {
    const angle = startAngle + i * angleStep;
    const x = cx + R * v * Math.cos(angle);
    const y = cy + R * v * Math.sin(angle);
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, 2 * Math.PI);
    ctx.fillStyle = '#f2c12e';
    ctx.fill();
  });
}

function drawHeatmap() {
  const container = document.getElementById('heatmapGrid');
  container.innerHTML = '';

  ensureProgressStructure();

  // Count sessions per day for the last 12 weeks
  const dayCounts = {};
  progressCache.sessions.forEach(s => {
    const day = s.date.slice(0, 10);
    dayCounts[day] = (dayCounts[day] || 0) + 1;
  });

  // Also count days with any activity from term lastSeen
  Object.values(progressCache.terms).forEach(t => {
    if (t.lastSeen) {
      const day = new Date(t.lastSeen).toISOString().slice(0, 10);
      dayCounts[day] = (dayCounts[day] || 0);
    }
  });

  const today = new Date();
  const dayOfWeek = today.getDay(); // 0=Sunday
  const totalWeeks = 12;
  // Start from (totalWeeks) weeks ago, aligned to Monday
  const startDate = new Date(today);
  startDate.setDate(startDate.getDate() - (totalWeeks * 7) - dayOfWeek + 1);

  for (let w = 0; w < totalWeeks + 1; w++) {
    const weekDiv = document.createElement('div');
    weekDiv.className = 'heatmap-week';

    for (let d = 0; d < 7; d++) {
      const cellDate = new Date(startDate);
      cellDate.setDate(cellDate.getDate() + w * 7 + d);

      if (cellDate > today) {
        const empty = document.createElement('div');
        empty.className = 'heatmap-cell';
        empty.style.visibility = 'hidden';
        weekDiv.appendChild(empty);
        continue;
      }

      const dateStr = cellDate.toISOString().slice(0, 10);
      const count = dayCounts[dateStr] || 0;

      const cell = document.createElement('div');
      cell.className = 'heatmap-cell';
      if (count >= 4) cell.classList.add('l4');
      else if (count >= 3) cell.classList.add('l3');
      else if (count >= 2) cell.classList.add('l2');
      else if (count >= 1) cell.classList.add('l1');

      cell.title = `${dateStr}: ${count} session(s)`;
      weekDiv.appendChild(cell);
    }
    container.appendChild(weekDiv);
  }
}

function drawProgressCurve() {
  const canvas = document.getElementById('progressCanvas');
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  // Collect mastered terms with their lastSeen date
  const masteredByDate = [];
  Object.entries(progressCache.terms).forEach(([, p]) => {
    if (p && p.correct >= 3 && p.correct > p.wrong && p.lastSeen) {
      masteredByDate.push(p.lastSeen);
    }
  });

  if (masteredByDate.length === 0) {
    ctx.fillStyle = '#9e9590';
    ctx.font = '14px Atkinson Hyperlegible Next, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Pas encore de données', W / 2, H / 2);
    return;
  }

  // Sort by date, build cumulative curve
  masteredByDate.sort((a, b) => a - b);
  const dayMs = 86400000;
  const dateKey = ts => new Date(ts).toISOString().slice(0, 10);

  // Group by day
  const dayMap = {};
  masteredByDate.forEach((ts, i) => {
    const key = dateKey(ts);
    dayMap[key] = i + 1; // cumulative count
  });

  const days = Object.keys(dayMap).sort();
  const points = days.map(d => ({ date: d, count: dayMap[d] }));

  // Chart margins
  const ml = 40, mr = 15, mt = 15, mb = 30;
  const cw = W - ml - mr;
  const ch = H - mt - mb;
  const maxCount = points[points.length - 1].count;
  const yMax = Math.ceil(maxCount / 5) * 5 || 5;

  // X positions
  const xStep = points.length > 1 ? cw / (points.length - 1) : 0;

  // Draw grid lines
  ctx.strokeStyle = 'rgba(158,149,144,0.2)';
  ctx.lineWidth = 1;
  const gridLines = 4;
  for (let i = 0; i <= gridLines; i++) {
    const y = mt + ch - (i / gridLines) * ch;
    ctx.beginPath();
    ctx.moveTo(ml, y);
    ctx.lineTo(W - mr, y);
    ctx.stroke();

    // Y-axis labels
    ctx.fillStyle = '#9e9590';
    ctx.font = '10px Atkinson Hyperlegible Next, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(Math.round((i / gridLines) * yMax), ml - 6, y + 3);
  }

  // Draw area + line
  ctx.beginPath();
  points.forEach((p, i) => {
    const x = ml + (points.length > 1 ? i * xStep : cw / 2);
    const y = mt + ch - (p.count / yMax) * ch;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });

  // Fill area
  const lastX = ml + (points.length > 1 ? (points.length - 1) * xStep : cw / 2);
  const firstX = ml + (points.length > 1 ? 0 : cw / 2);
  ctx.lineTo(lastX, mt + ch);
  ctx.lineTo(firstX, mt + ch);
  ctx.closePath();
  ctx.fillStyle = 'rgba(242, 193, 46, 0.15)';
  ctx.fill();

  // Line
  ctx.beginPath();
  points.forEach((p, i) => {
    const x = ml + (points.length > 1 ? i * xStep : cw / 2);
    const y = mt + ch - (p.count / yMax) * ch;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.strokeStyle = '#f2c12e';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Dots
  ctx.fillStyle = '#f2c12e';
  points.forEach((p, i) => {
    const x = ml + (points.length > 1 ? i * xStep : cw / 2);
    const y = mt + ch - (p.count / yMax) * ch;
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fill();
  });

  // X-axis date labels (show max ~6 labels to avoid overlap)
  ctx.fillStyle = '#9e9590';
  ctx.font = '10px Atkinson Hyperlegible Next, sans-serif';
  ctx.textAlign = 'center';
  const labelStep = Math.max(1, Math.floor(points.length / 6));
  points.forEach((p, i) => {
    if (i % labelStep === 0 || i === points.length - 1) {
      const x = ml + (points.length > 1 ? i * xStep : cw / 2);
      const d = new Date(p.date + 'T00:00:00');
      const label = d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
      ctx.fillText(label, x, H - 8);
    }
  });
}

function renderSessionList() {
  const container = document.getElementById('sessionList');
  container.innerHTML = '';

  ensureProgressStructure();
  const sessions = [...progressCache.sessions].reverse().slice(0, 10);

  if (sessions.length === 0) {
    container.innerHTML = '<p style="color:var(--text-muted);font-size:0.85rem;text-align:center;">Aucune session enregistrée</p>';
    return;
  }

  const modeLabels = { quiz: 'Quiz', flashcard: 'Flashcards', match: 'Match', write: 'Écriture', oral: 'Oral', phrases: 'Phrases' };

  sessions.forEach(s => {
    const div = document.createElement('div');
    div.className = 'session-item';

    const date = new Date(s.date);
    const dateStr = date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
    const timeStr = date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    const catLabel = s.cat === 'review' ? 'Révision' : (CATEGORIES[s.cat] ? CATEGORIES[s.cat].label : (PHRASE_CATEGORIES[s.cat] ? PHRASE_CATEGORIES[s.cat].label : s.cat));
    const pct = s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0;
    const duration = s.duration ? `${Math.floor(s.duration / 60)}m${String(s.duration % 60).padStart(2, '0')}s` : '';

    div.innerHTML = `
      <div>
        <div>${modeLabels[s.mode] || s.mode} · ${catLabel}</div>
        <div class="session-meta">${dateStr} ${timeStr}${duration ? ' · ' + duration : ''}</div>
      </div>
      <div class="session-score" style="color:${pct >= 70 ? 'var(--green)' : pct >= 40 ? 'var(--sunflower)' : 'var(--red)'}">${pct}%</div>
    `;
    container.appendChild(div);
  });
}

// ===================== CONFETTI =====================
function spawnConfetti(anchorEl) {
  const rect = anchorEl.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const colors = ['#f2c12e', '#6bbf59', '#e05a4f', '#4fc3f7', '#ab47bc'];
  for (let i = 0; i < 12; i++) {
    const el = document.createElement('div');
    el.className = 'confetti-particle';
    el.style.left = cx + 'px';
    el.style.top = cy + 'px';
    el.style.background = colors[i % colors.length];
    el.style.setProperty('--dx', (Math.random() - 0.5) * 160 + 'px');
    el.style.setProperty('--dy', (Math.random() - 0.5) * 160 + 'px');
    el.style.setProperty('--rot', Math.random() * 720 - 360 + 'deg');
    document.body.appendChild(el);
    el.addEventListener('animationend', () => el.remove());
  }
}

// ===================== WRITE MODE =====================
function normalizeAnswer(str) {
  return str
    .toLowerCase()
    .trim()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/['']/g, "'")
    .replace(/\s+/g, ' ');
}

function levenshtein(a, b) {
  const m = a.length, n = b.length;
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[m][n];
}

function checkWriteAnswer(userInput, correctEn, item) {
  const userNorm = normalizeAnswer(userInput);
  const alternatives = correctEn.split(' / ').map(s => s.trim());

  // Pass 1: exact match after normalization
  for (const alt of alternatives) {
    const altNorm = normalizeAnswer(alt);
    if (userNorm === altNorm) return { status: 'correct', accepted: alt };
  }

  // Pass 2: Levenshtein on full string (typos)
  for (const alt of alternatives) {
    const altNorm = normalizeAnswer(alt);
    const dist = levenshtein(userNorm, altNorm);
    const maxDist = altNorm.length <= 5 ? 1 : altNorm.length <= 20 ? 2 : Math.min(Math.floor(altNorm.length * 0.15), 6);
    if (dist <= maxDist) return { status: 'almost', accepted: alt };
  }

  // Pass 3: keywords check (phrases with keywords field)
  if (item && item.keywords) {
    const userCompact = userNorm.replace(/\s+/g, '');
    const found = item.keywords.filter(kw => {
      const kwNorm = normalizeAnswer(kw);
      // Check both normal and compacted (lifejacket vs life jacket)
      if (userNorm.includes(kwNorm)) return true;
      if (userCompact.includes(kwNorm.replace(/\s+/g, ''))) return true;
      // Fuzzy: check each keyword word individually
      const kwWords = kwNorm.split(' ');
      return kwWords.every(w => userNorm.split(' ').some(uw => levenshtein(uw, w) <= 1));
    });
    if (found.length === item.keywords.length) return { status: 'almost', accepted: correctEn };
  }

  // Pass 4: word-by-word fuzzy matching (for longer texts)
  if (userNorm.length > 15) {
    const best = wordMatchScore(userNorm, alternatives);
    if (best.score >= 0.6) return { status: 'almost', accepted: best.accepted };
  }

  return { status: 'wrong' };
}

function wordMatchScore(userNorm, alternatives) {
  const STOP_WORDS = new Set(["a", "an", "the", "is", "are", "was", "were", "to", "of", "in", "on", "at", "it", "we", "you", "i", "do", "be", "and", "or", "but", "for", "not", "so", "if", "by", "up"]);
  const userWords = userNorm.replace(/[.,!?;:'"()]/g, '').split(' ').filter(w => w && !STOP_WORDS.has(w));

  let bestScore = 0;
  let bestAlt = alternatives[0];

  for (const alt of alternatives) {
    const altNorm = normalizeAnswer(alt);
    const altWords = altNorm.replace(/[.,!?;:'"()]/g, '').split(' ').filter(w => w && !STOP_WORDS.has(w));
    if (altWords.length === 0) continue;

    let matched = 0;
    const usedIndices = new Set();
    for (const aw of altWords) {
      let bestDist = Infinity;
      let bestIdx = -1;
      for (let i = 0; i < userWords.length; i++) {
        if (usedIndices.has(i)) continue;
        const d = levenshtein(aw, userWords[i]);
        if (d < bestDist) { bestDist = d; bestIdx = i; }
      }
      const threshold = aw.length <= 4 ? 1 : 2;
      if (bestDist <= threshold && bestIdx >= 0) {
        matched++;
        usedIndices.add(bestIdx);
      }
    }
    const score = matched / altWords.length;
    if (score > bestScore) { bestScore = score; bestAlt = alt; }
  }

  return { score: bestScore, accepted: bestAlt };
}

function showWriteQuestion() {
  if (currentIndex >= currentData.length) { endGame(); return; }

  writeAnswered = false;
  const item = currentData[currentIndex];

  document.getElementById('writeQuestionText').textContent = item.fr;
  const hintEl = document.getElementById('writeQuestionHint');
  if (item.hint) {
    hintEl.textContent = item.hint;
    hintEl.classList.remove('hidden');
  } else {
    hintEl.classList.add('hidden');
  }

  const input = document.getElementById('writeInput');
  input.value = '';
  input.disabled = false;
  input.className = 'write-input';
  input.focus();

  document.getElementById('writeSubmitBtn').disabled = false;
  document.getElementById('writeFeedback').classList.add('hidden');
  document.getElementById('writeFeedback').className = 'write-feedback hidden';
  document.getElementById('writeNextBtn').classList.add('hidden');
  document.getElementById('writeSpeakBtn').classList.add('hidden');
  document.getElementById('writeProgress').textContent =
    `${currentIndex + 1} / ${currentData.length}`;
}

function submitWriteAnswer() {
  if (writeAnswered) return;

  const input = document.getElementById('writeInput');
  const userAnswer = input.value.trim();
  if (!userAnswer) return;

  writeAnswered = true;
  input.disabled = true;
  document.getElementById('writeSubmitBtn').disabled = true;

  const item = currentData[currentIndex];
  const result = checkWriteAnswer(userAnswer, item.en, item);

  const feedback = document.getElementById('writeFeedback');
  feedback.classList.remove('hidden');

  if (result.status === 'correct') {
    goodCount++;
    input.classList.add('correct');
    feedback.className = 'write-feedback correct';
    feedback.textContent = 'Correct !';
    spawnConfetti(input);
    recordAnswer(item.fr, true);
  } else if (result.status === 'almost') {
    goodCount++;
    input.classList.add('almost');
    feedback.className = 'write-feedback almost';
    feedback.textContent = `Presque ! Tu as écrit « ${userAnswer} », la réponse exacte est « ${result.accepted} »`;
    recordAnswer(item.fr, true);
  } else {
    badCount++;
    input.classList.add('wrong');
    feedback.className = 'write-feedback wrong';
    feedback.textContent = `La bonne réponse : ${item.en}`;
    const qCard = document.getElementById('writeQuestionCard');
    qCard.classList.add('shake');
    setTimeout(() => qCard.classList.remove('shake'), 400);
    recordAnswer(item.fr, false);
  }

  currentIndex++;
  updateScoreBar();
  document.getElementById('writeNextBtn').classList.remove('hidden');
  if (ttsSupported) {
    document.getElementById('writeSpeakBtn').classList.remove('hidden');
    autoSpeak(item.en);
  }
}

function speakWriteAnswer() {
  const item = currentData[currentIndex - 1];
  if (item) speak(item.en, { manual: true });
}

function nextWriteQuestion() {
  showWriteQuestion();
}

function handleWriteKeys(e) {
  if (e.key === 'Enter') {
    e.preventDefault();
    if (!writeAnswered) {
      submitWriteAnswer();
    } else {
      nextWriteQuestion();
    }
  }
}

// ===================== AUDIO : SYNTHÈSE VOCALE =====================
const VOICE_PREFS_KEY = 'sailinglish_voice';
const ttsSupported = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
let voicePrefs = { accent: 'en-GB', auto: true };
try { Object.assign(voicePrefs, JSON.parse(localStorage.getItem(VOICE_PREFS_KEY) || '{}')); } catch { /* prefs invalides */ }
let ttsVoices = [];
let lastManualSpeak = { text: null, time: 0 };

function loadVoices() { ttsVoices = speechSynthesis.getVoices(); }
if (ttsSupported) {
  loadVoices();
  speechSynthesis.addEventListener('voiceschanged', loadVoices);
}

function normLang(l) { return (l || '').replace('_', '-').toLowerCase(); }

function pickVoice(lang) {
  const en = ttsVoices.filter(v => normLang(v.lang).startsWith('en'));
  const exact = en.filter(v => normLang(v.lang) === lang.toLowerCase());
  const pool = exact.length ? exact : en;
  // Privilégie les voix de meilleure qualité quand elles existent
  return pool.find(v => /natural|neural|premium|enhanced|siri/i.test(v.name))
    || pool.find(v => /google/i.test(v.name))
    || pool[0] || null;
}

// "Helm / Tiller" -> "Helm. Tiller." pour marquer une pause entre les alternatives
function toSpeechText(en) {
  return en.split(' / ').map(s => s.trim()).join('. ');
}

// manual: clic volontaire ; un 2e clic sur le même texte en moins de 4 s lit plus lentement
function speak(text, opts = {}) {
  if (!ttsSupported || !text) return;
  let slow = !!opts.slow;
  if (opts.manual) {
    const now = Date.now();
    if (lastManualSpeak.text === text && now - lastManualSpeak.time < 4000) slow = true;
    lastManualSpeak = { text: slow ? null : text, time: now };
  }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(toSpeechText(text));
  u.lang = voicePrefs.accent;
  const voice = pickVoice(voicePrefs.accent);
  if (voice) u.voice = voice;
  u.rate = slow ? 0.6 : 0.95;
  // Petit délai : certains navigateurs ignorent un speak() juste après cancel()
  setTimeout(() => speechSynthesis.speak(u), 50);
}

function autoSpeak(text) {
  if (voicePrefs.auto) speak(text);
}

function stopAudio() {
  if (ttsSupported) speechSynthesis.cancel();
  stopRecognition();
}

function saveVoicePrefs() {
  localStorage.setItem(VOICE_PREFS_KEY, JSON.stringify(voicePrefs));
  renderVoicePrefs();
}

function setAccent(accent) {
  voicePrefs.accent = accent;
  saveVoicePrefs();
  speak('Starboard tack');
}

function toggleAutoSpeak() {
  voicePrefs.auto = !voicePrefs.auto;
  saveVoicePrefs();
}

function renderVoicePrefs() {
  document.getElementById('voiceSection').classList.toggle('hidden', !ttsSupported);
  document.querySelectorAll('[data-accent]').forEach(b => b.classList.toggle('active', b.dataset.accent === voicePrefs.accent));
  const autoBtn = document.getElementById('autoSpeakBtn');
  autoBtn.classList.toggle('active', voicePrefs.auto);
  autoBtn.title = voicePrefs.auto ? 'Lecture automatique activée' : 'Lecture automatique désactivée';
}

renderVoicePrefs();

// ===================== ORAL MODE (reconnaissance vocale) =====================
const ORAL_MAX_TRIES = 3;
// Homophones fréquents que la reconnaissance renvoie à la place du terme nautique
const HOMOPHONES = {
  bow: ['bough'],
  sheet: ['sheets'],
  cleat: ['cleet'],
  luff: ['love', 'laugh'],
  leech: ['leach'],
  sail: ['sale'],
  mast: ['massed'],
  hull: ['hole', 'hall'],
  bilge: ['bulge'],
  boom: ['bloom'],
  reef: ['wreath'],
  tack: ['tuck', 'tag'],
  knot: ['not'],
  buoy: ['boy', 'booey'],
  helm: ['helm\'s'],
};

let recognition = null;
let isListening = false;
let oralTries = 0;
let oralScored = false;      // le résultat compté pour la session est fixé
let oralRepeatMode = false;  // modèle entendu : on répète pour la prononciation
let oralSucceeded = false;

// Clé phonétique simplifiée : rapproche des graphies qui sonnent pareil en anglais
function phoneticKey(str) {
  return normalizeAnswer(str)
    .replace(/[^a-z ]/g, '')
    .replace(/ough/g, 'o')
    .replace(/gh/g, '')
    .replace(/ph/g, 'f')
    .replace(/ck/g, 'k')
    .replace(/c(?=[eiy])/g, 's')
    .replace(/[cq]/g, 'k')
    .replace(/x/g, 'ks')
    .replace(/z/g, 's')
    .replace(/v/g, 'f')
    .replace(/w(?=[^aeiouy]|\b)/g, '')
    .replace(/e\b/g, '')
    .replace(/[aeiouy]+/g, 'a')
    .replace(/(.)\1+/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function compact(str) {
  return normalizeAnswer(str).replace(/[^a-z0-9]/g, '');
}

// Évalue une transcription. Retourne { status: 'correct' | 'almost' | 'wrong', accepted }
function checkSpokenAnswer(transcript, item) {
  const alternatives = item.en.split(' / ').map(s => s.trim());
  const heard = compact(transcript);

  for (const alt of alternatives) {
    if (heard === compact(alt)) return { status: 'correct', accepted: alt };
    const homos = HOMOPHONES[normalizeAnswer(alt)] || [];
    if (homos.some(h => compact(h) === heard)) return { status: 'correct', accepted: alt };
  }

  const written = checkWriteAnswer(transcript, item.en, item);
  if (written.status !== 'wrong') return written;

  // Proximité phonétique : accepté, mais signalé comme à comparer avec le modèle
  const heardKey = phoneticKey(transcript);
  for (const alt of alternatives) {
    const altKey = phoneticKey(alt);
    if (!altKey) continue;
    if (heardKey === altKey) return { status: 'almost', accepted: alt };
    if (altKey.length >= 6 && levenshtein(heardKey, altKey) <= 1) return { status: 'almost', accepted: alt };
  }
  return { status: 'wrong' };
}

function showOralQuestion() {
  if (currentIndex >= currentData.length) { endGame(); return; }
  stopRecognition();

  const item = currentData[currentIndex];
  oralTries = 0;
  oralScored = false;
  oralRepeatMode = false;
  oralSucceeded = false;

  document.getElementById('oralLabel').textContent = 'Dis en anglais :';
  document.getElementById('oralQuestionText').textContent = item.fr;
  const hintEl = document.getElementById('oralQuestionHint');
  hintEl.textContent = item.hint || '';
  hintEl.classList.toggle('hidden', !item.hint);
  document.getElementById('oralAnswer').classList.add('hidden');

  const supported = !!SpeechRecognitionAPI;
  document.getElementById('oralUnsupported').classList.toggle('hidden', supported);
  document.getElementById('micBtn').classList.toggle('hidden', !supported);
  document.getElementById('micBtn').disabled = false;
  setMicState(false);

  document.getElementById('oralHeard').classList.add('hidden');
  const feedback = document.getElementById('oralFeedback');
  feedback.className = 'write-feedback hidden';
  document.getElementById('oralActions').classList.remove('hidden');
  document.getElementById('oralListenBtn').classList.toggle('hidden', !ttsSupported && supported);
  document.getElementById('oralSkipBtn').classList.toggle('hidden', !supported);
  document.getElementById('oralSelfEval').classList.add('hidden');
  document.getElementById('oralNextBtn').classList.add('hidden');
  document.getElementById('oralProgress').textContent = `${currentIndex + 1} / ${currentData.length}`;
}

function revealOralAnswer() {
  const item = currentData[currentIndex];
  const ans = document.getElementById('oralAnswer');
  ans.textContent = item.en;
  ans.classList.remove('hidden');
}

function scoreOral(correct) {
  if (oralScored) return;
  oralScored = true;
  const item = currentData[currentIndex];
  if (correct) goodCount++; else badCount++;
  recordAnswer(item.fr, correct);
  updateScoreBar();
  document.getElementById('totalScore').textContent = (currentIndex + 1) + ' / ' + currentData.length;
  document.getElementById('oralNextBtn').classList.remove('hidden');
}

// Bouton "Écouter la réponse" : avant d'avoir réussi, ça compte comme un oubli
function oralListen() {
  const item = currentData[currentIndex];
  if (!SpeechRecognitionAPI) {
    // Auto-évaluation : révéler, lire, puis demander
    revealOralAnswer();
    speak(item.en, { manual: true });
    if (!oralScored) {
      document.getElementById('oralSelfEval').classList.remove('hidden');
      document.getElementById('oralSkipBtn').classList.add('hidden');
    }
    return;
  }
  if (!oralScored) enterRepeatMode();
  speak(item.en, { manual: true });
}

function oralGiveUp() {
  if (!oralScored) enterRepeatMode();
  autoSpeak(currentData[currentIndex].en);
}

function enterRepeatMode() {
  scoreOral(false);
  oralRepeatMode = true;
  revealOralAnswer();
  document.getElementById('oralLabel').textContent = 'Écoute puis répète :';
  document.getElementById('oralSkipBtn').classList.add('hidden');
  const feedback = document.getElementById('oralFeedback');
  feedback.className = 'write-feedback almost';
  feedback.textContent = 'Répète après le modèle pour travailler la prononciation.';
}

function oralSelfEval(knew) {
  scoreOral(knew);
  document.getElementById('oralSelfEval').classList.add('hidden');
}

function setMicState(listening) {
  isListening = listening;
  const btn = document.getElementById('micBtn');
  btn.classList.toggle('listening', listening);
  document.getElementById('micLabel').textContent = listening ? 'J\'écoute… (re-cliquer pour arrêter)' : (oralTries > 0 || oralRepeatMode ? 'Réessayer' : 'Parler');
}

function stopRecognition() {
  if (recognition) {
    try { recognition.abort(); } catch { /* déjà arrêtée */ }
    recognition = null;
  }
  if (isListening) setMicState(false);
}

function toggleListening() {
  if (!SpeechRecognitionAPI) return;
  if (isListening) { stopRecognition(); return; }
  if (oralSucceeded && !oralRepeatMode) return;
  if (ttsSupported) speechSynthesis.cancel();

  const rec = new SpeechRecognitionAPI();
  recognition = rec;
  rec.lang = voicePrefs.accent;
  rec.interimResults = true;
  rec.maxAlternatives = 5;
  rec.continuous = false;

  const heardEl = document.getElementById('oralHeard');
  let gotFinal = false;

  rec.onresult = (event) => {
    const result = event.results[event.results.length - 1];
    heardEl.classList.remove('hidden');
    heardEl.textContent = `Entendu : « ${result[0].transcript} »`;
    if (result.isFinal) {
      gotFinal = true;
      const transcripts = Array.from(result).map(r => r.transcript);
      handleOralResult(transcripts);
    }
  };

  rec.onerror = (event) => {
    const messages = {
      'not-allowed': 'Micro refusé : autoriser l\'accès au micro dans le navigateur.',
      'service-not-allowed': 'Reconnaissance vocale bloquée par le navigateur.',
      'no-speech': 'Rien entendu, réessaie en parlant plus près du micro.',
      'audio-capture': 'Aucun micro détecté.',
      'network': 'Reconnaissance vocale indisponible (connexion requise).',
    };
    if (event.error === 'aborted') return;
    const feedback = document.getElementById('oralFeedback');
    feedback.className = 'write-feedback wrong';
    feedback.textContent = messages[event.error] || `Erreur de reconnaissance (${event.error}).`;
  };

  rec.onend = () => {
    if (recognition === rec) recognition = null;
    setMicState(false);
    if (!gotFinal) heardEl.classList.toggle('hidden', !heardEl.textContent);
  };

  heardEl.textContent = '';
  heardEl.classList.add('hidden');
  try {
    rec.start();
    setMicState(true);
  } catch {
    setMicState(false);
  }
}

function handleOralResult(transcripts) {
  const item = currentData[currentIndex];
  const rank = { correct: 2, almost: 1, wrong: 0 };
  let best = { status: 'wrong' };
  let bestTranscript = transcripts[0];
  for (const t of transcripts) {
    const r = checkSpokenAnswer(t, item);
    if (rank[r.status] > rank[best.status]) { best = r; bestTranscript = t; }
  }

  const heardEl = document.getElementById('oralHeard');
  heardEl.classList.remove('hidden');
  heardEl.textContent = `Entendu : « ${bestTranscript} »`;
  const feedback = document.getElementById('oralFeedback');
  const card = document.getElementById('oralQuestionCard');

  if (best.status !== 'wrong') {
    oralSucceeded = true;
    if (oralRepeatMode) {
      feedback.className = 'write-feedback correct';
      feedback.textContent = 'Bien répété !';
    } else {
      scoreOral(true);
      revealOralAnswer();
      feedback.className = `write-feedback ${best.status}`;
      feedback.textContent = best.status === 'correct'
        ? (oralTries === 0 ? 'Parfait, compris du premier coup !' : 'Compris !')
        : `Compris, mais de justesse : compare avec le modèle (« ${best.accepted} »).`;
      document.getElementById('oralSkipBtn').classList.add('hidden');
      spawnConfetti(card);
      autoSpeak(item.en);
    }
    return;
  }

  oralTries++;
  card.classList.add('shake');
  setTimeout(() => card.classList.remove('shake'), 400);

  if (oralRepeatMode) {
    feedback.className = 'write-feedback wrong';
    feedback.textContent = 'Pas encore reconnu. Réécoute (2 clics = plus lent) et réessaie.';
  } else if (oralTries >= ORAL_MAX_TRIES) {
    enterRepeatMode();
    const fb = document.getElementById('oralFeedback');
    fb.className = 'write-feedback wrong';
    fb.textContent = `Pas reconnu après ${ORAL_MAX_TRIES} essais. Écoute le modèle et répète.`;
    autoSpeak(item.en);
  } else {
    feedback.className = 'write-feedback wrong';
    feedback.textContent = `Pas reconnu (essai ${oralTries}/${ORAL_MAX_TRIES}). Réessaie.`;
  }
  setMicState(false);
}

function nextOralQuestion() {
  if (!oralScored) return;
  currentIndex++;
  updateScoreBar();
  showOralQuestion();
}

function handleOralKeys(e) {
  if (e.key === 'Enter' && oralScored) {
    e.preventDefault();
    nextOralQuestion();
  } else if (e.key === ' ') {
    e.preventDefault();
    if (SpeechRecognitionAPI) toggleListening();
  }
}

// ===================== KEYBOARD SHORTCUTS =====================
document.addEventListener('keydown', handleKeyboard);

function handleKeyboard(e) {
  // Only act when game screen is visible
  if (document.getElementById('game').classList.contains('hidden')) return;

  // Quiz mode
  if (!document.getElementById('quizArea').classList.contains('hidden')) {
    handleQuizKeys(e);
  }
  // Flashcard mode
  else if (!document.getElementById('flashcardArea').classList.contains('hidden')) {
    handleFlashcardKeys(e);
  }
  // Write mode
  else if (!document.getElementById('writeArea').classList.contains('hidden')) {
    handleWriteKeys(e);
  }
  // Oral mode
  else if (!document.getElementById('oralArea').classList.contains('hidden')) {
    handleOralKeys(e);
  }
}

function handleQuizKeys(e) {
  const key = e.key;
  if (!answered && key >= '1' && key <= '4') {
    const btns = document.querySelectorAll('#optionsGrid .option-btn');
    const idx = parseInt(key) - 1;
    if (btns[idx]) btns[idx].click();
  } else if (answered && (key === 'Enter' || key === ' ')) {
    e.preventDefault();
    nextQuestion();
  }
}

function handleFlashcardKeys(e) {
  const key = e.key;
  if (key === ' ') {
    e.preventDefault();
    flipCard();
  } else if (cardFlipped && key === 'ArrowRight') {
    flashcardAnswer(true);
  } else if (cardFlipped && key === 'ArrowLeft') {
    flashcardAnswer(false);
  }
}

// ===================== UTILS =====================
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
