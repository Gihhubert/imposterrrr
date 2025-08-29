import { GoogleGenAI, Type } from "@google/genai";
import type { Handler, HandlerEvent } from "@netlify/functions";
import type { Mission } from "../../types";

interface GameWords {
    secretWordDE: string;
    secretWordEN: string;
    hintWordDE: string;
    hintWordEN: string;
}

interface ContrarianQuestion {
    question: string;
    options: string[];
}

const GEMINI_MODEL = "gemini-2.5-flash";
let ai: GoogleGenAI;

const getAiInstance = () => {
    if (!ai) {
        if (!process.env.API_KEY) {
            throw new Error("API key is not configured on the server.");
        }
        ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    }
    return ai;
};


const callGeminiApi = async (prompt: string, schema: any) => {
    try {
        const genAI = getAiInstance();
        const response = await genAI.models.generateContent({
            model: GEMINI_MODEL,
            contents: prompt,
            config: {
                temperature: 1.0,
                responseMimeType: "application/json",
                responseSchema: schema,
            },
        });
        
        const jsonText = response.text;
        if (!jsonText) {
             throw new Error("Empty response from API.");
        }
        return JSON.parse(jsonText);

    } catch (error) {
        console.error("Error calling Gemini API:", error);
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        
        if (errorMessage.toLowerCase().includes('api key not valid')) {
             throw new Error(`Invalid API Key configured on the server.`);
        }
        throw new Error(errorMessage);
    }
};

const generateWords = async (category: string): Promise<GameWords> => {
    const prompt = `Du bist ein kreativer Spiel-Assistent. Deine Aufgabe ist es, ein Wortpaar für das Spiel "Imposter" zu generieren. Kategorie: "${category}".

Um Wiederholungen zu vermeiden und für Überraschung zu sorgen, folge diesem Denkprozess:
1.  **Anti-Liste:** Denke an die 10 offensichtlichsten Wörter für die Kategorie "${category}". Diese darfst du NICHT verwenden.
2.  **Kreativer Sprung:** Wähle stattdessen ein interessantes, unerwartetes, aber immer noch passendes Wort ("secretWord").
3.  **Hinweis-Wort:** Erstelle ein "hintWord", das eine subtile Assoziation zum "secretWord" ist, aber kein Synonym. Es soll den Imposter auf eine falsche Fährte locken.

Beispiel:
Kategorie: "Geographie"
- Anti-Liste (intern): Berg, Fluss, See, Stadt, Land...
- Kreatives "secretWord": "Äquator"
- Passendes "hintWord": "Taille" (weil es um die "Taille" der Erde geht)

Gib das Ergebnis als deutsches und englisches Wortpaar im JSON-Format zurück.`;

    const schema = {
        type: Type.OBJECT,
        properties: {
            secretWordDE: { type: Type.STRING },
            secretWordEN: { type: Type.STRING },
            hintWordDE: { type: Type.STRING },
            hintWordEN: { type: Type.STRING },
        },
        required: ["secretWordDE", "secretWordEN", "hintWordDE", "hintWordEN"]
    };

    const data = await callGeminiApi(prompt, schema);
    
    if (
        !data.secretWordDE || !data.secretWordEN ||
        !data.hintWordDE || !data.hintWordEN
    ) {
        throw new Error("Invalid data structure from Gemini API.");
    }

    return data as GameWords;
};

const generateMissions = async (category: string, secretWord: string, playerCount: number): Promise<Mission[]> => {
    const prompt = `
        Du bist Spielleiter für das Social-Deduction-Spiel 'Imposter Spiel'.
        Das geheime Wort ist "${secretWord}" (Kategorie: "${category}").
        Generiere ${playerCount} einzigartige, subtile und kreative geheime Missionen für die Spieler.
        Jede Mission muss etwas sein, das ein Spieler erreichen kann, während er seinen Ein-Wort-Hinweis gibt.
        Die Missionen sollen für leichte Verwirrung oder falsche Fährten sorgen und MÜSSEN kurz sein (max. 10 Wörter).
        GUTE BEISPIELE: Gib einen Hinweis, der ein Tier ist. Benutze einen Hinweis, der mit 'S' beginnt.
        Gib das Ergebnis als JSON-Array von Objekten zurück. Jedes Objekt muss eine "de" und "en" Übersetzung haben.
    `;

    const schema = {
        type: Type.ARRAY,
        items: {
            type: Type.OBJECT,
            properties: {
                de: { type: Type.STRING },
                en: { type: Type.STRING },
            },
            required: ["de", "en"]
        }
    };

    const data = await callGeminiApi(prompt, schema);

    if (!Array.isArray(data) || data.some(item => typeof item.de !== 'string' || typeof item.en !== 'string')) {
        throw new Error("Invalid mission data structure from Gemini API.");
    }

    return data as Mission[];
};

