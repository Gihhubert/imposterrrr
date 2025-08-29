import React from 'react';
import { Button } from './Button';
import { Card } from './Card';
import { GameType } from '../types';
import { getThemeClasses } from '../constants';

interface HomeScreenProps {
    onSelectGame: (gameType: GameType) => void;
    t: (key: any, ...args: any[]) => string;
}

const GameSelectionCard: React.FC<{title: string, description: string, onClick: () => void, gameType: GameType}> = ({ title, description, onClick, gameType }) => {
    const theme = getThemeClasses(gameType);
    return (
        <Card className={`${theme.hoverBorder} hover:scale-105 transition-all duration-200 cursor-pointer group`} >
            <button onClick={onClick} className="text-left w-full group-hover:animate-pop">
                <h2 className={`text-2xl font-bold ${theme.text}`}>{title}</h2>
                <p className="text-gray-300 mt-2">{description}</p>
            </button>
        </Card>
    );
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ onSelectGame, t }) => {
    
    return (
        <div className="animate-fade-in space-y-6">
            <GameSelectionCard 
                title={t('imposterPlay')} 
                description={t('imposterGameDescription')}
                onClick={() => onSelectGame('imposter')}
                gameType="imposter" 
            />
            <GameSelectionCard 
                title={t('spyfallPlay')} 
                description={t('spyfallGameDescription')}
                onClick={() => onSelectGame('spyfall')}
                gameType="spyfall" 
            />
             <GameSelectionCard 
                title={t('codenamesPlay')} 
                description={t('codenamesGameDescription')}
                onClick={() => onSelectGame('codenames')}
                gameType="codenames" 
            />
            <GameSelectionCard 
                title={t('numberMasterPlay')} 
                description={t('numberMasterGameDescription')}
                onClick={() => onSelectGame('numberMaster')}
                gameType="numberMaster" 
            />
            <GameSelectionCard 
                title={t('contrarianPlay')} 
                description={t('contrarianGameDescription')}
                onClick={() => onSelectGame('contrarian')}
                gameType="contrarian" 
            />
        </div>
    );
};