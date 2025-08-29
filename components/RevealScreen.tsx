import React, { useState, useEffect } from 'react';
import { Player, TobiDecision, SpyDecision, GameData } from '../types';
import { Button } from './Button';
import { Card } from './Card';
import { Language } from '../translations';
import { ROLES, ThemeClasses } from '../constants';

interface RevealScreenProps {
    player: Player;
    gameData: GameData;
    onNext: () => void;
    isLastPlayer: boolean;
    language: Language;
    t: (key: any, ...args: any[]) => string;
    isTobiTurn?: boolean;
    onTobiDecision?: (decision: TobiDecision) => void;
    isSpyTurn?: boolean;
    onSpyDecision?: (decision: SpyDecision) => void;
    theme: ThemeClasses;
}

export const RevealScreen: React.FC<RevealScreenProps> = ({ 
    player, 
    gameData,
    onNext, 
    isLastPlayer, 
    language,
    t,
    isTobiTurn,
    onTobiDecision,
    isSpyTurn,
    onSpyDecision,
    theme
}) => {
    const [isWordVisible, setIsWordVisible] = useState(false);
    const [isTranslationVisible, setIsTranslationVisible] = useState(false);
    const [spyDecision, setSpyDecision] = useState<SpyDecision | null>(null);

    const { gameType } = gameData;
    const isImposterGame = gameType === 'imposter';


    useEffect(() => {
        // Reset local state when player changes
        setIsWordVisible(false);
        setIsTranslationVisible(false);
        setSpyDecision(null);
    }, [player.id]);

    const handleReveal = () => setIsWordVisible(true);

    const handleNext = () => {
        onNext();
    };
    
    const handleSpyChoice = (decision: SpyDecision) => {
        if (onSpyDecision) {
            onSpyDecision(decision);
        }
        setSpyDecision(decision);
    };

    const renderSpecialTurn = (
        title: string,
        description: string,
        choices: { text: string; onClick: () => void; className?: string, variant?: 'primary' | 'secondary' }[]
    ) => {
        if (!isWordVisible) {
            return (
                <div className="flex flex-col items-center justify-center text-center min-h-[400px]">
                    <Card className="w-full max-w-md text-center p-8">
                        <h2 className="text-3xl font-bold text-white mb-2">{player.name}{t('yourTurn')}</h2>
                        <p className="text-gray-400 mt-0 mb-8">{t('lookAway')}</p>
                    </Card>
                    <div className="w-full max-w-xs mt-8">
                        <Button onClick={handleReveal} theme={theme}>
                            {t('revealPower')}
                        </Button>
                    </div>
                </div>
            );
        }
        return (
            <div className="flex flex-col items-center justify-center text-center min-h-[400px] animate-fade-in">
                 <Card className="w-full max-w-md text-center p-8 bg-gray-900 border-yellow-500 border-2">
                    <h2 className="text-3xl font-bold text-yellow-400 mb-4 animate-pulse">{title}</h2>
                    <p className="text-gray-300 mb-8">{description}</p>
                    <div className="flex flex-col space-y-4">
                        {choices.map(choice => (
                             <Button key={choice.text} onClick={choice.onClick} className={choice.className} variant={choice.variant || 'primary'} theme={theme}>
                                {choice.text}
                            </Button>
                        ))}
                    </div>
                </Card>
            </div>
        );
    };

    if (isTobiTurn && onTobiDecision) {
        return renderSpecialTurn(
            t('tobiPower'),
            t('tobiChooseWisely'),
            [
                { text: t('tobiChoiceAllInnocent'), onClick: () => onTobiDecision('all_innocent'), className: 'bg-green-600 hover:bg-green-700' },
                { text: t('tobiChoiceAllImposters'), onClick: () => onTobiDecision('all_imposters'), className: 'bg-red-600 hover:bg-red-700' },
                { text: t('tobiChoiceNormalGame'), onClick: () => onTobiDecision('normal'), variant: 'secondary' }
            ]
        );
    }
    
    const renderSpyChoice = () => {
        // If a spy target has been set, show the result
        if (player.spyTarget) {
            const targetRoleName = ROLES[player.spyTarget.role]![language].name;
            const targetRoleColor = player.spyTarget.role === 'Imposter' ? 'text-red-400' : 'text-green-400';

            return (
                <div className="mt-4 pt-4 border-t border-gray-700 text-center animate-fade-in">
                    <p className="text-lg text-yellow-300">
                        {t('spyResult', player.spyTarget.name)} <span className={`font-bold ${targetRoleColor}`}>{targetRoleName}!</span>
                    </p>
                </div>
            )
        }
        
        // If the decision was to skip, show that confirmation
        if (spyDecision === 'skip') {
            return (
                <div className="mt-4 pt-4 border-t border-gray-700 text-center animate-fade-in">
                    <p className="text-lg text-yellow-300">{t('spyChoiceConfirmSkip')}</p>
                </div>
            );
        }

        // Otherwise, show the choice buttons
        return (
             <div className="mt-4 pt-4 border-t border-gray-700 animate-fade-in">
                <h3 className="text-yellow-400 font-bold mb-2">{t('spyPower')}</h3>
                 <div className="space-y-3">
                     <Button onClick={() => handleSpyChoice('use')} variant="primary" className="bg-purple-600 hover:bg-purple-700" theme={theme}>
                        {t('spyChoiceUse')}
                    </Button>
                    <Button onClick={() => handleSpyChoice('skip')} variant="secondary" theme={theme}>
                        {t('spyChoiceSkip')}
                    </Button>
                 </div>
             </div>
        );
    }


    const isEnglish = language === 'en';
    const translationLangLabel = isEnglish ? 'DE' : 'EN';
    let translatedWord = '';

    if (isImposterGame && player?.word) {
        if (player.word === gameData.hintWordDE || player.word === gameData.hintWordEN) {
             translatedWord = isEnglish ? gameData.secretWordDE! : gameData.secretWordEN!;
        } else {
             translatedWord = isEnglish ? gameData.secretWordDE! : gameData.secretWordEN!;
        }
    }
    
    const roleName = player ? ROLES[player.role]?.[language]?.name ?? player.role : '';
    const roleColor = player?.isImposter || player?.role === 'Contrarian' ? 'text-red-500' : (player?.role === 'Jester' ? 'text-purple-400' : (player?.role === 'Spy' ? 'text-yellow-400' : (player?.role === 'Gamemaster' ? 'text-cyan-400' : 'text-green-400')));
    
    const wordLength = player?.word?.length ?? 0;
    const wordSizeClass = wordLength > 28 ? 'text-2xl' : wordLength > 20 ? 'text-3xl' : wordLength > 14 ? 'text-4xl' : 'text-5xl';
    
    const renderSpyfallContent = () => {
        if (player.role === 'Spy') {
            return (
                <>
                    <p className={`text-2xl font-bold ${roleColor} animate-pulse`}>
                        🕵️ {t('youAreTheSpy')}
                    </p>
                    <p className="text-gray-400 italic mt-2 mb-4">{t('spyfallRoleDescription')}</p>
                </>
            );
        }
        return (
            <>
                <p className={`text-2xl font-bold ${roleColor} animate-pulse`}>
                   😇 {t('spyfallInnocentTitle')}
                </p>
                <p className="text-gray-400 italic mt-2 mb-4">{t('spyfallInnocentGoal')}</p>
                <div className="my-4 min-h-[6rem]">
                    <p className="text-lg text-gray-400">{t('yourLocationIs')}</p>
                    <h3 className={`font-bold my-2 text-yellow-400 tracking-widest uppercase whitespace-nowrap ${wordSizeClass}`}>{player.word}</h3>
                </div>
            </>
        );
    };

    const renderNumberMasterContent = () => {
         if (player.role === 'Gamemaster') {
            return (
                <>
                    <p className={`text-2xl font-bold ${roleColor} animate-pulse`}>
                       👑 {t('youAreThe')} {roleName}!
                    </p>
                    <p className="text-gray-400 italic mt-2 mb-4">{t('gamemasterGoal')}</p>
                </>
            );
        }
        return (
             <>
                <p className="text-gray-400 italic mt-2 mb-4">{t('numberMasterPlayerGoal')}</p>
                <div className="my-4 min-h-[6rem]">
                    <p className="text-lg text-gray-400">{t('yourNumberIs')}</p>
                    <h3 className={`font-mono font-bold my-2 text-yellow-400 tracking-widest text-8xl`}>{player.number}</h3>
                </div>
            </>
        )
    }

    const renderImposterContent = () => (
        <>
            <p className={`text-2xl font-bold ${roleColor} animate-pulse`}>
               {player.role === 'Spy' ? '🕵️' : (player.isImposter ? '🕵️' : '😇')} {t('youAre')} {roleName}!
            </p>
            <p className="text-gray-400 italic mt-2 mb-4">{t('roleDescription', player.role, language)}</p>

            <div className="my-4 min-h-[6rem]">
                {player.word ? (
                    <>
                        <p className="text-lg text-gray-400">{player.isImposter && gameData.giveImposterHint ? t('yourHintIs') : t('yourWordIs')}</p>
                        <h3 className={`font-bold my-2 text-yellow-400 tracking-widest uppercase whitespace-nowrap ${wordSizeClass}`}>{player.word}</h3>
                    </>
                ) : (
                     <p className="text-lg text-gray-400 mt-4">{t('noHint')}</p>
                )}
            </div>

            {player.accompliceTarget && (
                <p className="text-md text-yellow-300 border-t border-gray-700/50 pt-3 mt-3">{t('accompliceInfo', player.accompliceTarget)}</p>
            )}
            
            {player.mission && (
                <div className="mt-4 pt-4 border-t border-gray-700/50 text-center animate-fade-in">
                    <h4 className="text-lg font-semibold text-teal-300">{t('yourMissionIs')}</h4>
                    <p className="text-md text-white italic mt-1">"{player.mission[language]}"</p>
                </div>
            )}

            {player.secretMessage && (
                <p className="text-sm text-red-300 italic border-t border-gray-700 pt-3 mt-3 animate-pulse">"{player.secretMessage}"</p>
            )}
            
            {isSpyTurn && onSpyDecision && renderSpyChoice()}

            {translatedWord && !isSpyTurn && !player.mission && (
                 <div className="mt-4 pt-4 border-t border-gray-700">
                    <button
                        onClick={() => setIsTranslationVisible(!isTranslationVisible)}
                        className={`px-3 py-1 text-sm bg-gray-700 ${theme.text} rounded-full hover:bg-gray-600 transition-colors`}
                    >
                        {isTranslationVisible ? t('hideTranslation') : `${t('showTranslation')} (${translationLangLabel})`}
                        <span className="ml-2 font-sans">→</span>
                    </button>
                    {isTranslationVisible && (
                        <p className="text-xl font-bold mt-2 text-yellow-300 tracking-wider uppercase animate-fade-in">
                            {translatedWord}
                        </p>
                    )}
                </div>
            )}
        </>
    );
    
    const renderCodenamesContent = () => {
        const teamColor = player.team === 'red' ? 'text-red-500' : 'text-blue-500';
        const teamName = player.team === 'red' ? t('redTeam') : t('blueTeam');
        return (
             <>
                <p className={`text-2xl font-bold ${teamColor}`}>
                   {t('youAreOnThe')} {teamName}!
                </p>
                <p className="text-gray-400 italic mt-4 mb-2 text-xl">{t('yourRoleIs')}</p>
                <p className="font-bold text-3xl text-yellow-300 animate-pulse">{roleName}</p>
                <p className="text-gray-400 italic mt-4 mb-4">{t('roleDescription', player.role, language)}</p>
            </>
        )
    };

    const renderContrarianContent = () => {
        const goalText = player.role === 'Contrarian' ? t('contrarianGoal') : t('conformistGoal');
        return (
            <>
                <p className={`text-2xl font-bold ${roleColor} animate-pulse`}>
                   {player.role === 'Contrarian' ? '🤔' : '😇'} {t('youAre')} {roleName}!
                </p>
                <p className="text-gray-300 italic mt-4 mb-4 text-md">{goalText}</p>
            </>
        )
    };

    const renderContent = () => {
        switch(gameType) {
            case 'imposter': return renderImposterContent();
            case 'spyfall': return renderSpyfallContent();
            case 'numberMaster': return renderNumberMasterContent();
            case 'codenames': return renderCodenamesContent();
            case 'contrarian': return renderContrarianContent();
            default: return null;
        }
    }

    return (
        <div className="flex flex-col items-center justify-center text-center min-h-[400px]">
            {!isWordVisible ? (
                <>
                    <Card className="w-full max-w-md text-center p-8">
                        <h2 className="text-3xl font-bold text-white mb-2">{player?.name}{t('yourTurn')}</h2>
                        <p className="text-gray-400 mt-0 mb-8">{t('lookAway')}</p>
                    </Card>
                    <div className="w-full max-w-xs mt-8">
                        <Button onClick={handleReveal} theme={theme}>{t('revealWord')}</Button>
                    </div>
                </>
            ) : (
                <div className="flex flex-col items-center animate-fade-in">
                    <Card className={`w-full max-w-md text-center bg-gray-900 border-2 ${theme.border}`}>
                       {renderContent()}
                    </Card>
                    <div className="w-full max-w-xs mt-8">
                         <Button onClick={handleNext} disabled={isSpyTurn && !spyDecision && !player.spyTarget} theme={theme}>
                            {isLastPlayer ? t('startRound') : t('hideAndContinue')}
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
};