const generateCodenamesWords = async (): Promise<string[]> => {
    const prompt = `Generiere exakt 25 einzigartige, deutsche Substantive für das Spiel "Codenames". Die Wörter sollten gebräuchlich, eindeutig und nicht mehrdeutig sein. Mische die Themenbereiche gut (z.B. Natur, Technik, Alltag, Berufe, Orte). Gib keine Eigennamen oder sehr abstrakte Konzepte aus.

Gib das Ergebnis als JSON-Array mit genau 25 Strings zurück.`;

    const schema = {
        type: Type.ARRAY,
        items: {
            type: Type.STRING
        }
    };
    
    const data = await callGeminiApi(prompt, schema);

    if (!Array.isArray(data) || data.length !== 25 || data.some(item => typeof item !== 'string')) {
        throw new Error("Invalid Codenames words data structure from Gemini API.");
    }

    return data as string[];
};

const generateContrarianQuestion = async (): Promise<ContrarianQuestion> => {
    const prompt = `
        Erstelle eine lustige, subjektive oder zum Nachdenken anregende Frage für ein Partyspiel namens "Querdenker".
        Die Frage muss zum Diskutieren anregen.
        Generiere außerdem 4 passende und unterschiedliche Antwortmöglichkeiten für diese Frage.
        Gib das Ergebnis als JSON-Objekt zurück, das einen "question"-String und ein "options"-Array von Strings enthält.
        Beispiel: {"question": "Welches Superfood ist am meisten überbewertet?", "options": ["Grünkohl", "Avocado", "Chiasamen", "Quinoa"]}
    `;
    
    const schema = {
        type: Type.OBJECT,
        properties: {
            question: { type: Type.STRING },
            options: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
            }
        },
        required: ["question", "options"]
    };

    const data = await callGeminiApi(prompt, schema);

    if (!data.question || !Array.isArray(data.options) || data.options.length < 3) {
        throw new Error("Invalid question data structure from Gemini API.");
    }
    
    return data as ContrarianQuestion;
};

const generateSpyfallLocation = async (): Promise<{ location: string }> => {
    const prompt = `Du bist die Wortgenerator-KI für ein Spyfall-Spiel. Deine einzige Aufgabe ist es, EINEN neuen, allgemein bekannten Ort oder eine Umgebung zu generieren, die sich für Spyfall eignet.

Regeln:
- Der Begriff MUSS 1-2 Wörter lang sein.
- KEINE Erklärungen, KEINE Satzzeichen, KEINE einleitenden Sätze.
- Beispiele für gute Antworten: "Raumstation", "U-Boot", "Zirkus", "Filmset".

Gib den Ort als deutsches Wort im JSON-Format zurück.`;
    
    const schema = {
        type: Type.OBJECT,
        properties: {
            location: { 
                type: Type.STRING,
                description: "Ein Ort für das Spyfall-Spiel, 1-2 Wörter lang, auf Deutsch."
            },
        },
        required: ["location"]
    };

    const data = await callGeminiApi(prompt, schema);
    
    if (!data.location || typeof data.location !== 'string') {
        throw new Error("Invalid location data structure from Gemini API.");
    }

    return { location: data.location };
};


const handler: Handler = async (event: HandlerEvent) => {
    if (event.httpMethod !== 'POST') {
        return { statusCode: 405, body: JSON.stringify({ error: 'Method Not Allowed' }) };
    }

    try {
        const body = JSON.parse(event.body || '{}');
        const { action, payload } = body;

        let data;

        if (action === 'generateWords') {
            const { category } = payload;
            data = await generateWords(category);
        } else if (action === 'generateMissions') {
            const { category, secretWord, playerCount } = payload;
            data = await generateMissions(category, secretWord, playerCount);
        } else if (action === 'generateCodenamesWords') {
            data = await generateCodenamesWords();
        } else if (action === 'generateContrarianQuestion') {
            data = await generateContrarianQuestion();
        } else if (action === 'generateSpyfallLocation') {
            data = await generateSpyfallLocation();
        } else {
            return {
                statusCode: 400,
                body: JSON.stringify({ error: "Invalid action specified." }),
            };
        }
        
        return {
            statusCode: 200,
            body: JSON.stringify(data),
            headers: { 'Content-Type': 'application/json' },
        };

    } catch (error) {
        console.error("Error in Netlify function:", error);
        const errorMessage = error instanceof Error ? error.message : "An unknown error occurred on the server.";
        return {
            statusCode: 500,
            body: JSON.stringify({ error: errorMessage }),
        };
    }
};

export { handler };