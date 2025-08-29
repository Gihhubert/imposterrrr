import React from 'react';
import { Card } from './Card';
import { Button } from './Button';
import { ForceImposterMode } from '../types';

interface SecretSettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
    t: (key: any, ...args: any[]) => string;
    isTobiModeEnabled: boolean;
    setIsTobiModeEnabled: (enabled: boolean) => void;
    manualSecretWord: string;
    setManualSecretWord: (word: string) => void;
    manualHintWord: string;
    setManualHintWord: (word: string) => void;
    forceImposterMode: ForceImposterMode;
    setForceImposterMode: (mode: ForceImposterMode) => void;
}

const Toggle = ({ id, checked, onChange, label }: { id: string, checked: boolean, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void, label: string }) => (
    <label htmlFor={id} className="flex items-center justify-between p-3 bg-gray-700 rounded-lg cursor-pointer hover:bg-gray-600/70">
        <span className="font-semibold text-white">{label}</span>
        <div className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" id={id} checked={checked} onChange={onChange} className="sr-only peer" />
            <div className="w-11 h-6 bg-gray-600 rounded-full peer peer-focus:ring-4 peer-focus:ring-cyan-800 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-600"></div>
        </div>
    </label>
);

export const SecretSettingsModal: React.FC<SecretSettingsModalProps> = (props) => {
    const { 
        isOpen, onClose, t, 
        isTobiModeEnabled, setIsTobiModeEnabled,
        manualSecretWord, setManualSecretWord, 
        manualHintWord, setManualHintWord, 
        forceImposterMode, setForceImposterMode 
    } = props;

    if (!isOpen) return null;

    return (
        <div 
            className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 animate-fade-in"
            onClick={onClose}
            aria-modal="true"
            role="dialog"
        >
            <div 
                className="w-full max-w-md"
                onClick={e => e.stopPropagation()}
            >
                <Card className="bg-gray-800 border-yellow-500">
                    <h2 className="text-2xl font-bold text-center text-yellow-400 mb-6 animate-pulse">{t('secretMenuTitle')}</h2>
                    
                    <div className="space-y-6">
                        
                        <div>
                            <h3 className="text-lg font-medium text-gray-300 mb-2">{t('enableSpecialAbilities')}</h3>
                             <div className="space-y-2">
                                <Toggle 
                                    id="tobi-mode" 
                                    checked={isTobiModeEnabled} 
                                    onChange={(e) => setIsTobiModeEnabled(e.target.checked)} 
                                    label={t('enableTobiMode')} 
                                />
                             </div>
                        </div>

                        <div>
                            <h3 className="text-lg font-medium text-gray-300 mb-2">{t('manualWordSettings')}</h3>
                            <div className='space-y-2'>
                                <input
                                    type="text"
                                    value={manualSecretWord}
                                    onChange={(e) => setManualSecretWord(e.target.value)}
                                    className="w-full p-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-yellow-500 focus:border-yellow-500"
                                    placeholder={t('secretWordLabel')}
                                />
                                <input
                                    type="text"
                                    value={manualHintWord}
                                    onChange={(e) => setManualHintWord(e.target.value)}
                                    className="w-full p-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-yellow-500 focus:border-yellow-500"
                                    placeholder={t('hintWordLabel')}
                                />
                            </div>
                        </div>

                        <div>
                            <h3 className="text-lg font-medium text-gray-300 mb-2">{t('forceImposterStatus')}</h3>
                            <div className="flex space-x-2 bg-gray-700 p-1 rounded-lg">
                                {(['normal', 'all', 'zero'] as ForceImposterMode[]).map(mode => (
                                    <button
                                        key={mode}
                                        onClick={() => setForceImposterMode(mode)}
                                        className={`w-full p-2 rounded-md font-semibold transition-all text-sm ${forceImposterMode === mode ? 'bg-yellow-600 text-white' : 'bg-transparent text-gray-300 hover:bg-gray-600/50'}`}
                                    >
                                        {t(mode === 'all' ? 'forceAllImposters' : mode === 'zero' ? 'forceNoImposters' : 'forceNormal')}
                                    </button>
                                ))}
                            </div>
                        </div>

                    </div>
                     <div className='mt-8'>
                        <Button onClick={onClose} variant='secondary' className='bg-yellow-600 hover:bg-yellow-700 text-white'>
                            {t('applySettings')}
                        </Button>
                     </div>
                </Card>
            </div>
        </div>
    );
};