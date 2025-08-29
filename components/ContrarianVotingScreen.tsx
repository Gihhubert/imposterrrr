import React, { useState } from 'react';
import { Player } from '../types';
import { Button } from './Button';
import { Card } from './Card';
import { ThemeClasses } from '../constants';

interface ContrarianVotingScreenProps {
    players: Player[];
    options: string[];
    onFinishVoting: (votes: { [playerId: string]: string }) => void;
    t: (key: any, ...args: any[]) => string;
    theme: ThemeClasses;
}

export const ContrarianVotingScreen: React.FC<ContrarianVotingScreenProps> = ({ players, options, onFinishVoting, t, theme }) => {
    const [voterIndex, setVoterIndex] = useState(0);
    const [votes, setVotes] = useState<{ [playerId: string]: string }>({});
    const [selectedOption, setSelectedOption] = useState<string | null>(null);
    const [isVoting, setIsVoting] = useState(true);

    const currentPlayer = players[voterIndex];
    const isLastVoter = voterIndex === players.length - 1;

    const handleVote = () => {
        if (!selectedOption) return;

        const newVotes = { ...votes, [currentPlayer.id]: selectedOption };
        setVotes(newVotes);
        setSelectedOption(null);
        
        if (isLastVoter) {
            onFinishVoting(newVotes);
        } else {
            setIsVoting(false); // Move to "pass device" screen
        }
    };

    const handleNextVoter = () => {
        setVoterIndex(voterIndex + 1);
        setIsVoting(true);
    }
    
    if (!isVoting) {
        return (
             <div className="flex flex-col items-center justify-center text-center min-h-[400px] animate-fade-in">
                 <Card className="w-full max-w-md text-center p-8">
                     <h2 className="text-3xl font-bold text-white mb-2">{t('passToNextPlayer')}</h2>
                     <p className="text-gray-400 mt-0 mb-8">{t('nextPlayerIs', players[voterIndex + 1].name)}</p>
                 </Card>
                 <div className="w-full max-w-xs mt-8">
                     <Button onClick={handleNextVoter} theme={theme}>{t('imReady')}</Button>
                 </div>
             </div>
        )
    }

    return (
        <div className="text-center flex flex-col items-center space-y-6 animate-fade-in w-full">
            <h2 className={`text-4xl font-bold ${theme.text} mb-2`}>{t('contrarianVotingTitle')}</h2>
            <p className="text-xl text-white">{t('itsYourTurn', currentPlayer.name)}</p>
            
            <div className="w-full max-w-lg space-y-3">
                {options.map(option => (
                    <button 
                        key={option} 
                        onClick={() => setSelectedOption(option)}
                        className={`p-4 rounded-lg text-left font-semibold transition-all duration-200 w-full text-lg ${selectedOption === option ? `${theme.bg} text-white ring-2 ${theme.border} scale-105` : 'bg-gray-700 hover:bg-gray-600 text-white'}`}
                    >
                        {option}
                    </button>
                ))}
            </div>

            <div className="w-full max-w-xs pt-4">
                <Button onClick={handleVote} disabled={!selectedOption} theme={theme}>
                    {isLastVoter ? t('confirmAndResolve') : t('confirmVoteAndContinue')}
                </Button>
            </div>
        </div>
    );
};