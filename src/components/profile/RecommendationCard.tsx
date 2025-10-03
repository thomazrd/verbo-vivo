"use client";

import { useState } from 'react';
import type { Recommendation } from '@/lib/types';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Quote, Video } from 'lucide-react';
import { CustomYoutubePlayer } from '../common/CustomYoutubePlayer';
import { Dialog, DialogContent, DialogTrigger } from '../ui/dialog';

interface RecommendationCardProps {
  recommendation: Recommendation;
}

function getYoutubeVideoId(url: string): string | null {
  const regex = /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
  const match = url.match(regex);
  return match ? match[1] : null;
}

export function RecommendationCard({ recommendation }: RecommendationCardProps) {
    const videoId = recommendation.videoUrl ? getYoutubeVideoId(recommendation.videoUrl) : null;

    return (
        <Card>
            <CardHeader className="flex flex-row items-center gap-4">
                 <Avatar className="h-12 w-12 border">
                    <AvatarImage src={recommendation.authorAvatar} alt={recommendation.authorName} />
                    <AvatarFallback>{recommendation.authorName[0]}</AvatarFallback>
                </Avatar>
                <div>
                    <p className="font-bold">{recommendation.authorName}</p>
                    <p className="text-sm text-muted-foreground">{recommendation.authorTitle}</p>
                </div>
            </CardHeader>
            <CardContent>
                 <blockquote className="border-l-4 border-primary/50 pl-4 italic text-muted-foreground">
                    "{recommendation.text}"
                </blockquote>
                {videoId && (
                    <Dialog>
                        <DialogTrigger asChild>
                             <Button variant="outline" className="mt-4">
                                <Video className="mr-2 h-4 w-4"/>
                                Ver recomendação em vídeo
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                             <CustomYoutubePlayer videoId={videoId} />
                        </DialogContent>
                    </Dialog>
                )}
            </CardContent>
        </Card>
    )
}
