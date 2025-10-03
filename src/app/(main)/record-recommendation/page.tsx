
"use client";

import { useState, useRef, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Loader2, Video, Camera, Mic, Play, Pause, Send, Redo, Plus, ThumbsUp, Star, Handshake } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { User } from 'lucide-react';


type RecordingState = 'idle' | 'permission' | 'recording' | 'preview' | 'submitting' | 'submitted' | 'error';
type PageStep = 'intro' | 'recording';

// Mock data for the user being recommended
const recommendedUser = {
    name: 'Sofia Vergara',
    title: 'VC Partner',
    avatar: 'https://placehold.co/100x100/60A5FA/FFFFFF/png?text=SV'
};

const recommendationTips = [
    { text: "Mencione há quanto tempo você conhece a pessoa.", icon: Handshake },
    { text: "Destaque uma qualidade ou negociação específica.", icon: Star },
    { text: "Seja autêntico e direto.", icon: ThumbsUp },
];


export default function RecordRecommendationPage() {
  const { toast } = useToast();
  const [pageStep, setPageStep] = useState<PageStep>('intro');
  const [recordingState, setRecordingState] = useState<RecordingState>('idle');
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [recordedVideoUrl, setRecordedVideoUrl] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);

  const getCameraPermission = useCallback(async () => {
      setRecordingState('permission');
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        setHasCameraPermission(true);
        if (videoRef.current) {
            videoRef.current.srcObject = stream;
        }
        setRecordingState('idle');
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        setRecordingState('error');
        toast({
          variant: 'destructive',
          title: 'Acesso à Câmera Negado',
          description: 'Por favor, habilite as permissões de câmera e microfone em seu navegador.',
        });
      }
  }, [toast]);
  
  useEffect(() => {
    if (pageStep === 'recording' && hasCameraPermission === null) {
      getCameraPermission();
    }
  }, [pageStep, hasCameraPermission, getCameraPermission]);


  useEffect(() => {
    // Cleanup stream on component unmount
    return () => {
        if(videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
        }
    }
  }, []);
  
  const handleStartProcess = () => {
    setPageStep('recording');
  }

  const startRecording = () => {
    if (recordingState !== 'idle' || !videoRef.current?.srcObject) return;

    setCountdown(3);
    const countdownInterval = setInterval(() => {
        setCountdown(prev => (prev !== null && prev > 1) ? prev - 1 : null);
    }, 1000);
    
    setTimeout(() => {
        clearInterval(countdownInterval);
        setCountdown(null);
        setRecordingState('recording');
        recordedChunksRef.current = [];
        const stream = videoRef.current!.srcObject as MediaStream;
        mediaRecorderRef.current = new MediaRecorder(stream, { mimeType: 'video/webm' });
        
        mediaRecorderRef.current.ondataavailable = (event) => {
            if (event.data.size > 0) {
                recordedChunksRef.current.push(event.data);
            }
        };

        mediaRecorderRef.current.onstop = () => {
            const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
            const url = URL.createObjectURL(blob);
            setRecordedVideoUrl(url);
            setRecordingState('preview');
        };

        mediaRecorderRef.current.start();
    }, 3000);
  };

  const stopRecording = () => {
    if (recordingState !== 'recording' || !mediaRecorderRef.current) return;
    mediaRecorderRef.current.stop();
  };

  const handleRetake = () => {
    if (recordedVideoUrl) {
      URL.revokeObjectURL(recordedVideoUrl);
    }
    setRecordedVideoUrl(null);
    setRecordingState('idle');
    getCameraPermission(); // Ensure camera stream is ready again
  };

  const handleSubmit = async () => {
    if (recordingState !== 'preview' || !recordedVideoUrl) return;
    setRecordingState('submitting');
    
    // Simulate upload/submission
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    setRecordingState('submitted');
     toast({
        title: 'Recomendação Enviada!',
        description: 'Obrigado por compartilhar seu testemunho.',
    });
  };
  
  const renderRecordingContent = () => {
      // Sempre renderiza o vídeo, mas controla a visibilidade com CSS
      const showVideoElement = pageStep === 'recording' && recordingState !== 'submitted';
      
      return (
        <>
            <div className={cn("relative w-full aspect-video bg-black rounded-md overflow-hidden", !showVideoElement && "hidden")}>
                <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
                {countdown !== null && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                    <span className="text-8xl font-bold text-white drop-shadow-lg animate-ping">{countdown}</span>
                </div>
                )}
                {recordingState === 'recording' && (
                <div className="absolute top-4 right-4 flex items-center gap-2 bg-destructive text-destructive-foreground px-3 py-1 rounded-full">
                    <div className="w-3 h-3 rounded-full bg-white animate-pulse"></div>
                    <span className="text-sm font-semibold">GRAVANDO</span>
                </div>
                )}
                 {recordingState === 'preview' && (
                    <video src={recordedVideoUrl || ''} className="absolute inset-0 w-full h-full object-cover" controls autoPlay loop />
                )}
            </div>

            {hasCameraPermission === false && (
                 <Alert variant="destructive">
                    <Camera className="h-4 w-4" />
                    <AlertTitle>Erro de Permissão</AlertTitle>
                    <AlertDescription>
                        Não foi possível acessar sua câmera. Verifique as permissões do seu navegador e recarregue a página.
                    </AlertDescription>
                </Alert>
            )}

            {recordingState === 'permission' && (
                <div className="w-full aspect-video rounded-md bg-black flex items-center justify-center"><Loader2 className="h-10 w-10 animate-spin text-white"/></div>
            )}

            {recordingState === 'submitted' && (
                <div className="w-full aspect-video rounded-md bg-green-50 flex items-center justify-center text-center p-4">
                    <div>
                    <h2 className="text-xl font-bold text-green-700">Recomendação Enviada com Sucesso!</h2>
                    <p className="text-green-600 mt-2">Agradecemos sua contribuição para fortalecer nossa rede de confiança.</p>
                    </div>
                </div>
            )}
        </>
      )
  }
  
  const renderActions = () => {
    switch(recordingState) {
        case 'idle':
            return (
                <Button size="lg" onClick={startRecording} className="w-full" disabled={!hasCameraPermission}>
                    <Mic className="mr-2 h-5 w-5" />
                    Iniciar Gravação
                </Button>
            );
        case 'recording':
            return (
                <Button size="lg" variant="destructive" onClick={stopRecording} className="w-full">
                    <Pause className="mr-2 h-5 w-5" />
                    Parar Gravação
                </Button>
            );
        case 'preview':
            return (
                <div className="flex flex-col sm:flex-row gap-2 w-full">
                    <Button size="lg" variant="outline" onClick={handleRetake} className="w-full">
                        <Redo className="mr-2 h-5 w-5" />
                        Gravar Novamente
                    </Button>
                    <Button size="lg" onClick={handleSubmit} className="w-full">
                        <Send className="mr-2 h-5 w-5" />
                        Enviar Recomendação
                    </Button>
                </div>
            );
        case 'submitting':
             return (
                <Button size="lg" className="w-full" disabled>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Enviando...
                </Button>
            );
        case 'submitted':
             return (
                <Button size="lg" onClick={handleRetake} className="w-full">
                    <Plus className="mr-2 h-5 w-5" />
                    Gravar Outra
                </Button>
            );
        default:
            return null;
    }
  }


  return (
    <div className="container mx-auto max-w-2xl py-8 px-4">
        <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold tracking-tight">Gravar Recomendação</h1>
            <p className="mt-2 text-muted-foreground">
              Seu testemunho em vídeo é uma "prova social" que valida a credibilidade de um membro na rede.
            </p>
        </div>
        
        {pageStep === 'intro' ? (
            <div className="space-y-6">
                <Card className="text-center">
                    <CardHeader>
                        <CardTitle>Você está recomendando:</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col items-center gap-2">
                        <Avatar className="h-24 w-24 border-4">
                            <AvatarImage src={recommendedUser.avatar} />
                            <AvatarFallback><User className="h-10 w-10"/></AvatarFallback>
                        </Avatar>
                        <div>
                            <p className="text-xl font-bold">{recommendedUser.name}</p>
                            <p className="text-muted-foreground">{recommendedUser.title}</p>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Por que sua recomendação é importante?</CardTitle>
                        <CardDescription>
                            Em negociações de alto valor, a confiança é o ativo mais importante. Seu vídeo ajuda a construir essa confiança.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                       {recommendationTips.map((tip, index) => {
                           const TipIcon = tip.icon;
                           return (
                               <div key={index} className="flex items-start gap-3">
                                   <TipIcon className="h-5 w-5 text-primary mt-0.5 shrink-0"/>
                                   <p className="text-sm text-muted-foreground">{tip.text}</p>
                               </div>
                           )
                       })}
                    </CardContent>
                </Card>

                <Button size="lg" className="w-full" onClick={handleStartProcess}>
                    <Video className="mr-2 h-5 w-5" />
                    Gravar Recomendação
                </Button>

            </div>
        ) : (
            <Card>
                <CardContent className="p-6 space-y-4">
                    {renderRecordingContent()}
                    <div className="pt-4">
                      {renderActions()}
                    </div>
                </CardContent>
            </Card>
        )}
    </div>
  );
}

    