import { GameType, Role } from "./types";

export const CATEGORIES = {
    de: [
        "Geographie",
        "Gegenstände",
        "Berufe",
        "Dies und Das",
        "Prominente",
        "Filme und Serien"
    ],
    en: [
        "Geography",
        "Objects",
        "Professions",
        "This and That",
        "Celebrities",
        "Movies & TV Shows"
    ],
    fr: [
        "Géographie",
        "Objets",
        "Professions",
        "Divers",
        "Célébrités",
        "Films et séries"
    ],
    es: [
        "Geografía",
        "Objetos",
        "Profesiones",
        "Miscelánea",
        "Famosos",
        "Películas y Series"
    ],
    uk: [
        "Географія",
        "Предмети",
        "Професії",
        "Різне",
        "Знаменитості",
        "Фільми та серіали"
    ]
};

// This map helps to always send the German category to the AI, as the prompt is in German.
export const CATEGORY_MAP: { [key: string]: string } = {
    // English
    "Geography": "Geographie",
    "Objects": "Gegenstände",
    "Professions": "Berufe",
    "This and That": "Dies und Das",
    "Celebrities": "Prominente",
    "Movies & TV Shows": "Filme und Serien",
    // German
    "Geographie": "Geographie",
    "Gegenstände": "Gegenstände",
    "Berufe": "Berufe",
    "Dies und Das": "Dies und Das",
    "Prominente": "Prominente",
    "Filme und Serien": "Filme und Serien",
    // French
    "Géographie": "Geographie",
    "Objets": "Gegenstände",
    // FIX: Removed duplicate key "Professions" which is already defined under the English section.
    "Divers": "Dies und Das",
    "Célébrités": "Prominente",
    "Films et séries": "Filme und Serien",
    // Spanish
    "Geografía": "Geographie",
    // FIX: Added missing Spanish category mappings.
    "Objetos": "Gegenstände",
    "Profesiones": "Berufe",
    "Miscelánea": "Dies und Das",
    "Famosos": "Prominente",
    "Películas y Series": "Filme und Serien",
    // Ukrainian
    "Географія": "Geographie",
    "Предмети": "Gegenstände",
    "Професії": "Berufe",
    "Різне": "Dies und Das",
    "Знаменитості": "Prominente",
    "Фільми та серіали": "Filme und Serien"
};

