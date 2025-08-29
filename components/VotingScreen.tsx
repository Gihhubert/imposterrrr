import React, { useState } from 'react';
import { Player } from '../types';
import { Button } from './Button';
import { Card } from './Card';
import { ThemeClasses } from '../constants';

interface VotingScreenProps {
    players: Player[];
    onVote: (votedPlayerId: string | null) => void;
    t: (key: any, ...args: any[]) => string;
    theme: ThemeClasses;
}

export const VotingScreen: React.FC<VotingScreenProps> = ({ players, onVote, t, theme }) => {
    const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);

    const handleVoteClick = (playerId: string) => {
        if (selectedPlayerId === playerId) {
            setSelectedPlayerId(null); // Deselect
        } else {
            setSelectedPlayerId(playerId);
        }
    };
    
    return (
        <div className="text-center flex flex-col items-center space-y-6 animate-fade-in w-full">
            <h2 className={`text-4xl font-bold ${theme.text} mb-2`}>{t('votingTitle')}</h2>
            
            <div className="w-full max-w-lg grid grid-cols-2 md:grid-cols-3 gap-4">
                {players.map(player => (
                    <button 
                        key={player.id} 
                        onClick={() => handleVoteClick(player.id)}
                        className={`p-4 rounded-lg text-center font-semibold transition-all duration-200 h-24 flex items-center justify-center text-white ${selectedPlayerId === player.id ? `${theme.bg} ring-2 ${theme.border} scale-105` : 'bg-gray-700 hover:bg-gray-600'}`}
                    >
                        {player.name}
                    </button>
                ))}
            </div>

            <div className="w-full max-w-xs pt-4 space-y-3">
                <Button onClick={() => onVote(selectedPlayerId)} disabled={!selectedPlayerId} theme={theme}>
                    {t('confirmVote')}
                </Button>
                 <button onClick={() => onVote(null)} className="w-full text-center py-2 text-sm text-gray-400 hover:text-white transition-colors">
                    {t('tieVote')}
                </button>
            </div>
        </div>
    );
};
