import React from 'react';
import { Card } from './Card';
import { Language } from '../translations';
import { ThemeClasses } from '../constants';

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
    language: Language;
    setLanguage: (lang: Language) => void;
    t: (key: any, ...args: any[]) => string;
    theme: ThemeClasses;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, language, setLanguage, t, theme }) => {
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
                <Card className={`bg-gray-800 ${theme.border}`}>
                    <h2 className="text-2xl font-bold text-center text-white mb-6">{t('settings')}</h2>
                    
                    <div className="space-y-4">
                        <label className="block text-lg font-medium text-gray-300">{t('language')}</label>
                        <div className="grid grid-cols-3 gap-2">
                            <button
                                onClick={() => setLanguage('de')}
                                className={`w-full p-3 rounded-lg font-semibold transition-all ${language === 'de' ? `${theme.bg} text-white` : 'bg-gray-700 hover:bg-gray-600'}`}
                            >
                                {t('german')}
                            </button>
                            <button
                                onClick={() => setLanguage('en')}
                                className={`w-full p-3 rounded-lg font-semibold transition-all ${language === 'en' ? `${theme.bg} text-white` : 'bg-gray-700 hover:bg-gray-600'}`}
                            >
                                {t('english')}
                            </button>
                             <button
                                onClick={() => setLanguage('fr')}
                                className={`w-full p-3 rounded-lg font-semibold transition-all ${language === 'fr' ? `${theme.bg} text-white` : 'bg-gray-700 hover:bg-gray-600'}`}
                            >
                                {t('french')}
                            </button>
                            <button
                                onClick={() => setLanguage('es')}
                                className={`w-full p-3 rounded-lg font-semibold transition-all ${language === 'es' ? `${theme.bg} text-white` : 'bg-gray-700 hover:bg-gray-600'}`}
                            >
                                {t('spanish')}
                            </button>
                             <button
                                onClick={() => setLanguage('uk')}
                                className={`w-full p-3 rounded-lg font-semibold transition-all ${language === 'uk' ? `${theme.bg} text-white` : 'bg-gray-700 hover:bg-gray-600'}`}
                            >
                                {t('ukrainian')}
                            </button>
                        </div>
                    </div>
                    
                     <button onClick={onClose} className={`w-full mt-8 ${theme.text} hover:opacity-80 text-lg`}>
                        {t('close')}
                    </button>
                </Card>
            </div>
        </div>
    );
};