export const ROLES: { [key in Role]?: { de: { name: string, description: string }, en: { name: string, description: string }, fr: { name: string, description: string }, es: { name: string, description: string }, uk: { name: string, description: string } } } = {
    Innocent: {
        de: { name: 'Unschuldig', description: 'Finde die Imposter!' },
        en: { name: 'Innocent', description: 'Find the imposters!' },
        fr: { name: 'Innocent', description: 'Trouvez les imposteurs !' },
        es: { name: 'Inocente', description: '¡Encuentra a los impostores!' },
        uk: { name: 'Мирний', description: 'Знайдіть самозванців!' }
    },
    Imposter: {
        de: { name: 'Imposter', description: 'Täusche die anderen und werde nicht erwischt.' },
        en: { name: 'Imposter', description: 'Deceive the others and don\'t get caught.' },
        fr: { name: 'Imposteur', description: 'Trompez les autres et ne vous faites pas attraper.' },
        es: { name: 'Impostor', description: 'Engaña a los demás y que no te atrapen.' },
        uk: { name: 'Самозванець', description: 'Обманюйте інших і не будьте спійманими.' }
    },
    Jester: {
        de: { name: 'Jester', description: 'Dein Ziel ist es, rausgewählt zu werden. Du gewinnst allein, wenn das passiert.' },
        en: { name: 'Jester', description: 'Your goal is to be voted out. You win alone if that happens.' },
        fr: { name: 'Bouffon', description: 'Votre objectif est de vous faire éliminer. Vous gagnez seul si cela se produit.' },
        es: { name: 'Bufón', description: 'Tu objetivo es que te eliminen. Ganas solo si eso sucede.' },
        uk: { name: 'Блазень', description: 'Ваша мета — бути вигнаним. Ви виграєте самі, якщо це станеться.' }
    },
    Accomplice: {
        de: { name: 'Komplize', description: 'Du bist unschuldig, aber kennst einen Imposter und musst ihm helfen zu gewinnen.' },
        en: { name: 'Accomplice', description: 'You are innocent, but you know an imposter and must help them win.' },
        fr: { name: 'Complice', description: 'Vous êtes innocent, mais vous connaissez un imposteur et devez l\'aider à gagner.' },
        es: { name: 'Cómplice', description: 'Eres inocente, pero conoces a un impostor y debes ayudarle a ganar.' },
        uk: { name: 'Спільник', description: 'Ви невинні, але знаєте самозванця і повинні допомогти йому перемогти.' }
    },
    Blank: {
        de: { name: 'Ahnungslos', description: 'Du bist unschuldig, hast aber kein Wort erhalten. Finde heraus, was es ist, um zu überleben!' },
        en: { name: 'Blank', description: 'You are innocent but received no word. Figure out what it is to survive!' },
        fr: { name: 'Ignorant', description: 'Vous êtes innocent mais n\'avez reçu aucun mot. Devinez ce que c\'est pour survivre !' },
        es: { name: 'En blanco', description: 'Eres inocente pero no recibiste ninguna palabra. ¡Averigua cuál es para sobrevivir!' },
        uk: { name: 'Без поняття', description: 'Ви невинні, але не отримали слова. З\'ясуйте, що це, щоб вижити!' }
    },
    Spy: {
        de: { name: 'Spion', description: 'Du bist unschuldig. Du kannst dir einmalig die Rolle eines zufälligen Mitspielers ansehen.' },
        en: { name: 'Spy', description: 'You are innocent. You can look at the role of one random player once.' },
        fr: { name: 'Espion', description: 'Vous êtes innocent. Vous pouvez regarder le rôle d\'un joueur aléatoire une fois.' },
        es: { name: 'Espía', description: 'Eres inocente. Puedes ver el rol de un jugador al azar una vez.' },
        uk: { name: 'Шпигун', description: 'Ви невинні. Ви можете один раз подивитися на роль випадкового гравця.' }
    },
    Spymaster: {
        de: { name: 'Spionage-Meister', description: 'Gib deinem Team Ein-Wort-Hinweise, damit sie eure Wörter erraten.' },
        en: { name: 'Spymaster', description: 'Give your team one-word clues to help them guess your words.' },
        fr: { name: 'Maître-Espion', description: 'Donnez à votre équipe des indices d\'un seul mot pour les aider à deviner vos mots.' },
        es: { name: 'Jefe de espías', description: 'Da a tu equipo pistas de una palabra para ayudarles a adivinar tus palabras.' },
        uk: { name: 'Майстер шпигунів', description: 'Дайте своїй команді підказки з одного слова, щоб допомогти їм вгадати ваші слова.' }
    },
    Operative: {
        de: { name: 'Agent', description: 'Deute die Hinweise deines Spionage-Meisters, um eure Wörter zu finden.' },
        en: { name: 'Operative', description: 'Interpret your Spymaster\'s clues to find your words.' },
        fr: { name: 'Agent', description: 'Interprétez les indices de votre Maître-Espion pour trouver vos mots.' },
        es: { name: 'Agente', description: 'Interpreta las pistas de tu Jefe de espías para encontrar tus palabras.' },
        uk: { name: 'Оперативник', description: 'Інтерпретуйте підказки вашого Майстра шпигунів, щоб знайти ваші слова.' }
    },
    Conformist: {
        de: { name: 'Konformist', description: 'Stimme für die unbeliebteste Antwort, um mit den anderen Konformisten zu gewinnen.' },
        en: { name: 'Conformist', description: 'Vote for the least popular answer to win with the other Conformists.' },
        fr: { name: 'Conformiste', description: 'Votez pour la réponse la moins populaire pour gagner avec les autres Conformistes.' },
        es: { name: 'Conformista', description: 'Vota por la respuesta menos popular para ganar con los otros Conformistas.' },
        uk: { name: 'Конформіст', description: 'Голосуйте за найменш популярну відповідь, щоб виграти разом з іншими конформістами.' }
    },
    Contrarian: {
        de: { name: 'Querdenker', description: 'Stimme für die beliebteste Antwort, um allein zu gewinnen.' },
        en: { name: 'Contrarian', description: 'Vote for the most popular answer to win alone.' },
        fr: { name: 'Contrariant', description: 'Votez pour la réponse la plus populaire pour gagner seul.' },
        es: { name: 'Contrario', description: 'Vota por la respuesta más popular para ganar solo.' },
        uk: { name: 'Протилежник', description: 'Голосуйте за найпопулярнішу відповідь, щоб виграти самостійно.' }
    },
};

