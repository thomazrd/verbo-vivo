
"use client";

import { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp, query, where, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Loader2, Play, Square, Timer, Target } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import type { ConcentrationSession } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';

export default function ConcentrationPage() {
  const { user } = useAuth();
  const [sessionState, setSessionState] = useState<'idle' | 'running' | 'finished'>('idle');
  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [lastRecord, setLastRecord] = useState<number | null>(null);
  const [personalBest, setPersonalBest] = useState<number | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Fetch personal best record
  useEffect(() => {
    if (!user) return;
    const sessionsQuery = query(
      collection(db, 'concentrationSessions'),
      where('userId', '==', user.uid),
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

  const handleStop = useCallback(async () => {
    if (!startTime) return;
    const finalTime = Date.now() - startTime;
    setElapsedTime(finalTime);
    setLastRecord(finalTime);
    setSessionState('finished');

    if (user) {
      try {
        await addDoc(collection(db, 'concentrationSessions'), {
          userId: user.uid,
          duration: finalTime,
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        console.error("Error saving concentration session:", error);
      }
    }
  }, [startTime, user]);

  const handleReset = useCallback(() => {
    setSessionState('idle');
    setElapsedTime(0);
  }, []);
  
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
        if (event.code === 'Space') {
            event.preventDefault();
            if (sessionState === 'idle') {
                handleStart();
            } else if (sessionState === 'running') {
                handleStop();
            } else if (sessionState === 'finished') {
                handleReset();
            }
        }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
        window.removeEventListener('keydown', handleKeyDown);
    };
  }, [sessionState, handleStart, handleStop, handleReset]);
  
  return (
    <div className="container mx-auto max-w-2xl py-8 px-4 flex flex-col items-center justify-center text-center min-h-full">
      <Target className="h-12 w-12 text-primary" />
      <h1 className="text-3xl font-bold tracking-tight mt-4">Exercício de Concentração</h1>
      <p className="mt-2 text-muted-foreground max-w-md">
        Feche os olhos, concentre-se na sua respiração e pressione ESPAÇO quando sua mente se distrair.
      </p>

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
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <Button size="lg" className="h-16 px-10 text-lg" onClick={handleStart}>
              <Play className="mr-2 h-5 w-5" />
              Iniciar (Espaço)
            </Button>
          </motion.div>
        )}

        {sessionState === 'running' && (
           <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center gap-4"
           >
            <p className="text-6xl font-bold font-mono tracking-tighter text-foreground">{formatTime(elapsedTime)}</p>
            <Button
                variant="destructive"
                className="w-48 h-48 rounded-full text-2xl font-bold shadow-lg transform active:scale-95 transition-transform"
                onClick={handleStop}
            >
                Parar
            </Button>
           </motion.div>
        )}

         {sessionState === 'finished' && (
           <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center gap-4 text-center"
           >
                <p className="text-sm text-muted-foreground">Tempo Registrado</p>
                <p className="text-7xl font-bold font-mono tracking-tighter text-primary">{formatTime(elapsedTime)}</p>
                <Button size="lg" className="mt-6" onClick={handleReset}>Tentar Novamente (Espaço)</Button>
           </motion.div>
        )}
      </div>

    </div>
  );
}
