import React, { useState, useCallback, useEffect } from 'react';
import { GameState, Player, GameMode, Role, GameData, TobiDecision, ForceImposterMode, SpyDecision, Mission, GameType, CodenamesWord } from './types';
import { CATEGORIES, CATEGORY_MAP, getThemeClasses } from './constants';
import { generateWords, generateMissions, generateCodenamesWords, generateContrarianQuestion, generateSpyfallLocation } from './services/geminiService';
import { SetupScreen } from './components/SetupScreen';
import { RevealScreen } from './components/RevealScreen';
import { GameScreen } from './components/GameScreen';
import { ResultScreen } from './components/ResultScreen';
import { LoadingSpinner } from './components/LoadingSpinner';
import { SettingsModal } from './components/SettingsModal';
import { getTranslator, Language } from './translations';
import { HomeScreen } from './components/HomeScreen';
import { SecretSettingsModal } from './components/SecretSettingsModal';
import { VotingScreen } from './components/VotingScreen';
import { ContrarianVotingScreen } from './components/ContrarianVotingScreen';

const App: React.FC = () => {
    // --- State Management ---
    
    // Core App State
    const [gameState, setGameState] = useState<GameState>(GameState.Home);
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [selectedGame, setSelectedGame] = useState<GameType | null>(null);

    // Game Config State
    const [playerNames, setPlayerNames] = useState<string[]>(['Spieler 1', 'Spieler 2', 'Spieler 3', 'Spieler 4']);
    const [numberOfImposters, setNumberOfImposters] = useState<number>(1);
    const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
    const [customCategories, setCustomCategories] = useState<string[]>([]);
    const [giveImposterHint, setGiveImposterHint] = useState<boolean>(true);
    const [timerDuration, setTimerDuration] = useState<number>(180);
    const [gameMode, setGameMode] = useState<GameMode>('Classic');
    const [rolesConfig, setRolesConfig] = useState({ jester: false, accomplice: false, blank: false, spy: false });

    // Active Game State
    const [gameData, setGameData] = useState<GameData | null>(null);
    const [revealIndex, setRevealIndex] = useState(0);

    // Settings
    const [language, setLanguage] = useState<Language>('de');
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const t = getTranslator(language);
    const theme = getThemeClasses(selectedGame);


    // Secret Menu State
    const [titleClickCount, setTitleClickCount] = useState(0);
    const [isSecretMenuOpen, setIsSecretMenuOpen] = useState(false);
    const [isTobiModeEnabled, setIsTobiModeEnabled] = useState(false);
    const [manualSecretWord, setManualSecretWord] = useState('');
    const [manualHintWord, setManualHintWord] = useState('');
    const [forceImposterMode, setForceImposterMode] = useState<ForceImposterMode>('normal');

    // --- Effects ---

    
    // --- Helper Functions ---

    const shuffleArray = <T,>(array: T[]): T[] => {
        return array.map(value => ({ value, sort: Math.random() }))
            .sort((a, b) => a.sort - b.sort)
            .map(({ value }) => value);
    };
    
    const resetGameConfig = () => {
        setError(null);
        setPlayerNames(['Spieler 1', 'Spieler 2', 'Spieler 3', 'Spieler 4']);
        setNumberOfImposters(1);
        setSelectedCategories([]);
        setCustomCategories([]);
        setGiveImposterHint(true);
        setTimerDuration(180);
        setRolesConfig({ jester: false, accomplice: false, blank: false, spy: false });
        setGameMode('Classic');
        setGameData(null);
        setRevealIndex(0);
        setSelectedGame(null);
        // Do not reset secret menu settings
    };
    
    const assignRolesAndWords = (players: Player[], currentSecretWord: string, currentHintWord: string, forceMode: ForceImposterMode, missions: Mission[] | null): Player[] => {
        if (forceMode === 'all') {
            return players.map(p => ({
                ...p,
                role: 'Imposter',
                isImposter: true,
                word: currentSecretWord
            }));
        }
        if (forceMode === 'zero') {
            return players.map(p => ({
                ...p,
                role: 'Innocent',
                isImposter: false,
                word: currentSecretWord
            }));
        }

        const shuffledPlayers = shuffleArray(players);

        let availableRoles: Role[] = Array(shuffledPlayers.length - numberOfImposters).fill('Innocent');
        if (rolesConfig.jester) availableRoles.pop(), availableRoles.push('Jester');
        if (rolesConfig.accomplice && shuffledPlayers.length > 3) availableRoles.pop(), availableRoles.push('Accomplice');
        if (rolesConfig.blank) availableRoles.pop(), availableRoles.push('Blank');
        if (rolesConfig.spy) availableRoles.pop(), availableRoles.push('Spy');

        for (let i = 0; i < numberOfImposters; i++) availableRoles.push('Imposter');
        
        const shuffledRoles = shuffleArray(availableRoles);
        let imposterNames: string[] = [];

        const tempPlayers = shuffledPlayers.map((player, index) => {
            const role = shuffledRoles[index];
            if (role === 'Imposter') imposterNames.push(player.name);
            return { ...player, role, isImposter: role === 'Imposter' };
        });

        const accomplice = tempPlayers.find(p => p.role === 'Accomplice');
        if (accomplice && imposterNames.length > 0) {
            accomplice.accompliceTarget = shuffleArray(imposterNames)[0];
        }

        const shuffledMissions = missions ? shuffleArray(missions) : null;

        const finalPlayers = tempPlayers.map((p, index) => {
            let word = currentSecretWord;
            if (gameMode === 'Classic' && p.isImposter) word = giveImposterHint ? currentHintWord : currentSecretWord;
            if (gameMode === 'ReverseImposter' && !p.isImposter) word = giveImposterHint ? currentHintWord : '';
            if (gameMode === 'SecretMission' && p.isImposter) word = giveImposterHint ? currentHintWord : currentSecretWord;
            if (p.role === 'Blank') word = '';

            const mission = shuffledMissions?.[index];

            return { ...p, word, mission };
        });

        return finalPlayers.sort((a,b) => players.findIndex(p => p.id === a.id) - players.findIndex(p => p.id === b.id));
    };


    // --- Game Handlers ---
    
    const handleSelectGame = (gameType: GameType) => {
        resetGameConfig();
        if (gameType !== 'codenames') {
            setPlayerNames(['Spieler 1', 'Spieler 2', 'Spieler 3']);
        }
        setSelectedGame(gameType);
        setGameState(GameState.Setup);
    };

    const handleStartGame = useCallback(async () => {
        setError(null);
        let playersForGame = playerNames.map((name, i) => ({ id: `${Date.now()}-${i}`, name, isImposter: false, role: 'Innocent' as Role, word: '', hasSeenWord: false }));
        
        if (playersForGame.some(p => p.name.trim() === '')) { setError(t('errorAllPlayersNeedName')); return; }
        
        try {
            if (selectedGame === 'imposter') {
                if (playersForGame.length < 3) { setError(t('errorMin3Players')); return; }
                if (selectedCategories.length === 0 && !manualSecretWord) { setError(t('errorMinOneCategory')); return; }
                if (numberOfImposters < 1 || numberOfImposters > Math.floor(playersForGame.length / 2)) { setError(t('errorImposterCount', playersForGame.length)); return; }
                
                setIsLoading(true);
                setGameState(GameState.Generating);

                let gameWords: { secretWordDE: string, secretWordEN: string, hintWordDE: string, hintWordEN: string };
                let finalCategory: string;

                if (manualSecretWord) {
                    gameWords = { secretWordDE: manualSecretWord, secretWordEN: manualSecretWord, hintWordDE: manualHintWord, hintWordEN: manualHintWord, };
                    finalCategory = t('manualCategory');
                } else {
                    finalCategory = selectedCategories[Math.floor(Math.random() * selectedCategories.length)];
                    const gerCategory = CATEGORY_MAP[finalCategory] || finalCategory;
                    gameWords = await generateWords(gerCategory);
                }

                let assignedPlayers: Player[];
                if (gameMode === 'SecretMission') {
                    const missions = await generateMissions(finalCategory, gameWords.secretWordDE, playersForGame.length);
                    assignedPlayers = assignRolesAndWords(playersForGame, gameWords.secretWordDE, gameWords.hintWordDE, forceImposterMode, missions);
                } else {
                    assignedPlayers = assignRolesAndWords(playersForGame, gameWords.secretWordDE, gameWords.hintWordDE, forceImposterMode, null);
                }

                if (isTobiModeEnabled) {
                    const tobiIndex = assignedPlayers.findIndex(p => p.name.trim().toLowerCase().includes('tobi'));
                    if (tobiIndex > -1) {
                        const tobiPlayer = assignedPlayers.splice(tobiIndex, 1)[0];
                        assignedPlayers.unshift(tobiPlayer);
                    }
                }
                
                const startingPlayerName = assignedPlayers.find(p => p.id === shuffleArray(assignedPlayers)[0].id)?.name || assignedPlayers[0].name;

                setGameData({
                    gameType: 'imposter',
                    category: finalCategory,
                    secretWordDE: gameWords.secretWordDE, secretWordEN: gameWords.secretWordEN, 
                    hintWordDE: gameWords.hintWordDE, hintWordEN: gameWords.hintWordEN,
                    players: assignedPlayers, startingPlayerName, giveImposterHint,
                    timerDuration, rolesConfig, gameMode,
                });
            } else if (selectedGame === 'spyfall') {
                if (playersForGame.length < 3) { setError(t('errorMin3Players')); return; }
                
                setIsLoading(true);
                setGameState(GameState.Generating);
                const location = await generateSpyfallLocation();

                const spyIndex = Math.floor(Math.random() * playersForGame.length);

                const assignedPlayers = playersForGame.map((player, i) => ({ ...player, isImposter: i === spyIndex, role: (i === spyIndex ? 'Spy' : 'Innocent') as Role, word: i === spyIndex ? t('spyRoleName') : location, }));
                const startingPlayerName = assignedPlayers.find(p => p.id === shuffleArray(assignedPlayers)[0].id)?.name || assignedPlayers[0].name;

                setGameData({ gameType: 'spyfall', location, players: assignedPlayers, startingPlayerName, timerDuration });
            } else if (selectedGame === 'numberMaster') {
                if (playersForGame.length < 3) { setError(t('errorMin3Players')); return; }
                setIsLoading(true);

                const gmIndex = Math.floor(Math.random() * playersForGame.length);
                const assignedPlayers = playersForGame.map((player, i) => i === gmIndex ? { ...player, role: 'Gamemaster' as Role } : { ...player, role: 'Innocent' as Role, number: Math.floor(Math.random() * 10) + 1 });
                const startingPlayerName = assignedPlayers[gmIndex].name;
                
                setGameData({ gameType: 'numberMaster', players: assignedPlayers, gamemasterId: assignedPlayers[gmIndex].id, startingPlayerName, timerDuration: 0 });
            } else if (selectedGame === 'codenames') {
                if (playersForGame.length < 4 || playerNames.length % 2 !== 0) { setError(t('codenamesPlayerError')); return; }
                setIsLoading(true);
                setGameState(GameState.Generating);
                
                const words = await generateCodenamesWords();
                const shuffledPlayers = shuffleArray(playersForGame);
                const half = shuffledPlayers.length / 2;
                const redTeam = shuffledPlayers.slice(0, half);
                const blueTeam = shuffledPlayers.slice(half);

                const redSpymaster = redTeam.shift()!;
                const blueSpymaster = blueTeam.shift()!;
                
                let assignedPlayers: Player[] = [
                    { ...redSpymaster, team: 'red' as const, role: 'Spymaster' as Role },
                    ...redTeam.map(p => ({ ...p, team: 'red' as const, role: 'Operative' as Role })),
                    { ...blueSpymaster, team: 'blue' as const, role: 'Spymaster' as Role },
                    ...blueTeam.map(p => ({ ...p, team: 'blue' as const, role: 'Operative' as Role })),
                ];

                const startsRed = Math.random() < 0.5;
                const redCount = startsRed ? 9 : 8;
                const blueCount = startsRed ? 8 : 9;

                let types: CodenamesWord['type'][] = [
                    ...Array(redCount).fill('red'),
                    ...Array(blueCount).fill('blue'),
                    ...Array(7).fill('neutral'),
                    'assassin'
                ];
                types = shuffleArray(types);
                
                const codenamesWords: CodenamesWord[] = words.map((word, i) => ({ text: word, type: types[i], isRevealed: false }));

                setGameData({
                    gameType: 'codenames',
                    players: assignedPlayers.sort((a,b) => playerNames.indexOf(a.name) - playerNames.indexOf(b.name)),
                    startingPlayerName: '',
                    timerDuration: 0,
                    codenamesWords,
                    codenamesTurn: startsRed ? 'red' : 'blue',
                    codenamesGameState: 'giving_clue',
                    codenamesRedScore: redCount,
                    codenamesBlueScore: blueCount,
                });
            } else if (selectedGame === 'contrarian') {
                if (playersForGame.length < 3) { setError(t('errorMin3Players')); return; }
                setIsLoading(true);
                setGameState(GameState.Generating);
                
                const { question, options } = await generateContrarianQuestion();

                const contrarianIndex = Math.floor(Math.random() * playersForGame.length);
                const assignedPlayers = playersForGame.map((p, i) => ({
                    ...p,
                    role: (i === contrarianIndex ? 'Contrarian' : 'Conformist') as Role,
                }));
                const startingPlayerName = assignedPlayers.find(p => p.id === shuffleArray(assignedPlayers)[0].id)?.name || assignedPlayers[0].name;

                setGameData({
                    gameType: 'contrarian',
                    question,
                    options,
                    players: assignedPlayers,
                    startingPlayerName,
                    timerDuration,
                });
            }
            
            setGameState(GameState.Reveal);
            
        } catch (error: any) {
            console.error(error);
            const detail = error.message.startsWith('apiError:') ? error.message.substring(9) : t('unknownError');
            setError(t('apiErrorDetailed', detail));
            setGameState(GameState.Setup);
        } finally {
            setIsLoading(false);
        }
    }, [playerNames, selectedGame, numberOfImposters, selectedCategories, customCategories, giveImposterHint, rolesConfig, gameMode, t, manualSecretWord, manualHintWord, forceImposterMode, isTobiModeEnabled, language]);

    const handleWordRevealed = () => {
        if (!gameData) return;
        if (revealIndex < gameData.players.length - 1) {
            setRevealIndex(revealIndex + 1);
        } else {
            setGameState(GameState.Discussion);
        }
    };
    
    const handleTobiDecision = (decision: TobiDecision) => {
        if (!gameData || !gameData.secretWordDE) return;

        if (decision === 'normal') {
            handleWordRevealed();
            return;
        }

        const newRole: Role = decision === 'all_innocent' ? 'Innocent' : 'Imposter';
        const newPlayers = gameData.players.map(p => ({ ...p, role: newRole, isImposter: decision === 'all_imposters', word: gameData.secretWordDE! }));
        setGameData({ ...gameData, players: newPlayers });
        setGameState(GameState.Result);
    };

    const handleSpyDecision = (decision: SpyDecision) => {
        if (!gameData) return;
        if (decision === 'use') {
            const spyPlayer = gameData.players.find(p => p.role === 'Spy');
            if (!spyPlayer) return;
            const otherPlayers = gameData.players.filter(p => p.id !== spyPlayer.id);
            if (otherPlayers.length > 0) {
                const targetPlayer = otherPlayers[Math.floor(Math.random() * otherPlayers.length)];
                const newPlayers = gameData.players.map(p => p.id === spyPlayer.id ? { ...p, spyTarget: { name: targetPlayer.name, role: targetPlayer.role } } : p);
                setGameData({ ...gameData, players: newPlayers });
            }
        }
    };

    const handleProceedToNextRound = () => {
        if (gameData?.gameType === 'numberMaster') setGameState(GameState.Result);
        else if (gameData?.gameType === 'contrarian') setGameState(GameState.ContrarianVoting);
        else setGameState(GameState.Voting);
    };

    const handleConfirmVote = (votedPlayerId: string | null) => {
        if (!gameData) return;
        let winnerText = '';
        const eliminatedPlayer = votedPlayerId ? gameData.players.find(p => p.id === votedPlayerId) : null;
        if (gameData.gameType === 'imposter') {
            if (eliminatedPlayer) {
                if (eliminatedPlayer.role === 'Jester') winnerText = t('jesterWins');
                else if (eliminatedPlayer.isImposter) winnerText = t('innocentsWin');
                else winnerText = t('impostersWin');
            } else {
                 winnerText = t('impostersWin');
            }
        } else { // Spyfall
            if (eliminatedPlayer && eliminatedPlayer.role === 'Spy') winnerText = t('innocentsWinSpyfall');
            else winnerText = t('spyWins');
        }
        setGameData({ ...gameData, eliminatedPlayerId: votedPlayerId, winner: winnerText });
        setGameState(GameState.Result);
    };

    const handleFinishContrarianVoting = (playerVotes: { [playerId: string]: string }) => {
        if (!gameData || !gameData.options) return;

        // 1. Tally votes for each option
        const votesByOption: { [option: string]: string[] } = {};
        gameData.options.forEach(opt => votesByOption[opt] = []);
        for (const playerId in playerVotes) {
            const vote = playerVotes[playerId];
            if (votesByOption[vote]) {
                votesByOption[vote].push(playerId);
            }
        }

        // 2. Find min and max vote counts
        const voteCounts = Object.values(votesByOption).map(v => v.length);
        const maxVotes = Math.max(...voteCounts);
        const minVotes = Math.min(...voteCounts);

        // 3. Find options with min/max votes
        const mostVotedOptions = Object.keys(votesByOption).filter(opt => votesByOption[opt].length === maxVotes);
        const leastVotedOptions = Object.keys(votesByOption).filter(opt => votesByOption[opt].length === minVotes);

        // 4. Determine winner
        const contrarian = gameData.players.find(p => p.role === 'Contrarian')!;
        const contrarianVote = playerVotes[contrarian.id];
        
        let winnerText: string;
        let winners: Player[] = [];

        if (mostVotedOptions.includes(contrarianVote)) {
            // Contrarian wins
            winnerText = t('contrarianWins', contrarian.name);
            winners = [contrarian];
        } else {
            // Conformists win
            winnerText = t('conformistsWin');
            winners = gameData.players.filter(p => {
                return p.role === 'Conformist' && leastVotedOptions.includes(playerVotes[p.id]);
            });
        }
        
        // 5. Update game data with results
        const updatedPlayers = gameData.players.map(p => ({ ...p, vote: playerVotes[p.id] }));

        setGameData({
            ...gameData,
            players: updatedPlayers,
            votes: votesByOption,
            winner: winnerText,
            winners: winners,
        });

        setGameState(GameState.Result);
    };
    
    const handlePlayAgain = () => {
        // Reset only the state for the finished round, keeping player names and settings.
        setError(null);
        setGameData(null);
        setRevealIndex(0);

        // Go directly back to the setup screen for the current game.
        if (selectedGame) {
            setGameState(GameState.Setup);
        } else {
            // As a fallback, go to the home screen if no game is selected.
            setGameState(GameState.Home);
        }
    };

    const handleGoHome = () => {
        resetGameConfig();
        setGameState(GameState.Home);
    };

    const handleTitleClick = () => {
        if (playerNames[0]?.trim().toLowerCase() === 'cosinus') {
            const newClickCount = titleClickCount + 1;
            setTitleClickCount(newClickCount);
            if (newClickCount >= 5) {
                setIsSecretMenuOpen(true);
                setTitleClickCount(0);
            }
        }
    };

    const handleGiveClue = (word: string, number: number) => {
        if (!gameData) return;
        setGameData({
            ...gameData,
            codenamesGameState: 'guessing',
            codenamesClue: { word, number },
            codenamesGuessesLeft: number + 1, // standard Codenames rule
        });
    };

    const handlePassTurn = () => {
        if (!gameData || !gameData.codenamesTurn) return;
        setGameData({
            ...gameData,
            codenamesGameState: 'giving_clue',
            codenamesTurn: gameData.codenamesTurn === 'red' ? 'blue' : 'red',
            codenamesClue: undefined,
        });
    };

    const handleGuessWord = (index: number) => {
        if (!gameData || !gameData.codenamesWords || !gameData.codenamesTurn) return;
        const words = [...gameData.codenamesWords];
        const word = words[index];
        if (word.isRevealed) return;

        words[index] = { ...word, isRevealed: true };
        let { codenamesTurn, codenamesGuessesLeft, codenamesRedScore, codenamesBlueScore } = gameData;
        let winner: string | undefined = undefined;

        if (word.type === 'assassin') {
            winner = codenamesTurn === 'red' ? t('blueTeamWins') : t('redTeamWins');
        } else if (word.type === 'neutral') {
            handlePassTurn();
            setGameData({ ...gameData, codenamesWords: words });
            return;
        } else if (word.type === codenamesTurn) {
            if (codenamesTurn === 'red') codenamesRedScore!--;
            else codenamesBlueScore!--;
            
            if (codenamesRedScore === 0) winner = t('redTeamWins');
            else if (codenamesBlueScore === 0) winner = t('blueTeamWins');

            codenamesGuessesLeft!--;
            if (codenamesGuessesLeft === 0) {
                handlePassTurn();
                setGameData({ ...gameData, codenamesWords: words, codenamesRedScore, codenamesBlueScore });
                return;
            }
        } else { // Guessed opponent's word
            if (codenamesTurn === 'red') codenamesBlueScore!--;
            else codenamesRedScore!--;

            if (codenamesRedScore === 0) winner = t('redTeamWins');
            else if (codenamesBlueScore === 0) winner = t('blueTeamWins');
            
            handlePassTurn();
            setGameData({ ...gameData, codenamesWords: words, codenamesRedScore, codenamesBlueScore });
            return;
        }
        
        const newGameData = { ...gameData, codenamesWords: words, codenamesGuessesLeft, codenamesRedScore, codenamesBlueScore, winner };
        setGameData(newGameData);
        if (winner) {
            setGameState(GameState.Result);
        }
    };
    
    // --- Render Logic ---

    const renderContent = () => {
        if (isLoading && gameState !== GameState.Generating) {
            return <div className="flex flex-col items-center justify-center h-screen"><LoadingSpinner /></div>;
        }

        switch (gameState) {
            case GameState.Home:
                return <HomeScreen onSelectGame={handleSelectGame} t={t} />;

            case GameState.Setup:
                if (!selectedGame) return <p>Error: Game type not selected.</p>;
                const setupCategories = selectedGame === 'imposter' ? CATEGORIES[language] : [];
                return <SetupScreen
                    playerNames={playerNames} setPlayerNames={setPlayerNames}
                    numberOfImposters={numberOfImposters} setNumberOfImposters={setNumberOfImposters}
                    categories={setupCategories} selectedCategories={selectedCategories} setSelectedCategories={setSelectedCategories}
                    customCategories={customCategories} setCustomCategories={setCustomCategories}
                    giveImposterHint={giveImposterHint} setGiveImposterHint={setGiveImposterHint}
                    timerDuration={timerDuration} setTimerDuration={setTimerDuration}
                    onStartGame={handleStartGame} error={error} language={language} t={t}
                    gameMode={gameMode} setGameMode={setGameMode} rolesConfig={rolesConfig} setRolesConfig={setRolesConfig}
                    gameType={selectedGame}
                    theme={theme}
                />;
            
            case GameState.Reveal:
                if (!gameData) return <LoadingSpinner />;
                const currentPlayer = gameData.players[revealIndex];
                const isTobiTurn = isTobiModeEnabled && revealIndex === 0 && currentPlayer.name.trim().toLowerCase().includes('tobi');
                const isSpyTurn = currentPlayer.role === 'Spy' && gameData.gameType === 'imposter';

                return <RevealScreen
                    player={currentPlayer} gameData={gameData}
                    onNext={handleWordRevealed} isLastPlayer={revealIndex === gameData.players.length - 1}
                    language={language} t={t}
                    isTobiTurn={isTobiTurn} onTobiDecision={handleTobiDecision}
                    isSpyTurn={isSpyTurn} onSpyDecision={handleSpyDecision}
                    theme={theme}
                 />;

            case GameState.Discussion:
                 if (!gameData) return <LoadingSpinner />;
                 return <GameScreen 
                    gameData={gameData} onProceed={handleProceedToNextRound} t={t} language={language} 
                    onGiveClue={handleGiveClue} onGuessWord={handleGuessWord} onPassTurn={handlePassTurn}
                    theme={theme}
                 />;
            
            case GameState.Voting:
                if (!gameData) return <LoadingSpinner />;
                return <VotingScreen players={gameData.players} onVote={handleConfirmVote} t={t} theme={theme} />;
            
            case GameState.ContrarianVoting:
                 if (!gameData || !gameData.options) return <LoadingSpinner />;
                 return <ContrarianVotingScreen 
                    players={gameData.players} 
                    options={gameData.options}
                    onFinishVoting={handleFinishContrarianVoting} 
                    t={t} 
                    theme={theme} 
                 />;

            case GameState.Result:
                if (!gameData) return <LoadingSpinner />;
                return <ResultScreen gameData={gameData} onPlayAgain={handlePlayAgain} t={t} language={language} theme={theme} />;
            
            case GameState.Generating:
                 const generatingText = selectedGame === 'spyfall' ? t('generatingLocation') : t('generatingWords');
                 return (
                    <div className="flex flex-col items-center justify-center min-h-[400px]">
                        <LoadingSpinner />
                        <p className={`mt-4 text-xl ${theme.text} animate-pulse`}>{generatingText}</p>
                    </div>
                );

            default:
                return <p>Error: Unbekannter Spielstatus. State: {gameState}</p>;
        }
    };
    
    const showBackButton = gameState !== GameState.Home && gameState !== GameState.Generating;
    const titleKey = selectedGame === 'spyfall' ? 'spyfallGame' 
        : selectedGame === 'numberMaster' ? 'numberMasterGame' 
        : selectedGame === 'codenames' ? 'codenamesGame' 
        : selectedGame === 'contrarian' ? 'contrarianGame'
        : 'imposterSpiel';
    const titleText = t(titleKey);

    return (
        <div className="container mx-auto p-4 flex flex-col items-center min-h-screen justify-center font-sans">
             <div className="absolute top-4 right-4 z-10">
                <button onClick={() => setIsSettingsOpen(true)} className="p-2 rounded-full bg-gray-800 hover:bg-gray-700 transition-colors" aria-label={t('settings')}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                </button>
            </div>
             {showBackButton && <button onClick={handleGoHome} className="absolute top-4 left-4 p-2 rounded-full bg-gray-800 hover:bg-gray-700 transition-colors z-10" aria-label="Zurück zum Hauptmenü"><svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg></button>}
             <SettingsModal 
                isOpen={isSettingsOpen} 
                onClose={() => setIsSettingsOpen(false)} 
                language={language} 
                setLanguage={setLanguage} 
                t={t} 
                theme={theme}
             />
             <SecretSettingsModal isOpen={isSecretMenuOpen} onClose={() => setIsSecretMenuOpen(false)} t={t} isTobiModeEnabled={isTobiModeEnabled} setIsTobiModeEnabled={setIsTobiModeEnabled} manualSecretWord={manualSecretWord} setManualSecretWord={setManualSecretWord} manualHintWord={manualHintWord} setManualHintWord={setManualHintWord} forceImposterMode={forceImposterMode} setForceImposterMode={setForceImposterMode} />

            <div className="w-full max-w-4xl">
                 <header className="text-center mb-8">
                    <h1 className={`text-4xl md:text-5xl font-bold ${theme.text} tracking-wider uppercase cursor-pointer select-none`} onClick={handleTitleClick}>
                        {gameState === GameState.Home ? t('chooseGame') : titleText}
                    </h1>
                </header>
                <main>
                    {renderContent()}
                </main>
            </div>
        </div>
    );
};

export default App;