export const CODENAMES_WORDS: string[] = [
    "Afrika", "Agent", "Luft", "Alien", "Alpen", "Amazonas", "Krankenwagen", "Amerika",
    "Engel", "Antarktis", "Apfel", "Arm", "Atlantis", "Australien", "Azteke", "Rücken",
    "Ball", "Banane", "Band", "Bank", "Bar", "Rinde", "Fledermaus", "Batterie",
    "Strand", "Bär", "Beat", "Bett", "Peking", "Glocke", "Gürtel", "Berlin",
    "Beere", "Rechnung", "Block", "Brett", "Bolzen", "Bombe", "Bindung", "Ausleger",
    "Stiefel", "Flasche", "Bogen", "Box", "Brücke", "Pinsel", "Schnalle", "Käfer",
    "Büffel", "Wanze", "Gebäude", "Kugel", "Butler", "Kabel", "Kaktus", "Kuchen",
    "Kalifornien", "Kamera", "Kanada", "Hauptstadt", "Auto", "Karte", "Karotte", "Casino",
    "Besetzung", "Katze", "Zelle", "Zentaur", "Zentrum", "Stuhl", "Wechsel", "Ladung",
    "Scheck", "Brust", "Huhn", "China", "Schokolade", "Kirche", "Kreis", "Klippe",
    "Umhang", "Uhr", "Wolke", "Keule", "Mantel", "Code", "Kälte", "Comic",
    "Verbindung", "Koch", "Kupfer", "Baumwolle", "Hof", "Abdeckung", "Kran", "Absturz",
    "Cricket", "Kreuz", "Krone", "Zyklus", "Tscheche", "Tanz", "Datum", "Tag",
    "Tod", "Deck", "Grad", "Diamant", "Würfel", "Dinosaurier", "Krankheit", "Arzt",
    "Hund", "Zeichnen", "Traum", "Kleid", "Tropfen", "Ente", "Zwerg", "Adler",
    "Ägypten", "Botschaft", "Motor", "England", "Europa", "Auge", "Gesicht", "Messe",
    "Fall", "Fan", "Zaun", "Feld", "Kämpfer", "Figur", "Akte", "Film",
    "Feuer", "Fisch", "Wohnung", "Fliege", "Fuß", "Macht", "Wald", "Gabel",
    "Frankreich", "Gas", "Genie", "Deutschland", "Geist", "Riese", "Glas", "Handschuh",
    "Gold", "Anmut", "Gras", "Griechenland", "Grün", "Boden", "Schinken", "Hand",
    "Falke", "Kopf", "Herz", "Hubschrauber", "Himalaja", "Loch", "Hollywood", "Honig",
    "Kapuze", "Haken", "Horn", "Pferd", "Hufeisen", "Krankenhaus", "Hotel", "Eis",
    "Eiscreme", "Indien", "Eisen", "Elfenbein", "Jacke", "Marmelade", "Jet", "Jupiter",
    "Känguru", "Fänger", "Schlüssel", "Kind", "König", "Kiwi", "Messer", "Ritter",
    "Labor", "Runde", "Laser", "Anwalt", "Blei", "Zitrone", "Leprechaun", "Brief",
    "Leben", "Licht", "Glied", "Linie", "Verbindung", "Löwe", "Wurf", "Schloss",
    "Blockhaus", "London", "Glück", "Briefkasten", "Post", "Mammut", "Ahorn", "Marmor",
    "Marsch", "Maske", "Masse", "Streichholz", "Quecksilber", "Mexiko", "Mikroskop", "Millionär",
    "Mine", "Minze", "Rakete", "Maulwurf", "Mond", "Moskau", "Berg", "Maus",
    "Maul", "Becher", "Nagel", "Nadel", "Netz", "New York", "Nacht", "Ninja",
    "Note", "Roman", "Krankenschwester", "Nuss", "Oktopus", "Öl", "Olive", "Olympus",
    "Oper", "Orange", "Orgel", "Handfläche", "Pfanne", "Hose", "Papier", "Fallschirm",
    "Park", "Teil", "Pass", "Paste", "Pinguin", "Phoenix", "Klavier", "Pickel",
    "Pilot", "Anstecknadel", "Pfeife", "Pirat", "Pistole", "Grube", "Tonhöhe", "Flugzeug",
    "Plastik", "Platte", "Schnabeltier", "Spiel", "Handlung", "Punkt", "Gift", "Stange",
    "Polizei", "Pool", "Veranda", "Pfund", "Presse", "Prinzessin", "Pumpe", "Schüler",
    "Pyramide", "Königin", "Schläger", "Strahl", "Revolution", "Ring", "Robin", "Roboter",
    "Felsen", "Rom", "Wurzel", "Rose", "Reihe", "Lineal", "Satellit", "Saturn",
    "Skala", "Schule", "Wissenschaftler", "Skorpion", "Leinwand", "Schrei", "Siegel", "Server",
    "Schatten", "Shakespeare", "Hai", "Schiff", "Schuh", "Laden", "Schuss", "Waschbecken",
    "Skate", "Piste", "Pantoffel", "Schlag", "Geruch", "Rauch", "Schlange", "Schnee",
    "Schneemann", "Socke", "Soldat", "Seele", "Ton", "Raum", "Zauber", "Spinne",
    "Spike", "Wirbelsäule", "Fleck", "Frühling", "Spion", "Quadrat", "Stadion", "Stab",
    "Staat", "Stock", "Stern", "Statue", "Dampf", "Stahl", "Stethoskop", "Stock",
    "Magen", "Sturm", "Saite", "U-Boot", "Anzug", "Superheld", "Schaukel", "Schalter",
    "Tisch", "Tafel", "Etikett", "Schwanz", "Zapfen", "Lehrer", "Teleskop", "Tempel",
    "Theater", "Dieb", "Daumen", "Zecke", "Zeit", "Tokio", "Tomate", "Fackel",
    "Turm", "Spur", "Zug", "Dreieck", "Stolpern", "Lastwagen", "Röhre", "Truthahn",
    "Unternehmer", "Einhorn", "Staubsauger", "Van", "Tierarzt", "Wake", "Wand", "Krieg",
    "Waschmaschine", "Washington", "Uhr", "Wasser", "Welle", "Netz", "Brunnen", "Wal",
    "Peitsche", "Wind", "Hexe", "Wurm", "Hof"
];

