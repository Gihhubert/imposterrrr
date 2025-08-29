import { Mission } from "../types";
import { CODENAMES_WORDS } from "../constants";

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

const callApiFunction = async (action: string, payload: any) => {
    try {
        const response = await fetch('/.netlify/functions/gemini', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ action, payload }),
        });

        const responseData = await response.json();

        if (!response.ok) {
            throw new Error(responseData.error || `Request failed with status ${response.status}`);
        }

        return responseData;
    } catch (error) {
        console.error(`Error calling Netlify function for action '${action}':`, error);
        const errorMessage = error instanceof Error ? error.message : 'Unknown network error';
        // Prefix with apiError: to be handled by the UI
        throw new Error(`apiError:${errorMessage}`);
    }
};

export const generateWords = async (category: string): Promise<GameWords> => {
    return callApiFunction('generateWords', { category });
};

export const generateMissions = async (category: string, secretWord: string, playerCount: number): Promise<Mission[]> => {
    return callApiFunction('generateMissions', { category, secretWord, playerCount });
};

const shuffleArray = <T,>(array: T[]): T[] => {
    return array.map(value => ({ value, sort: Math.random() }))
        .sort((a, b) => a.sort - b.sort)
        .map(({ value }) => value);
};

export const generateCodenamesWords = async (): Promise<string[]> => {
    try {
        const words = await callApiFunction('generateCodenamesWords', {});
        // Basic validation to ensure we can proceed
        if (Array.isArray(words) && words.length === 25) {
            return words;
        }
        // If data is malformed, fall through to the catch block's fallback
        throw new Error("Received malformed word data from API.");
    } catch (error) {
        console.warn("Gemini API for Codenames failed, using fallback words.", error);
        return shuffleArray(CODENAMES_WORDS).slice(0, 25);
    }
};

export const generateContrarianQuestion = async (): Promise<ContrarianQuestion> => {
    return callApiFunction('generateContrarianQuestion', {});
};

export const generateSpyfallLocation = async (): Promise<string> => {
    const responseData = await callApiFunction('generateSpyfallLocation', {});
    if (typeof responseData.location !== 'string' || !responseData.location) {
        throw new Error('Invalid location data from API');
    }
    return responseData.location;
};