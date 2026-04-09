import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Trophy, RotateCcw, Play, Pause } from 'lucide-react';
import { Participant } from '@/src/types';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';

interface LuckyDrawProps {
  participants: Participant[];
}

export function LuckyDraw({ participants }: LuckyDrawProps) {
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [winner, setWinner] = useState<Participant | null>(null);
  const [winnersHistory, setWinnersHistory] = useState<Participant[]>([]);
  const [allowDuplicates, setAllowDuplicates] = useState(false);
  const [availableParticipants, setAvailableParticipants] = useState<Participant[]>([]);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setAvailableParticipants(participants);
  }, [participants]);

  const startDraw = () => {
    if (participants.length === 0) {
      toast.error('請先匯入名單');
      return;
    }

    const pool = allowDuplicates ? participants : availableParticipants;
    
    if (pool.length === 0) {
      toast.error('所有人都已經中獎了！');
      return;
    }

    setIsDrawing(true);
    setWinner(null);

    let speed = 50;
    const animate = () => {
      setCurrentIndex((prev) => (prev + 1) % pool.length);
      timerRef.current = setTimeout(animate, speed);
    };

    animate();

    // Stop after 3 seconds
    setTimeout(() => {
      stopDraw(pool);
    }, 3000);
  };

  const stopDraw = (pool: Participant[]) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    
    const finalIndex = Math.floor(Math.random() * pool.length);
    const selectedWinner = pool[finalIndex];
    
    setCurrentIndex(finalIndex);
    setWinner(selectedWinner);
    setIsDrawing(false);
    setWinnersHistory((prev) => [selectedWinner, ...prev]);

    if (!allowDuplicates) {
      setAvailableParticipants((prev) => prev.filter((p) => p.id !== selectedWinner.id));
    }

    toast.success(`恭喜 ${selectedWinner.name} 中獎！`);
  };

  const resetHistory = () => {
    setWinnersHistory([]);
    setAvailableParticipants(participants);
    setWinner(null);
    toast.info('抽籤紀錄已重置');
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-2 overflow-hidden bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-500"/>
              獎品抽籤
            </CardTitle>
            <CardDescription>點擊開始按鈕進行隨機抽籤</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center py-12 space-y-10">
            <div className="relative w-full max-w-3xl h-96 flex items-center justify-center bg-background rounded-[2rem] border-4 border-primary/30 shadow-2xl overflow-hidden">
              <AnimatePresence mode="wait">
                {isDrawing ? (
                  <motion.div key="drawing" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="text-6xl sm:text-7xl md:text-8xl font-bold text-primary tracking-wider">
                    {(allowDuplicates ? participants : availableParticipants)[currentIndex]?.name}
                  </motion.div>
                ) : winner ? (
                  <motion.div key="winner" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex flex-col items-center py-8">
                    <div className="text-yellow-500 mb-6">
                      <Trophy className="w-16 h-16 md:w-24 md:h-24 drop-shadow-md"/>
                    </div>
                    <div className="text-7xl sm:text-8xl md:text-9xl font-black text-primary drop-shadow-2xl text-center px-8 leading-tight">
                      {winner.name}
                    </div>
                    <div className="mt-8 text-lg font-bold text-muted-foreground uppercase tracking-[0.4em]">
                      WINNER
                    </div>
                  </motion.div>
                ) : (
                  <div className="text-muted-foreground text-2xl italic font-medium">準備就緒</div>
                )}
              </AnimatePresence>
              
              {/* Decorative elements */}
              <div className="absolute top-0 left-0 w-full h-4 bg-gradient-to-r from-transparent via-primary/20 to-transparent"/>
              <div className="absolute bottom-0 left-0 w-full h-4 bg-gradient-to-r from-transparent via-primary/20 to-transparent"/>
            </div>

            <div className="flex flex-col items-center space-y-6 w-full max-w-sm">
              <div className="flex items-center space-x-2 bg-muted p-3 rounded-lg w-full justify-between">
                <Label htmlFor="duplicate-mode" className="cursor-pointer">允許重複中獎</Label>
                <Switch id="duplicate-mode" checked={allowDuplicates} onCheckedChange={setAllowDuplicates} disabled={isDrawing}/>
              </div>

              <Button size="lg" className="w-full h-16 text-xl font-bold shadow-lg hover:scale-105 transition-transform" onClick={startDraw} disabled={isDrawing || participants.length === 0 || (!allowDuplicates && availableParticipants.length === 0)}>
                {isDrawing ? (
                  <>
                    <Pause className="mr-2 h-6 w-6 animate-pulse"/>
                    抽籤中...
                  </>
                ) : (
                  <>
                    <Play className="mr-2 h-6 w-6"/>
                    開始抽籤
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="h-full flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div>
              <CardTitle>中獎紀錄</CardTitle>
              <CardDescription>最近的獲獎者</CardDescription>
            </div>
            <Button variant="ghost" size="icon" onClick={resetHistory} title="重置">
              <RotateCcw className="w-4 h-4"/>
            </Button>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto">
            {winnersHistory.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground italic text-sm">
                尚無中獎紀錄
              </div>
            ) : (
              <div className="space-y-3">
                {winnersHistory.map((w, idx) => (
                  <motion.div key={`${w.id}-${idx}`} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border border-muted">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-mono text-muted-foreground w-4">
                        {winnersHistory.length - idx}
                      </span>
                      <span className="font-medium">{w.name}</span>
                    </div>
                    <Trophy className="w-4 h-4 text-yellow-500 opacity-50"/>
                  </motion.div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
