import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Users, Shuffle, LayoutGrid, List, Download } from 'lucide-react';
import { Participant, Group } from '@/src/types';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import Papa from 'papaparse';

interface GroupingProps {
  participants: Participant[];
}

export function Grouping({ participants }: GroupingProps) {
  const [groupSize, setGroupSize] = useState([3]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const generateGroups = () => {
    if (participants.length === 0) {
      toast.error('請先匯入名單');
      return;
    }

    const shuffled = [...participants].sort(() => Math.random() - 0.5);
    const size = groupSize[0];
    const numGroups = Math.ceil(shuffled.length / size);
    const newGroups: Group[] = [];

    for (let i = 0; i < numGroups; i++) {
      newGroups.push({
        id: `group-${i + 1}`,
        name: `第 ${i + 1} 組`,
        members: shuffled.slice(i * size, (i + 1) * size),
      });
    }

    setGroups(newGroups);
    toast.success(`成功將 ${participants.length} 人分成 ${newGroups.length} 組`);
  };

  const downloadCSV = () => {
    if (groups.length === 0) return;

    const csvData = groups.flatMap(group => 
      group.members.map(member => ({
        '組別': group.name,
        '姓名': member.name
      }))
    );

    const csv = Papa.unparse(csvData);
    const blob = new Blob(["\ufeff" + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `分組結果_${new Date().toLocaleDateString()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('分組結果已下載');
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5"/>
            自動分組設定
          </CardTitle>
          <CardDescription>設定每組人數並自動隨機分配</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <Label>每組人數: <span className="text-primary font-bold text-lg">{groupSize[0]}</span></Label>
              <span className="text-sm text-muted-foreground">
                預計分成 {Math.ceil(participants.length / groupSize[0])} 組
              </span>
            </div>
            <Slider value={groupSize} onValueChange={setGroupSize} max={Math.max(10, participants.length)} min={1} step={1} className="py-4"/>
          </div>

          <div className="flex gap-4">
            <Button onClick={generateGroups} className="flex-1 h-12 text-lg">
              <Shuffle className="w-5 h-5 mr-2"/>
              開始自動分組
            </Button>
            {groups.length > 0 && (
              <Button variant="outline" onClick={downloadCSV} className="h-12 border-primary text-primary hover:bg-primary/5">
                <Download className="w-5 h-5 mr-2"/>
                下載 CSV
              </Button>
            )}
            <div className="flex border rounded-md overflow-hidden">
              <Button variant={viewMode === 'grid' ? 'secondary' : 'ghost'} size="icon" onClick={() => setViewMode('grid')}
                className="rounded-none"
              >
                <LayoutGrid className="w-4 h-4"/>
              </Button>
              <Button variant={viewMode === 'list' ? 'secondary' : 'ghost'} size="icon" onClick={() => setViewMode('list')}
                className="rounded-none"
              >
                <List className="w-4 h-4"/>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>


      {groups.length > 0 && (
        <div className={viewMode === 'grid' ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" : "space-y-4"}>
          {groups.map((group, groupIdx) => (
            <motion.div key={group.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: groupIdx * 0.05 }}>
              <Card className="h-full border-l-4 border-l-primary shadow-sm hover:shadow-md transition-shadow">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex items-center justify-between">
                    {group.name}
                    <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full">
                      {group.members.length} 人
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {group.members.map((member) => (
                      <div key={member.id} className="bg-muted px-3 py-1 rounded-md text-sm font-medium">
                        {member.name}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {groups.length === 0 && participants.length > 0 && (
        <div className="text-center py-20 border-2 border-dashed rounded-xl text-muted-foreground italic">
          點擊「開始自動分組」按鈕以產生結果
        </div>
      )}
      
      {participants.length === 0 && (
        <div className="text-center py-20 border-2 border-dashed rounded-xl text-muted-foreground italic">
          請先在「名單管理」分頁匯入成員
        </div>
      )}
    </div>
  );
}
