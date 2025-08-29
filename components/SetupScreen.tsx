import React, { useState } from 'react';
import { Button } from './Button';
import { Card } from './Card';
import { Language } from '../translations';
import { GameMode, GameType } from '../types';
import { AdvancedSettings } from './AdvancedSettings';
import { ThemeClasses } from '../constants';

interface SetupScreenProps {
    playerNames: string[];
    setPlayerNames: (names: string[]) => void;
    numberOfImposters: number;
    setNumberOfImposters: (num: number) => void;
    categories: string[];
    selectedCategories: string[];
    setSelectedCategories: (categories: string[]) => void;
    customCategories: string[];
    setCustomCategories: (categories: string[]) => void;
    giveImposterHint: boolean;
    setGiveImposterHint: (value: boolean) => void;
    timerDuration: number;
    setTimerDuration: (seconds: number) => void;
    onStartGame: () => void;
    error: string | null;
    language: Language;
    t: (key: any, ...args: any[]) => string;
    gameMode: GameMode;
    setGameMode: (mode: GameMode) => void;
    rolesConfig: { jester: boolean; accomplice: boolean; blank: boolean; spy: boolean; };
    setRolesConfig: (config: any) => void;
    gameType: GameType;
    theme: ThemeClasses;
}

export const SetupScreen: React.FC<SetupScreenProps> = (props) => {
    const {
        playerNames, setPlayerNames, numberOfImposters, setNumberOfImposters,
        categories, selectedCategories, setSelectedCategories, customCategories, setCustomCategories,
        giveImposterHint, setGiveImposterHint, timerDuration, setTimerDuration, 
        onStartGame, error, t, gameType, theme
    } = props;

    const [showAdvanced, setShowAdvanced] = useState(false);
    const [customCategoryInput, setCustomCategoryInput] = useState('');

    const handlePlayerNameChange = (index: number, name: string) => {
        const newPlayerNames = [...playerNames];
        newPlayerNames[index] = name;
        setPlayerNames(newPlayerNames);
    };

    const addPlayer = () => {
        if (playerNames.length < 12) {
            setPlayerNames([...playerNames, `${t('player')} ${playerNames.length + 1}`]);
        }
    };

    const removePlayer = (index: number) => {
        const minPlayers = gameType === 'codenames' ? 4 : 3;
        if (playerNames.length > minPlayers) {
            const newPlayerNames = playerNames.filter((_, i) => i !== index);
            setPlayerNames(newPlayerNames);
            if (gameType === 'imposter' && numberOfImposters > Math.floor(newPlayerNames.length / 2)) {
                setNumberOfImposters(Math.floor(newPlayerNames.length / 2));
            }
        }
    };

    const handleCategoryToggle = (category: string) => {
        const newSelected = selectedCategories.includes(category)
            ? selectedCategories.filter(c => c !== category)
            : [...selectedCategories, category];
        setSelectedCategories(newSelected);
    };
    
    const allCategories = [...new Set([...categories, ...customCategories])];

    const handleAddCustomCategory = () => {
        const newCat = customCategoryInput.trim();
        if (newCat && !allCategories.some(c => c.toLowerCase() === newCat.toLowerCase())) {
            setCustomCategories([...customCategories, newCat]);
            setSelectedCategories([...selectedCategories, newCat]);
            setCustomCategoryInput('');
        }
    };
    
    const maxImposters = Math.max(1, Math.floor(playerNames.length / 2));

    const isImposterGame = gameType === 'imposter';
    const isSpyfallGame = gameType === 'spyfall';
    const isCodenamesGame = gameType === 'codenames';
    const isContrarianGame = gameType === 'contrarian';
    const showCategories = isImposterGame;
    const minPlayers = isCodenamesGame ? 4 : 3;
    const showTimer = isImposterGame || isSpyfallGame || isContrarianGame;


    const getSetupInstructions = () => {
        switch(gameType) {
            case 'imposter': return t('setupInstructions');
            case 'spyfall': return t('spyfallSetupInstructions');
            case 'numberMaster': return t('numberMasterSetupInstructions');
            case 'codenames': return t('codenamesSetupInstructions');
            case 'contrarian': return t('contrarianSetupInstructions');
            default: return '';
        }
    }
    
    const isStartDisabled = () => {
        if (isCodenamesGame) {
            return playerNames.length < 4 || playerNames.length % 2 !== 0;
        }
        if (playerNames.length < 3) return true;
        if (showCategories && selectedCategories.length === 0) return true;
        return false;
    }

    return (
        <div className="flex flex-col space-y-6 animate-fade-in">
            <div className="text-center">
                <h2 className="text-2xl font-semibold text-white">{t('setupGame')}</h2>
                <p className="text-gray-400 mt-1">{getSetupInstructions()}</p>
            </div>
            
            <div>
                <label className="block mb-2 text-lg font-medium text-gray-300">{t('players')} ({playerNames.length})</label>
                <div className="space-y-2">
                    {playerNames.map((name, index) => (
                        <div key={index} className="flex items-center space-x-2">
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => handlePlayerNameChange(index, e.target.value)}
                                className={`w-full p-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-cyan-500 ${theme.ring}`}
                                placeholder={`${t('player')} ${index + 1}`}
                            />
                            <button onClick={() => removePlayer(index)} disabled={playerNames.length <= minPlayers} className="px-3 py-2 bg-red-600 rounded-md hover:bg-red-700 disabled:bg-gray-500 disabled:cursor-not-allowed text-white font-bold">&times;</button>
                        </div>
                    ))}
                </div>
                <button onClick={addPlayer} disabled={playerNames.length >= 12} className={`mt-2 w-full text-sm ${theme.text} hover:opacity-80 disabled:text-gray-500 disabled:cursor-not-allowed`}>
                    {t('addPlayer')}
                </button>
            </div>

            {showTimer && (
                 <div className="grid grid-cols-2 gap-4">
                    {isImposterGame && (
                        <div>
                            <label htmlFor="imposter-count" className="block mb-2 font-medium text-gray-300">
                            {t('imposterCount')}
                            </label>
                            <input 
                            id="imposter-count"
                            type="number"
                            min="1"
                            max={maxImposters}
                            value={numberOfImposters}
                            onChange={(e) => {
                                let val = parseInt(e.target.value, 10);
                                if (isNaN(val)) val = 1;
                                if (val > maxImposters) val = maxImposters;
                                if (val < 1) val = 1;
                                setNumberOfImposters(val);
                            }}
                            className="w-full p-2 bg-gray-700 border border-gray-600 rounded-lg"
                            />
                        </div>
                    )}
                    <div className={isImposterGame ? '' : 'col-span-2'}>
                        <label htmlFor="timer-duration" className="block mb-2 font-medium text-gray-300">
                            {t('timerMinutes')}
                        </label>
                        <input id="timer-duration" type="number" min="1" max="15" value={timerDuration / 60} onChange={(e) => setTimerDuration(parseInt(e.target.value, 10) * 60)} 
                        className="w-full p-2 bg-gray-700 border border-gray-600 rounded-lg"
                        />
                    </div>
                </div>
            )}
            
            
            {isImposterGame && (
                <>
                    <div>
                        <label className="flex items-center space-x-3 cursor-pointer">
                            <input type="checkbox" checked={giveImposterHint} onChange={(e) => setGiveImposterHint(e.target.checked)} className={`h-5 w-5 rounded bg-gray-700 border-gray-600 text-cyan-600 ${theme.ring}`} />
                            <span className="text-gray-300">{t('imposterGetsHint')}</span>
                        </label>
                    </div>
                    
                    <div className="border-t border-gray-700 pt-4">
                        <label className="flex items-center space-x-3 cursor-pointer">
                            <input type="checkbox" checked={showAdvanced} onChange={(e) => setShowAdvanced(e.target.checked)} className={`h-5 w-5 rounded bg-gray-700 border-gray-600 text-cyan-600 ${theme.ring}`}/>
                            <span className="text-gray-300 font-semibold">{t('advancedSettings')}</span>
                        </label>
                    </div>

                    {showAdvanced && <AdvancedSettings {...props} />}
                </>
            )}

            {showCategories && (
                <div>
                    <h3 className="mb-3 text-lg font-medium text-gray-300">{isImposterGame ? t('categories') : t('spyfallCategories')}</h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        {allCategories.map((category) => (
                            <button 
                                key={category} 
                                onClick={() => handleCategoryToggle(category)} 
                                className={`p-3 rounded-lg text-center font-semibold transition-all duration-200 ${selectedCategories.includes(category) ? `${theme.bg} text-white ring-2 ${theme.border} scale-105` : 'bg-gray-700 hover:bg-gray-600'}`}
                            >
                                {category}
                            </button>
                        ))}
                    </div>
                </div>
            )}


            {isImposterGame && (
                 <div className="border-t border-gray-700 pt-4">
                    <label htmlFor="custom-category" className="block mb-2 font-medium text-gray-300">{t('addCustomCategory')}</label>
                    <div className="flex items-center space-x-2">
                        <input
                            id="custom-category"
                            type="text"
                            value={customCategoryInput}
                            onChange={(e) => setCustomCategoryInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleAddCustomCategory()}
                            className={`w-full p-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:border-cyan-500 ${theme.ring}`}
                            placeholder={t('customCategoryPlaceholder')}
                        />
                        <button onClick={handleAddCustomCategory} className={`px-4 py-2 ${theme.bg} rounded-md ${theme.hoverBg} text-white font-semibold`}>{t('add')}</button>
                    </div>
                </div>
            )}


            {error && <p className="text-red-400 text-center font-semibold">{error}</p>}
            
            <div className="pt-4 space-y-3">
                 <Button onClick={onStartGame} disabled={isStartDisabled()} theme={theme}>
                    {t('startGame')}
                </Button>
            </div>
        </div>
    );
};