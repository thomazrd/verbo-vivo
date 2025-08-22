
"use client";

import { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp, query, where, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Loader2, Play, Square, Timer, Target, BrainCircuit, ArrowUp, ArrowDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import type { ConcentrationSession } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';


// --- Componente para o Exercício de Respiração (Original) ---
function BreathingTimer() {
  const { user } = useAuth();
  const [sessionState, setSessionState] = useState<'idle' | 'running'>('idle');
  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [lastRecord, setLastRecord] = useState<number | null>(null);
  const [personalBest, setPersonalBest] = useState<number | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!user) return;
    const sessionsQuery = query(
      collection(db, 'concentrationSessions'),
      where('userId', '==', user.uid),
      where('mode', '==', 'breathing'),
      orderBy('duration', 'desc'),
      limit(1)
    );
    const unsubscribe = onSnapshot(sessionsQuery, (snapshot) => {
      if (!snapshot.empty) {
        const bestSession = snapshot.docs[0].data() as ConcentrationSession;
        setPersonalBest(bestSession.duration);
      }
    });
    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    if (sessionState === 'running') {
      intervalRef.current = setInterval(() => {
        setElapsedTime(Date.now() - (startTime ?? Date.now()));
      }, 100);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [sessionState, startTime]);
  
  const formatTime = (milliseconds: number) => {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const ms = Math.floor((milliseconds % 1000) / 10);
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${String(ms).padStart(2, '0')}`;
  };

  const handleStart = useCallback(() => {
    setStartTime(Date.now());
    setElapsedTime(0);
    setSessionState('running');
  }, []);

  const saveRecord = useCallback(async (time: number) => {
     if (user) {
      try {
        await addDoc(collection(db, 'concentrationSessions'), {
          userId: user.uid,
          duration: time,
          mode: 'breathing',
          level: null,
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        console.error("Error saving concentration session:", error);
      }
    }
  }, [user]);

  const handleLapAndRestart = useCallback(async () => {
    if (!startTime || sessionState !== 'running') return;
    
    const finalTime = Date.now() - startTime;
    setLastRecord(finalTime);
    await saveRecord(finalTime);
    
    setStartTime(Date.now());
    setElapsedTime(0);
  }, [startTime, sessionState, saveRecord]);

  const handleStop = useCallback(() => {
    setSessionState('idle');
    setElapsedTime(0);
    setLastRecord(null);
  }, []);
  
  const handleSpaceBar = useCallback((event: KeyboardEvent) => {
      if (event.code === 'Space') {
          event.preventDefault();
          if (sessionState === 'idle') {
              handleStart();
          } else if (sessionState === 'running') {
              handleLapAndRestart();
          }
      }
  }, [sessionState, handleStart, handleLapAndRestart]);

  useEffect(() => {
    window.addEventListener('keydown', handleSpaceBar);
    return () => {
        window.removeEventListener('keydown', handleSpaceBar);
    };
  }, [handleSpaceBar]);
  
  return (
    <div className="flex flex-col items-center justify-center text-center h-full gap-4">
      <Card className="w-full mt-8 p-6 bg-muted/30">
        <div className="grid grid-cols-2 gap-4 text-center">
            <div>
                <p className="text-sm font-semibold text-muted-foreground">ÚLTIMO RECORDE</p>
                <p className="text-2xl font-bold font-mono">{lastRecord !== null ? formatTime(lastRecord) : '--:--.--'}</p>
            </div>
             <div>
                <p className="text-sm font-semibold text-muted-foreground">MELHOR RECORDE</p>
                <p className="text-2xl font-bold font-mono text-primary">{personalBest !== null ? formatTime(personalBest) : '--:--.--'}</p>
            </div>
        </div>
      </Card>
      
      <div className="flex-1 flex flex-col items-center justify-center w-full relative">
        {sessionState === 'idle' && (
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}>
            <Button size="lg" className="h-16 px-10 text-lg" onClick={handleStart}>
              <Play className="mr-2 h-5 w-5" /> Iniciar (Espaço)
            </Button>
          </motion.div>
        )}
        {sessionState === 'running' && (
           <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center gap-4">
            <p className="text-6xl font-bold font-mono tracking-tighter text-foreground">{formatTime(elapsedTime)}</p>
            <Button variant="destructive" className="w-48 h-48 rounded-full text-2xl font-bold shadow-lg transform active:scale-95 transition-transform" onClick={handleLapAndRestart}>
                Distraí
            </Button>
            <Button variant="ghost" size="sm" onClick={handleStop} className="mt-4">
              <Square className="mr-2 h-4 w-4"/> Parar Exercício
            </Button>
           </motion.div>
        )}
      </div>
    </div>
  );
}

// --- Componente para o Novo Exercício de Contagem Regressiva ---
function CountdownChallenge() {
    const { user } = useAuth();
    const [gameState, setGameState] = useState<'setup' | 'counting' | 'challenge' | 'gameOver'>('setup');
    const [startValue, setStartValue] = useState(1000);
    const [countdownMode, setCountdownMode] = useState<'desc' | 'asc'>('desc');
    const [currentCountdown, setCurrentCountdown] = useState(0);
    const [lastCorrectTime, setLastCorrectTime] = useState(0);
    const [totalTime, setTotalTime] = useState(0);

    const [challengeNumber, setChallengeNumber] = useState(0);
    const [challengeOptions, setChallengeOptions] = useState<number[]>([]);
    const [showChallengeOptions, setShowChallengeOptions] = useState(false);

    const timerRef = useRef<NodeJS.Timeout | null>(null);
    const countdownRef = useRef<NodeJS.Timeout | null>(null);
    const audioContextRef = useRef<AudioContext | null>(null);

    // Initialize AudioContext after user interaction
    useEffect(() => {
        const initAudio = () => {
            if (!audioContextRef.current) {
                audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
            }
        };
        window.addEventListener('click', initAudio, { once: true });
        return () => window.removeEventListener('click', initAudio);
    }, []);

    const playBeep = (freq = 440, duration = 100) => {
        if (!audioContextRef.current) return;
        const oscillator = audioContextRef.current.createOscillator();
        const gainNode = audioContextRef.current.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(audioContextRef.current.destination);
        oscillator.frequency.value = freq;
        gainNode.gain.setValueAtTime(0, audioContextRef.current.currentTime);
        gainNode.gain.linearRampToValueAtTime(1, audioContextRef.current.currentTime + 0.01);
        oscillator.start(audioContextRef.current.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.00001, audioContextRef.current.currentTime + duration/1000);
        oscillator.stop(audioContextRef.current.currentTime + duration/1000);
    };


    const generateChallenge = useCallback(() => {
        setGameState('challenge');
        setShowChallengeOptions(false); // Hide options initially
        clearInterval(timerRef.current!);
        clearTimeout(countdownRef.current!);

        const correctNumber = currentCountdown;
        setChallengeNumber(correctNumber);
        
        // Gera uma lista sequencial e embaralha para garantir que os números sejam próximos
        const optionSet = new Set<number>();
        optionSet.add(correctNumber);
        optionSet.add(correctNumber - 2);
        optionSet.add(correctNumber - 1);
        optionSet.add(correctNumber + 1);
        optionSet.add(correctNumber + 2);
        
        setChallengeOptions(Array.from(optionSet).sort(() => Math.random() - 0.5));
        
        // Wait before showing the options
        setTimeout(() => {
            setShowChallengeOptions(true);
            playBeep(880, 150); // Play a different beep for the challenge
        }, 2000); // 2-second delay

    }, [currentCountdown]);

    const startGame = () => {
        setCurrentCountdown(startValue);
        setTotalTime(0);
        setLastCorrectTime(0);
        setGameState('counting');

        timerRef.current = setInterval(() => setTotalTime(t => t + 1000), 1000);

        const runCountdown = () => {
            countdownRef.current = setTimeout(() => {
                if (countdownMode === 'desc') {
                    setCurrentCountdown(c => c - 1);
                } else {
                    setCurrentCountdown(c => c + 1);
                }
                playBeep(); // Play beep every second
                
                if (Math.random() < 0.1) { 
                    generateChallenge();
                } else {
                    runCountdown();
                }
            }, 1000);
        };
        runCountdown();
    };

    const handleChallengeAnswer = (selectedNumber: number) => {
        if (selectedNumber === challengeNumber) {
            setLastCorrectTime(totalTime);
            setGameState('counting');
            timerRef.current = setInterval(() => setTotalTime(t => t + 1000), 1000);
            
            const runCountdown = () => {
                countdownRef.current = setTimeout(() => {
                    if (countdownMode === 'desc') {
                        setCurrentCountdown(c => c - 1);
                    } else {
                        setCurrentCountdown(c => c + 1);
                    }
                    playBeep();
                    if (Math.random() < 0.1) {
                         generateChallenge();
                    } else {
                        runCountdown();
                    }
                }, 1000);
            };
            runCountdown();
        } else {
            setGameState('gameOver');
             if (user) {
                addDoc(collection(db, 'concentrationSessions'), {
                    userId: user.uid,
                    duration: lastCorrectTime,
                    mode: 'countdown',
                    level: startValue,
                    createdAt: serverTimestamp(),
                }).catch(console.error);
            }
        }
    };
    
    const resetGame = () => {
        setGameState('setup');
        if(timerRef.current) clearInterval(timerRef.current);
        if(countdownRef.current) clearTimeout(countdownRef.current);
    }

    if (gameState === 'setup') {
        return (
            <div className="flex flex-col items-center justify-center h-full gap-4">
                 <Label htmlFor="start-value">Número inicial</Label>
                 <Input 
                    id="start-value" 
                    type="number"
                    value={startValue}
                    onChange={e => setStartValue(parseInt(e.target.value, 10))}
                    className="w-48 text-center"
                 />
                 <ToggleGroup 
                    type="single" 
                    defaultValue={countdownMode}
                    onValueChange={(value: 'desc' | 'asc') => value && setCountdownMode(value)}
                    className="my-2"
                >
                    <ToggleGroupItem value="desc" aria-label="Contagem regressiva">
                        <ArrowDown className="h-4 w-4 mr-2"/>
                        Regressiva
                    </ToggleGroupItem>
                    <ToggleGroupItem value="asc" aria-label="Contagem progressiva">
                        <ArrowUp className="h-4 w-4 mr-2"/>
                        Progressiva
                    </ToggleGroupItem>
                 </ToggleGroup>
                 <Button onClick={startGame}>Iniciar Desafio</Button>
            </div>
        );
    }
    
    if (gameState === 'counting') {
        return (
             <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
                <p className="text-lg text-muted-foreground">Ouvindo os bipes... mantenha a contagem.</p>
                <p className="text-xl text-primary font-semibold animate-pulse">Concentrando...</p>
             </div>
        )
    }

    if (gameState === 'challenge') {
        return (
             <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
                 <AnimatePresence mode="wait">
                 {!showChallengeOptions ? (
                    <motion.div
                        key="waiting"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex flex-col items-center gap-2"
                    >
                         <Loader2 className="h-10 w-10 animate-spin text-primary" />
                         <h2 className="text-2xl font-bold">Qual é o número?</h2>
                         <p className="text-muted-foreground">Prepare-se...</p>
                    </motion.div>
                 ) : (
                    <motion.div
                        key="options"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="w-full"
                    >
                        <h2 className="text-2xl font-bold mb-6">Qual é o número?</h2>
                        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mt-4">
                            {challengeOptions.map(option => (
                                <Button key={option} variant="outline" className="h-20 text-2xl" onClick={() => handleChallengeAnswer(option)}>
                                    {option}
                                </Button>
                            ))}
                        </div>
                    </motion.div>
                 )}
                </AnimatePresence>
             </div>
        )
    }

    if (gameState === 'gameOver') {
        return (
            <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
                <h2 className="text-2xl font-bold text-destructive">Fim de Jogo</h2>
                <p className="text-muted-foreground">O número correto era {challengeNumber}.</p>
                <p className="text-lg">Seu tempo de concentração foi de <strong className="text-primary">{Math.floor(lastCorrectTime/1000)} segundos</strong>.</p>
                <Button onClick={resetGame}>Tentar Novamente</Button>
            </div>
        )
    }

    return null;
}


export default function ConcentrationPage() {
  return (
    <div className="container mx-auto max-w-4xl py-8 px-4 flex flex-col h-full">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight">Treinamento de Concentração</h1>
        <p className="mt-2 text-muted-foreground max-w-md mx-auto">
          Exercite sua mente e fortaleça sua capacidade de focar no que realmente importa.
        </p>
      </div>

      <Tabs defaultValue="breathing" className="mt-8 flex-1 flex flex-col">
        <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="breathing" className="gap-2"><Timer className="h-4 w-4"/> Cronômetro de Respiração</TabsTrigger>
            <TabsTrigger value="countdown" className="gap-2"><BrainCircuit className="h-4 w-4"/> Desafio de Contagem</TabsTrigger>
        </TabsList>
        <TabsContent value="breathing" className="flex-1 flex flex-col">
          <BreathingTimer />
        </TabsContent>
        <TabsContent value="countdown" className="flex-1 flex flex-col">
          <CountdownChallenge />
        </TabsContent>
      </Tabs>
    </div>
  );
}
