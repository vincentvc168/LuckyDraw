import React, { useState, useRef, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Upload, UserPlus, Trash2, Users, AlertCircle, CheckCircle2 } from 'lucide-react';
import Papa from 'papaparse';
import { Participant } from '@/src/types';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface ParticipantInputProps {
  onParticipantsChange: (participants: Participant[]) => void;
  participants: Participant[];
}

const MOCK_NAMES = [
  '陳小明', '林美玲', '張大衛', '李婉婷', '王志強', 
  '吳淑芬', '劉建宏', '蔡宜君', '楊雅婷', '黃俊傑',
  '許家豪', '鄭凱文', '謝佩珊', '郭建志', '曾怡君',
  '廖健安', '曹雅雯', '潘冠廷', '江秀英', '何明哲'
];

export function ParticipantInput({ onParticipantsChange, participants }: ParticipantInputProps) {
  const [textInput, setTextInput] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const duplicateNames = useMemo(() => {
    const counts = new Map<string, number>();
    participants.forEach(p => {
      counts.set(p.name, (counts.get(p.name) || 0) + 1);
    });
    return new Set(
      Array.from(counts.entries())
        .filter(([_, count]) => count > 1)
        .map(([name]) => name)
    );
  }, [participants]);

  const handleTextInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setTextInput(e.target.value);
  };

  const addFromText = () => {
    const names = textInput
      .split('\n')
      .map((n) => n.trim())
      .filter((n) => n !== '');
    
    if (names.length === 0) {
      toast.error('請輸入姓名');
      return;
    }

    const newParticipants: Participant[] = names.map((name) => ({
      id: Math.random().toString(36).substr(2, 9),
      name,
    }));

    onParticipantsChange([...participants, ...newParticipants]);
    setTextInput('');
    toast.success(`成功新增 ${names.length} 位成員`);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      complete: (results) => {
        const names: string[] = [];
        results.data.forEach((row: any) => {
          if (Array.isArray(row)) {
            row.forEach((cell) => {
              if (typeof cell === 'string' && cell.trim()) {
                names.push(cell.trim());
              }
            });
          } else if (typeof row === 'object' && row !== null) {
            Object.values(row).forEach((val) => {
              if (typeof val === 'string' && val.trim()) {
                names.push(val.trim());
              }
            });
          }
        });

        if (names.length === 0) {
          toast.error('CSV 檔案中未找到有效姓名');
          return;
        }

        const newParticipants: Participant[] = names.map((name) => ({
          id: Math.random().toString(36).substr(2, 9),
          name,
        }));

        onParticipantsChange([...participants, ...newParticipants]);
        toast.success(`成功從 CSV 匯入 ${names.length} 位成員`);
      },
      header: false,
      skipEmptyLines: true,
    });
    
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const clearAll = () => {
    onParticipantsChange([]);
    toast.info('名單已清空');
  };

  const loadMockData = () => {
    const mockParticipants: Participant[] = MOCK_NAMES.map(name => ({
      id: Math.random().toString(36).substr(2, 9),
      name
    }));
    onParticipantsChange(mockParticipants);
    toast.success('已載入模擬名單');
  };

  const removeDuplicates = () => {
    const seen = new Set<string>();
    const uniqueParticipants = participants.filter(p => {
      if (seen.has(p.name)) return false;
      seen.add(p.name);
      return true;
    });
    
    const removedCount = participants.length - uniqueParticipants.length;
    onParticipantsChange(uniqueParticipants);
    toast.success(`已移除 ${removedCount} 個重複姓名`);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-2 border-dashed border-muted-foreground/20 bg-muted/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="w-5 h-5"/>
              上傳 CSV
            </CardTitle>
            <CardDescription>上傳包含姓名的 CSV 檔案</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-4 space-y-4">
              <input type="file" accept=".csv" className="hidden" ref={fileInputRef} onChange={handleFileUpload}/>
              <Button variant="outline" onClick={() => fileInputRef.current?.click()}
                className="w-full h-24 flex flex-col gap-2 border-2 border-dashed"
              >
                <Upload className="w-8 h-8 opacity-50"/>
                <span>點擊上傳 CSV</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserPlus className="w-5 h-5"/>
              貼上姓名
            </CardTitle>
            <CardDescription>每行一個姓名</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea placeholder="例如：
王小明
李小華
張大同" value={textInput} onChange={handleTextInputChange} className="min-h-[100px] font-mono text-sm"/>
            <Button onClick={addFromText} className="w-full">
              新增至名單
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-primary/5 border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              快速開始
            </CardTitle>
            <CardDescription>使用預設名單進行測試</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col h-[180px] justify-center space-y-4">
            <p className="text-sm text-muted-foreground text-center">
              如果您還沒有名單，可以點擊下方按鈕載入 20 位模擬成員。
            </p>
            <Button variant="secondary" onClick={loadMockData} className="w-full">
              載入模擬名單
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <div className="space-y-1">
            <CardTitle className="flex items-center gap-2">
              目前名單 ({participants.length} 人)
              {duplicateNames.size > 0 && (
                <span className="flex items-center gap-1 text-xs font-normal bg-destructive/10 text-destructive px-2 py-0.5 rounded-full">
                  <AlertCircle className="w-3 h-3" />
                  發現重複姓名
                </span>
              )}
            </CardTitle>
            <CardDescription>已加入的參與者清單</CardDescription>
          </div>
          <div className="flex gap-2">
            {duplicateNames.size > 0 && (
              <Button 
                variant="outline" 
                size="sm" 
                onClick={removeDuplicates}
                className="text-destructive border-destructive hover:bg-destructive/10"
              >
                移除重複
              </Button>
            )}
            {participants.length > 0 && (
              <Button variant="ghost" size="sm" onClick={clearAll} className="text-muted-foreground hover:text-destructive hover:bg-destructive/10">
                <Trash2 className="w-4 h-4 mr-2" />
                清空全部
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="max-h-[300px] overflow-y-auto pr-2">
            {participants.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground italic">
                尚未加入任何參與者
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {participants.map((p) => (
                  <div
                    key={p.id}
                    className={cn(
                      "px-3 py-1 rounded-full text-sm flex items-center gap-2 animate-in fade-in zoom-in duration-300 transition-colors",
                      duplicateNames.has(p.name) 
                        ? "bg-destructive/20 text-destructive border border-destructive/30" 
                        : "bg-secondary text-secondary-foreground"
                    )}
                  >
                    {duplicateNames.has(p.name) && <AlertCircle className="w-3 h-3" />}
                    {p.name}
                    <button
                      onClick={() => onParticipantsChange(participants.filter((x) => x.id !== p.id))}
                      className="hover:text-destructive transition-colors ml-1"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
