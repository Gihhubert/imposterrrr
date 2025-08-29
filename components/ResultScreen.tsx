import React from 'react';
import { Player, GameData, CodenamesWord } from '../types';
import { Button } from './Button';
import { Card } from './Card';
import { ROLES, ThemeClasses } from '../constants';
import { Language } from '../translations';

interface ResultScreenProps {
    gameData: GameData;
    onPlayAgain: () => void;
    t: (key: any, ...args: any[]) => string;
    language: Language;
    theme: ThemeClasses;
}

export const ResultScreen: React.FC<ResultScreenProps> = ({ gameData, onPlayAgain, t, language, theme }) => {
    
    const { players, eliminatedPlayerId, winner, gameType } = gameData;
    const eliminatedPlayer = eliminatedPlayerId ? players.find(p => p.id === eliminatedPlayerId) : null;
    
    const getRoleStyling = (role: Player['role']) => {
        switch(role) {
            case 'Imposter': return 'text-red-400 border-red-500/50';
            case 'Jester': return 'text-purple-400 border-purple-500/50';
            case 'Spy': return 'text-yellow-400 border-yellow-500/50';
            case 'Accomplice': return 'text-orange-400 border-orange-500/50';
            case 'Gamemaster': return 'text-cyan-400 border-cyan-500/50';
            case 'Spymaster': return 'text-yellow-300 border-yellow-400/50';
            case 'Contrarian': return 'text-red-400 border-red-500/50';
            case 'Conformist': return 'text-green-400 border-green-500/50';
            default: return 'text-green-400 border-green-500/50';
        }
    }
    
    const renderImposterGameInfo = () => (
        <Card className="w-full max-w-md bg-gray-900 border-gray-600">
            <div className="space-y-3 text-center p-2">
                 <p className="text-lg text-gray-300">
                    {t('theWordWas')}{' '}
                    <span className={`font-bold ${theme.text} text-2xl block`}>{gameData.secretWordDE}</span>
                </p>
                {gameData.giveImposterHint && gameData.hintWordDE && (
                     <p className="text-gray-400">{t('imposterHint')}: <span className="font-bold text-yellow-400 block">{gameData.hintWordDE}</span></p>
                )}
            </div>
        </Card>
    );

    const renderSpyfallGameInfo = () => {
        const spy = players.find(p => p.role === 'Spy');
        return (
            <Card className="w-full max-w-md bg-gray-900 border-gray-600 p-4">
                <div className="flex flex-col sm:flex-row justify-around text-center">
                    <div className="p-2">
                        <p className="text-lg text-gray-300">{t('locationWas')}</p>
                        <p className={`font-bold ${theme.text} text-2xl`}>{gameData.location}</p>
                    </div>
                    {spy && (
                        <div className="p-2 sm:border-l border-gray-700">
                            <p className="text-lg text-gray-300">{t('spyWas')}</p>
                            <p className="font-bold text-yellow-400 text-2xl">{spy.name}</p>
                        </div>
                    )}
                </div>
            </Card>
        );
    };
    
    const renderNumberMasterResult = () => {
        const gamemaster = players.find(p => p.role === 'Gamemaster');
        const numberPlayers = players.filter(p => p.role !== 'Gamemaster');
        return (
             <div className="w-full max-w-lg space-y-3">
                <h3 className="text-xl font-semibold text-white">{t('playersAndRoles')}</h3>
                {gamemaster && (
                    <div className={`bg-gray-800 p-4 rounded-lg border-l-4 ${getRoleStyling(gamemaster.role)}`}>
                        <div className="flex justify-between items-center">
                            <span className="font-bold text-xl text-white">{gamemaster.name}</span>
                            <span className={`font-semibold text-lg ${getRoleStyling(gamemaster.role)}`}>{t('gamemasterRoleName')}</span>
                        </div>
                    </div>
                )}
                {numberPlayers.map(player => (
                    <div key={player.id} className={`bg-gray-800 p-4 rounded-lg border-l-4 ${getRoleStyling(player.role)}`}>
                        <div className="flex justify-between items-center">
                            <span className="font-bold text-xl text-white">{player.name}</span>
                            <span className={`font-mono font-bold text-3xl text-yellow-300`}>{player.number}</span>
                        </div>
                    </div>
                ))}
            </div>
        )
    };
    
    const renderCodenamesResult = () => {
        const getWordClasses = (word: CodenamesWord) => {
             switch(word.type) {
                case 'red': return 'bg-red-700 text-white';
                case 'blue': return 'bg-blue-700 text-white';
                case 'neutral': return 'bg-yellow-200 text-black';
                case 'assassin': return 'bg-gray-900 text-white';
            }
        };
        return (
            <div className="w-full space-y-4">
                <div className="grid grid-cols-5 gap-2">
                    {gameData.codenamesWords?.map((word, index) => (
                        <div key={index} className={`h-16 md:h-20 rounded-md text-sm md:text-base font-bold flex items-center justify-center p-1 ${getWordClasses(word)}`}>
                            {word.text}
                        </div>
                    ))}
                </div>

                <div className="flex justify-around">
                    <div>
                        <h3 className="text-lg font-bold text-red-500">{t('redTeam')}</h3>
                        {players.filter(p => p.team === 'red').map(p => (
                            <p key={p.id} className="text-white">{p.name} {p.role === 'Spymaster' ? `(${t('spymasterShort')})` : ''}</p>
                        ))}
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-blue-500">{t('blueTeam')}</h3>
                        {players.filter(p => p.team === 'blue').map(p => (
                            <p key={p.id} className="text-white">{p.name} {p.role === 'Spymaster' ? `(${t('spymasterShort')})` : ''}</p>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

     const renderContrarianResult = () => {
        const contrarian = players.find(p => p.role === 'Contrarian');
        return (
            <div className="w-full max-w-lg space-y-6">
                <div>
                    <h3 className="text-xl font-semibold text-white mb-2">{t('voteResults')}</h3>
                    <Card className="space-y-3">
                        {gameData.options?.map(option => (
                            <div key={option} className="flex justify-between items-center bg-gray-800 p-3 rounded-md">
                                <span className="font-medium text-white">{option}</span>
                                <span className={`font-bold text-lg ${theme.text}`}>{t('votesForOption', gameData.votes?.[option]?.length ?? 0)}</span>
                            </div>
                        ))}
                    </Card>
                </div>
                <div>
                    <h3 className="text-xl font-semibold text-white mb-2">{t('playerVotes')}</h3>
                    <div className="space-y-2">
                        {players.map(player => (
                             <div key={player.id} className={`bg-gray-800 p-3 rounded-lg border-l-4 ${getRoleStyling(player.role)}`}>
                                <div className="flex justify-between items-center">
                                    <span className="font-bold text-lg text-white">{player.name}</span>
                                    <span className={`font-semibold text-md ${getRoleStyling(player.role)}`}>{ROLES[player.role]![language].name}</span>
                                </div>
                                <p className="text-sm text-gray-300 italic mt-1">{t('votedFor', player.vote)}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    };

    if (gameType === 'numberMaster') {
        return (
            <div className="text-center flex flex-col items-center space-y-6 animate-fade-in w-full">
                <h2 className={`text-4xl font-bold ${theme.text}`}>{t('numberMasterRevealTitle')}</h2>
                {renderNumberMasterResult()}
                 <div className="w-full max-w-xs pt-4"><Button onClick={onPlayAgain} theme={theme}>{t('playAgain')}</Button></div>
            </div>
        );
    }
    
    if (gameType === 'codenames') {
        return (
             <div className="text-center flex flex-col items-center space-y-6 animate-fade-in w-full">
                <h2 className="text-4xl font-bold text-white">{t('resolution')}</h2>
                <Card className={`w-full max-w-md bg-gray-900 border-2 ${theme.border}`}>
                     <div className="p-2 text-center">
                         <p className="text-2xl font-bold text-yellow-400 animate-pulse">{winner}</p>
                     </div>
                </Card>
                {renderCodenamesResult()}
                <div className="w-full max-w-xs pt-4"><Button onClick={onPlayAgain} theme={theme}>{t('playAgain')}</Button></div>
            </div>
        )
    }

    if (gameType === 'contrarian') {
        return (
            <div className="text-center flex flex-col items-center space-y-6 animate-fade-in w-full">
                <h2 className={`text-4xl font-bold ${theme.text}`}>{t('resolution')}</h2>
                 <Card className={`w-full max-w-md bg-gray-900 border-2 ${theme.border}`}>
                     <div className="p-2 text-center">
                         <p className={`text-2xl font-bold ${theme.text} animate-pulse`}>{winner}</p>
                     </div>
                </Card>
                {renderContrarianResult()}
                <div className="w-full max-w-xs pt-4">
                    <Button onClick={onPlayAgain} theme={theme}>{t('playAgain')}</Button>
                </div>
            </div>
        )
    }

    return (
        <div className="text-center flex flex-col items-center space-y-6 animate-fade-in w-full">
            <h2 className={`text-4xl font-bold ${theme.text}`}>{t('resolution')}</h2>

            <Card className={`w-full max-w-md bg-gray-900 border-2 ${theme.border}`}>
                 <div className="p-2 text-center">
                     {eliminatedPlayer ? (
                         <p className="text-xl text-white mb-2">{t('playerVotedOut', eliminatedPlayer.name)}</p>
                     ) : (
                        <p className="text-xl text-white mb-2">{t('tieVote')}</p>
                     )}
                     <p className={`text-2xl font-bold ${theme.text} animate-pulse`}>{winner}</p>
                 </div>
            </Card>
            
            {gameType === 'imposter' ? renderImposterGameInfo() : renderSpyfallGameInfo()}

            {gameType === 'imposter' && (
                <div className="w-full max-w-lg space-y-3">
                    <h3 className="text-xl font-semibold text-white">{t('playersAndRoles')}</h3>
                    {players.map(player => {
                        const isEliminated = player.id === eliminatedPlayerId;
                        return (
                            <div key={player.id} className={`bg-gray-800 p-4 rounded-lg border-l-4 ${getRoleStyling(player.role)} ${isEliminated ? 'opacity-60 ring-2 ring-red-500' : ''} transition-all`}>
                                <div className="flex justify-between items-center">
                                    <span className="font-bold text-xl text-white">{player.name}</span>
                                    <span className={`font-semibold text-lg ${getRoleStyling(player.role)}`}>{ROLES[player.role]![language].name}</span>
                                </div>
                                <div className="text-left mt-2 pl-1">
                                <p className="text-gray-300 text-sm">
                                    {player.word ? `${t('wordLabel')}: "${player.word}"` : t('noWordReceived')}
                                </p>
                                {player.mission && (
                                        <p className="text-teal-300 text-xs italic mt-1">
                                            {t('missionLabel')}: "{player.mission[language]}"
                                        </p>
                                )}
                                {player.role === 'Spy' && player.spyTarget && (
                                        <p className="text-yellow-300 text-xs italic mt-1">
                                            {t('spyInfo', player.spyTarget.name)}
                                        </p>
                                )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}


            <div className="w-full max-w-xs pt-4">
                <Button onClick={onPlayAgain} theme={theme}>{t('playAgain')}</Button>
            </div>
        </div>
    );
};