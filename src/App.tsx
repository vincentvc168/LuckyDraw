/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Tabs as ShadcnTabs, TabsContent as ShadcnTabsContent, TabsList as ShadcnTabsList, TabsTrigger as ShadcnTabsTrigger } from '@/components/ui/tabs';
import { ParticipantInput } from '@/src/components/ParticipantInput';
import { LuckyDraw } from '@/src/components/LuckyDraw';
import { Grouping } from '@/src/components/Grouping';
import { Participant } from '@/src/types';
import { Toaster } from '@/components/ui/sonner';
import { Users, Trophy, Settings2, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

export default function App() {
  const [participants, setParticipants] = useState<Participant[]>([]);

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-slate-900 font-sans selection:bg-primary/20">
      <Toaster position="top-center" richColors />
      
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-primary p-2 rounded-xl shadow-lg shadow-primary/20">
              <Sparkles className="w-6 h-6 text-white"/>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800">
              HR 抽籤分組工具
            </h1>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-sm text-slate-500 font-medium">
            <Users className="w-4 h-4"/>
            <span>目前名單: {participants.length} 人</span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <ShadcnTabs defaultValue="input" className="space-y-8">
            <div className="flex justify-center">
              <ShadcnTabsList className="grid w-full max-w-md grid-cols-3 h-12 p-1 bg-slate-200/50 rounded-xl">
                <ShadcnTabsTrigger value="input" className="rounded-lg data-[state=active]:shadow-md">
                  <Settings2 className="w-4 h-4 mr-2"/>
                  名單管理
                </ShadcnTabsTrigger>
                <ShadcnTabsTrigger value="draw" className="rounded-lg data-[state=active]:shadow-md">
                  <Trophy className="w-4 h-4 mr-2"/>
                  獎品抽籤
                </ShadcnTabsTrigger>
                <ShadcnTabsTrigger value="group" className="rounded-lg data-[state=active]:shadow-md">
                  <Users className="w-4 h-4 mr-2"/>
                  自動分組
                </ShadcnTabsTrigger>
              </ShadcnTabsList>
            </div>

            <ShadcnTabsContent value="input" className="mt-0 focus-visible:outline-none">
              <ParticipantInput participants={participants} onParticipantsChange={setParticipants}/>
            </ShadcnTabsContent>

            <ShadcnTabsContent value="draw" className="mt-0 focus-visible:outline-none">
              <LuckyDraw participants={participants}/>
            </ShadcnTabsContent>

            <ShadcnTabsContent value="group" className="mt-0 focus-visible:outline-none">
              <Grouping participants={participants}/>
            </ShadcnTabsContent>
          </ShadcnTabs>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="mt-auto py-8 border-t border-slate-200">
        <div className="max-w-6xl mx-auto px-4 text-center text-slate-400 text-sm">
          <p>© 2026 HR 抽籤分組工具 · 提升團隊互動的專業助手</p>
        </div>
      </footer>
    </div>
  );
}


