import React from 'react';
import { Language } from '../translations';
import { GameMode } from '../types';

interface AdvancedSettingsProps {
    language: Language;
    t: (key: any, ...args: any[]) => string;
    gameMode: GameMode;
    setGameMode: (mode: GameMode) => void;
    rolesConfig: { jester: boolean; accomplice: boolean; blank: boolean; spy: boolean; };
    setRolesConfig: (config: any) => void;
}

const Toggle = ({ id, checked, onChange, label, description }: { id: string, checked: boolean, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void, label: string, description: string }) => (
    <label htmlFor={id} className="flex items-start justify-between p-3 bg-gray-700 rounded-lg cursor-pointer hover:bg-gray-600/70">
        <div className="flex flex-col">
            <span className="font-semibold text-white">{label}</span>
            <span className="text-sm text-gray-400">{description}</span>
        </div>
        <div className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" id={id} checked={checked} onChange={onChange} className="sr-only peer" />
            <div className="w-11 h-6 bg-gray-600 rounded-full peer peer-focus:ring-4 peer-focus:ring-cyan-800 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-600"></div>
        </div>
    </label>
);


export const AdvancedSettings: React.FC<AdvancedSettingsProps> = ({
    t,
    gameMode,
    setGameMode,
    rolesConfig,
    setRolesConfig,
}) => {
    
    const handleRoleChange = (role: keyof typeof rolesConfig) => {
        setRolesConfig((prev: typeof rolesConfig) => ({...prev, [role]: !prev[role]}));
    };
    
    const gameModeDescriptions: { [key in GameMode]?: string } = {
        ReverseImposter: t('reverseImposterDesc'),
        SecretMission: t('secretMissionDesc')
    };

    return (
        <div className="bg-gray-800/50 p-4 rounded-lg space-y-6 border border-gray-700 animate-fade-in">
            <div>
                <h3 className="text-lg font-medium text-gray-300 mb-2">{t('gameMode')}</h3>
                <div className="grid grid-cols-3 gap-1 bg-gray-700 p-1 rounded-lg">
                     <button
                        onClick={() => setGameMode('Classic')}
                        className={`w-full p-2 rounded-md font-semibold transition-all text-sm ${gameMode === 'Classic' ? 'bg-cyan-600 text-white' : 'bg-transparent text-gray-300 hover:bg-gray-600/50'}`}
                    >
                        {t('classic')}
                    </button>
                    <button
                        onClick={() => setGameMode('ReverseImposter')}
                        className={`w-full p-2 rounded-md font-semibold transition-all text-sm ${gameMode === 'ReverseImposter' ? 'bg-cyan-600 text-white' : 'bg-transparent text-gray-300 hover:bg-gray-600/50'}`}
                    >
                        {t('reverseImposter')}
                    </button>
                     <button
                        onClick={() => setGameMode('SecretMission')}
                        className={`w-full p-2 rounded-md font-semibold transition-all text-sm ${gameMode === 'SecretMission' ? 'bg-cyan-600 text-white' : 'bg-transparent text-gray-300 hover:bg-gray-600/50'}`}
                    >
                        {t('secretMission')}
                    </button>
                </div>
                <p className="text-xs text-gray-400 mt-2 min-h-[2.5rem]">{gameModeDescriptions[gameMode] || ''}</p>
            </div>
            
            {(gameMode === 'Classic' || gameMode === 'SecretMission') && (
                <>
                    <div>
                        <h3 className="text-lg font-medium text-gray-300 mb-2">{t('specialRoles')}</h3>
                        <div className="space-y-2">
                            <Toggle id="jester" checked={rolesConfig.jester} onChange={() => handleRoleChange('jester')} label={t('enableJester')} description={t('enableJesterDesc')} />
                            <Toggle id="accomplice" checked={rolesConfig.accomplice} onChange={() => handleRoleChange('accomplice')} label={t('enableAccomplice')} description={t('enableAccompliceDesc')} />
                            <Toggle id="spy" checked={rolesConfig.spy} onChange={() => handleRoleChange('spy')} label={t('enableSpyMode')} description={t('enableSpyModeDesc')} />
                        </div>
                    </div>

                    <div>
                        <h3 className="text-lg font-medium text-gray-300 mb-2">{t('otherOptions')}</h3>
                         <div className="space-y-2">
                             <Toggle id="blank" checked={rolesConfig.blank} onChange={() => handleRoleChange('blank')} label={t('enableBlankWord')} description={t('enableBlankWordDesc')} />
                         </div>
                    </div>
                </>
            )}
        </div>
    );
};