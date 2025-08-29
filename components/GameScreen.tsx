import React, { useState, useEffect } from 'react';
import { Button } from './Button';
import { Card } from './Card';
import { GameData, CodenamesWord } from '../types';
import { Language } from '../translations';
import { ThemeClasses } from '../constants';

interface GameScreenProps {
    gameData: GameData;
    onProceed: () => void;
    t: (key: any, ...args: any[]) => string;
    language: Language;
    theme: ThemeClasses;
    // Codenames handlers
    onGiveClue: (word: string, number: number) => void;
    onGuessWord: (index: number) => void;
    onPassTurn: () => void;
}

const formatTime = (seconds: number): string => {
    if (seconds < 0) seconds = 0;
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

const CodenamesBoard: React.FC<GameScreenProps> = (props) => {
    const { gameData, t, onGiveClue, onGuessWord, onPassTurn, theme } = props;
    const { codenamesWords, codenamesTurn, codenamesGameState, codenamesClue, codenamesGuessesLeft, codenamesRedScore, codenamesBlueScore } = gameData;

    const [clueWord, setClueWord] = useState('');
    const [clueNumber, setClueNumber] = useState(1);
    const [isSpymasterView, setIsSpymasterView] = useState(false);
    const [showClueInput, setShowClueInput] = useState(false);

    const handleClueSubmit = () => {
        if (clueWord.trim() && clueNumber > 0) {
            onGiveClue(clueWord.trim(), clueNumber);
            setShowClueInput(false);
            setClueWord('');
            setClueNumber(1);
        }
    };

    const getWordClasses = (word: CodenamesWord, isSpymaster: boolean) => {
        if (word.isRevealed || isSpymaster) {
            switch(word.type) {
                case 'red': return 'bg-red-700 text-white border-red-500';
                case 'blue': return 'bg-blue-700 text-white border-blue-500';
                case 'neutral': return 'bg-yellow-200 text-black border-yellow-400';
                case 'assassin': return 'bg-gray-900 text-white border-gray-500';
            }
        }
        return 'bg-yellow-50 text-black border-yellow-200 hover:bg-yellow-100';
    };
    
    const getSpymasterKeyClasses = (word: CodenamesWord) => {
        if (word.isRevealed) return 'ring-4 ring-white';
        switch(word.type) {
            case 'red': return 'border-red-500';
            case 'blue': return 'border-blue-500';
            case 'neutral': return 'border-gray-400';
            case 'assassin': return 'border-black';
        }
        return 'border-transparent';
    };

    const turnColor = codenamesTurn === 'red' ? 'text-red-500' : 'text-blue-500';
    const turnBg = codenamesTurn === 'red' ? 'bg-red-500' : 'bg-blue-500';

    return (
        <div className="text-center animate-fade-in w-full">
            {/* Header */}
            <div className="flex justify-between items-center bg-gray-800 p-2 rounded-lg mb-4">
                <div className="flex items-center space-x-2">
                    <div className="bg-red-700 w-10 h-10 flex items-center justify-center text-xl font-bold rounded-md">{codenamesRedScore}</div>
                    <span className="font-bold text-red-500">{t('redTeam')}</span>
                </div>
                <div className={`text-center transition-all duration-300 ${codenamesGameState === 'guessing' ? 'scale-110' : ''}`}>
                    <div className={`px-4 py-1 rounded-full ${turnBg} text-white font-bold`}>
                        {codenamesTurn === 'red' ? t('redTurn') : t('blueTurn')}
                    </div>
                </div>
                <div className="flex items-center space-x-2">
                     <span className="font-bold text-blue-500">{t('blueTeam')}</span>
                    <div className="bg-blue-700 w-10 h-10 flex items-center justify-center text-xl font-bold rounded-md">{codenamesBlueScore}</div>
                </div>
            </div>

            {/* Clue Area */}
            <div className="h-24 flex items-center justify-center my-4">
            {codenamesGameState === 'guessing' && codenamesClue ? (
                <Card className={`bg-gray-700 ${theme.border}`}>
                    <p className="text-lg">{t('clueIs')}: <span className="font-bold text-2xl uppercase text-yellow-300">{codenamesClue.word}</span>, <span className="font-bold text-2xl text-yellow-300">{codenamesClue.number}</span></p>
                    <p className="text-sm text-gray-400">{t('guessesLeft', codenamesGuessesLeft)}</p>
                </Card>
            ) : showClueInput ? (
                 <Card className="bg-gray-800 w-full max-w-lg p-4">
                     <p className="text-lg font-semibold mb-2">{t('giveYourClue')}</p>
                     <div className="flex items-center space-x-2">
                         <input type="text" value={clueWord} onChange={e => setClueWord(e.target.value)} placeholder={t('clueWord')} className="w-full p-2 bg-gray-700 border border-gray-600 rounded-lg text-white" />
                         <input type="number" value={clueNumber} onChange={e => setClueNumber(parseInt(e.target.value, 10))} min="1" max="9" className="w-20 p-2 bg-gray-700 border border-gray-600 rounded-lg text-white" />
                         <Button onClick={handleClueSubmit} className="px-4 py-2 text-base w-auto" theme={theme}>OK</Button>
                     </div>
                 </Card>
            ) : (
                <p className={`text-xl font-semibold ${turnColor}`}>{t('spymasterThinking', codenamesTurn === 'red' ? t('redTeam') : t('blueTeam'))}</p>
            )}
            </div>

            {/* Game Grid */}
            <div className="grid grid-cols-5 gap-2">
                {codenamesWords?.map((word, index) => (
                    <button 
                        key={index} 
                        onClick={() => onGuessWord(index)} 
                        disabled={word.isRevealed || codenamesGameState !== 'guessing'}
                        className={`h-16 md:h-20 rounded-md text-sm md:text-base font-bold transition-all duration-300 flex items-center justify-center p-1 border-2 disabled:cursor-not-allowed
                        ${getWordClasses(word, isSpymasterView)} 
                        ${isSpymasterView ? getSpymasterKeyClasses(word) : 'border-transparent'}`}
                    >
                       {word.text}
                    </button>
                ))}
            </div>

            {/* Controls */}
             <div className="flex flex-col sm:flex-row items-center justify-center gap-4 my-8">
                 <Button onClick={() => setIsSpymasterView(!isSpymasterView)} variant="secondary" theme={theme}>
                     {isSpymasterView ? t('hideSpymasterKey') : t('showSpymasterKey')}
                 </Button>
                 {codenamesGameState === 'giving_clue' && (
                    <Button onClick={() => setShowClueInput(true)} theme={theme}>
                        {t('giveClue')}
                    </Button>
                 )}
                 {codenamesGameState === 'guessing' && (
                    <Button onClick={onPassTurn} theme={theme}>
                        {t('passTurn')}
                    </Button>
                 )}
            </div>
        </div>
    );
};

export const GameScreen: React.FC<GameScreenProps> = (props) => {
    const { gameData, onProceed, t, theme } = props;
    const { timerDuration, startingPlayerName, gameType } = gameData;
    const [timeLeft, setTimeLeft] = useState(timerDuration);
    const [isPaused, setIsPaused] = useState(false);
    
    useEffect(() => {
        setTimeLeft(timerDuration);
        setIsPaused(false);
    }, [timerDuration, startingPlayerName]);
    
    useEffect(() => {
        if (isPaused || timeLeft <= 0 || gameType === 'numberMaster' || gameType === 'codenames') {
             if(timeLeft <= 0 && gameType !== 'numberMaster' && gameType !== 'codenames') {
                onProceed();
             }
             return;
        }
        const intervalId = setInterval(() => {
            setTimeLeft(t => t - 1);
        }, 1000);
        return () => clearInterval(intervalId);
    }, [isPaused, timeLeft, onProceed, gameType]);

    if (gameType === 'codenames') {
        return <CodenamesBoard {...props} />;
    }

    const renderGameInfo = () => {
        if (gameType === 'spyfall') {
            return null;
        }
        if (gameType === 'contrarian') {
             return (
                <Card className="my-4 bg-gray-900">
                    <p className="text-gray-400 text-lg">{t('theQuestionIs')}</p>
                    <p className={`text-2xl font-bold ${theme.text} mt-2`}>{gameData.question}</p>
                    <div className="mt-4 pt-4 border-t border-gray-700 space-y-2 text-left">
                        {gameData.options?.map((option, i) => (
                            <p key={i} className="text-white text-lg font-medium bg-gray-800 p-3 rounded-md">
                                <span className={`mr-3 font-bold ${theme.text}`}>{String.fromCharCode(65 + i)}.</span>{option}
                            </p>
                        ))}
                    </div>
                </Card>
            );
        }
        return (
            <Card className="my-4 bg-gray-900">
                <p className="text-gray-400">{t('category')}</p>
                <p className={`text-2xl font-bold ${theme.text}`}>{gameData.category}</p>
            </Card>
        );
    }
    
    if (gameType === 'numberMaster') {
        const gamemaster = gameData.players.find(p => p.id === gameData.gamemasterId);
        return (
            <div className="text-center animate-fade-in">
                <h2 className="text-3xl font-bold text-white mb-4">{t('numberMasterGameScreenTitle')}</h2>
                <Card className="my-4 bg-gray-900">
                    <p className="text-gray-400">{t('gamemasterRoleName')}</p>
                    <p className={`text-2xl font-bold ${theme.text}`}>{gamemaster?.name}</p>
                </Card>
                <div className="my-6"><p className="text-lg text-gray-300">{t('numberMasterGameScreenInstructions')}</p></div>
                <div className="my-8"><Button onClick={onProceed} className="w-full sm:w-auto" theme={theme}>{t('numberMasterStartGuessing')}</Button></div>
            </div>
        );
    }

    const proceedButtonText = gameType === 'contrarian' ? t('startVoting') : t('resolveImposter');

    return (
        <div className="text-center animate-fade-in">
            <h2 className="text-3xl font-bold text-white mb-4">{t('discussionRound')}</h2>
            {renderGameInfo()}
            <div className="my-6">
                <p className="text-lg text-gray-300"><span className="font-bold text-white">{startingPlayerName}</span> {t('startsTheRound')}</p>
            </div>
            <div className="my-8">
                <p className="text-gray-400 mb-2">{t('timer')}</p>
                <p className={`text-6xl font-mono font-bold ${timeLeft <= 20 && timeLeft > 0 ? 'text-red-500 animate-pulse' : 'text-white'}`}>{formatTime(timeLeft)}</p>
                {timeLeft === 0 && <p className="text-yellow-400 mt-2 font-semibold">{t('timeIsUp')}</p>}
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 my-8">
                <Button onClick={() => setIsPaused(!isPaused)} disabled={timeLeft === 0} variant="secondary" className="w-full sm:w-auto bg-yellow-600 hover:bg-yellow-700">{isPaused ? t('resumeTimer') : t('stopTimer')}</Button>
                <Button onClick={onProceed} className="w-full sm:w-auto" theme={theme}>{proceedButtonText}</Button>
            </div>
        </div>
    );
};