// --- THEME ---

export interface ThemeClasses {
    bg: string;
    hoverBg: string;
    text: string;
    border: string;
    ring: string;
    hoverBorder: string;
}

const themes: { [key in GameType]: ThemeClasses } = {
    imposter: {
        bg: 'bg-cyan-600',
        hoverBg: 'hover:bg-cyan-700',
        text: 'text-cyan-400',
        border: 'border-cyan-500',
        ring: 'focus:ring-cyan-500',
        hoverBorder: 'hover:border-cyan-500',
    },
    spyfall: {
        bg: 'bg-yellow-600',
        hoverBg: 'hover:bg-yellow-700',
        text: 'text-yellow-400',
        border: 'border-yellow-500',
        ring: 'focus:ring-yellow-500',
        hoverBorder: 'hover:border-yellow-500',
    },
    numberMaster: {
        bg: 'bg-purple-600',
        hoverBg: 'hover:bg-purple-700',
        text: 'text-purple-400',
        border: 'border-purple-500',
        ring: 'focus:ring-purple-500',
        hoverBorder: 'hover:border-purple-500',
    },
    codenames: {
        bg: 'bg-gray-600',
        hoverBg: 'hover:bg-gray-700',
        text: 'text-gray-300',
        border: 'border-gray-500',
        ring: 'focus:ring-gray-400',
        hoverBorder: 'hover:border-gray-500',
    },
    contrarian: {
        bg: 'bg-orange-600',
        hoverBg: 'hover:bg-orange-700',
        text: 'text-orange-400',
        border: 'border-orange-500',
        ring: 'focus:ring-orange-500',
        hoverBorder: 'hover:border-orange-500',
    }
};

export const getThemeClasses = (gameType: GameType | null): ThemeClasses => {
    return themes[gameType ?? 'imposter'];
};