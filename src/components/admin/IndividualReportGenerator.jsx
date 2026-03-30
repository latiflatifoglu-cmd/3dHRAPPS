import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { FileSearch, Loader2, ChevronsUpDown, Check, AlertTriangle } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from "@/components/ui/command";
import { cn } from '@/lib/utils';
import { adminSupabase } from '@/lib/adminSupabaseClient';

const IndividualReportGenerator = () => {
    const { toast } = useToast();
    const [participants, setParticipants] = useState([]);
    const [completedSurveysForParticipant, setCompletedSurveysForParticipant] = useState([]);
    const [selectedParticipant, setSelectedParticipant] = useState(null);
    const [selectedSurvey, setSelectedSurvey] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(false);
    const [popoverOpen, setPopoverOpen] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
      const fetchInitialData = async () => {
        setIsFetching(true);
        setError(null);
        try {
          const { data, error: functionError } = await adminSupabase.functions.invoke('get-report-data', {
            body: { action: 'getInitialData' },
          });
          if (functionError) throw functionError;
          setParticipants(data.participants || []);
        } catch (err) {
          setError('Katılımcı verileri yüklenirken bir hata oluştu.');
          toast({ variant: 'destructive', title: 'Hata', description: err.message });
          console.error(err);
        } finally {
          setIsFetching(false);
        }
      };
      fetchInitialData();
    }, [toast]);

    useEffect(() => {
        if(selectedParticipant) {
            const participantData = participants.find(p => p.id === selectedParticipant.id);
            setCompletedSurveysForParticipant(participantData?.completed_surveys || []);
            
            const currentSurveyStillValid = participantData?.completed_surveys.some(s => s.id === selectedSurvey?.id);
            if(!currentSurveyStillValid) {
                setSelectedSurvey(null);
            }
        } else {
            setCompletedSurveysForParticipant([]);
            setSelectedSurvey(null);
        }
    }, [selectedParticipant, participants, selectedSurvey]);


    const handleGenerateReport = async () => {
        if (!selectedParticipant || !selectedSurvey) {
            toast({ title: 'Eksik Seçim', description: 'Rapor oluşturmak için bir katılımcı ve uygulama seçmelisiniz.', variant: 'destructive' });
            return;
        }

        setIsLoading(true);
        try {
            const { data, error: functionError } = await adminSupabase.functions.invoke('get-report-data', {
              body: {
                action: 'generateReport',
                participant_id: selectedParticipant.id,
                survey_id: selectedSurvey.id,
              },
            });

            if (functionError) throw functionError;
            
            if(data.status === 'not_found') {
                 toast({ variant: 'destructive', title: 'Rapor Bulunamadı', description: 'Bu katılımcı için ilgili rapor verisi bulunamadı. Lütfen önce raporun oluşturulduğundan emin olun.' });
                 setIsLoading(false);
                 return;
            }

            const reportData = {
                name: selectedParticipant.name,
                token: `ID-${selectedParticipant.id.substring(0, 8)}`.toUpperCase(),
                tur: selectedSurvey.title,
                scores: data.scores,
            };

            const encodedData = btoa(encodeURIComponent(JSON.stringify(reportData)));
            window.open(`/report/individual?data=${encodedData}`, '_blank');

        } catch (err) {
            toast({ variant: 'destructive', title: 'Rapor Oluşturulamadı', description: err.message });
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };
    
    return (
        <div className="bg-white rounded-xl shadow-sm p-6 space-y-8">
            <h2 className="text-2xl font-bold text-gray-900">Bireysel Rapor Oluşturucu</h2>
            
             {error && (
                <div className="flex items-center gap-4 p-4 bg-red-50 text-red-800 border border-red-200 rounded-lg">
                    <AlertTriangle className="w-6 h-6" />
                    <p>{error}</p>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                    <Label>Katılımcı</Label>
                    <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
                        <PopoverTrigger asChild>
                            <Button
                                variant="outline"
                                role="combobox"
                                aria-expanded={popoverOpen}
                                className="w-full justify-between"
                                disabled={isFetching}
                            >
                                {isFetching ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Yükleniyor...</> : 
                                (selectedParticipant
                                    ? participants.find((p) => p.id === selectedParticipant.id)?.name
                                    : "Katılımcı seçin...")}
                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                            <Command>
                                <CommandInput placeholder="Katılımcı ara..." />
                                <CommandEmpty>Tamamlanmış uygulaması olan katılımcı bulunamadı.</CommandEmpty>
                                <CommandGroup className="max-h-60 overflow-y-auto">
                                    {participants.map((participant) => (
                                        <CommandItem
                                            key={participant.id}
                                            value={participant.name}
                                            onSelect={() => {
                                                const fullParticipant = participants.find(p => p.id === participant.id);
                                                setSelectedParticipant(fullParticipant);
                                                setSelectedSurvey(null);
                                                setPopoverOpen(false);
                                            }}
                                        >
                                            <Check
                                                className={cn(
                                                    "mr-2 h-4 w-4",
                                                    selectedParticipant?.id === participant.id ? "opacity-100" : "opacity-0"
                                                )}
                                            />
                                            {participant.name} ({participant.email})
                                        </CommandItem>
                                    ))}
                                </CommandGroup>
                            </Command>
                        </PopoverContent>
                    </Popover>
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="survey">Uygulama</Label>
                    <Select 
                        value={selectedSurvey?.id || ''} 
                        onValueChange={(surveyId) => {
                            const survey = completedSurveysForParticipant.find(s => s.id === surveyId);
                            setSelectedSurvey(survey);
                        }}
                        disabled={!selectedParticipant || completedSurveysForParticipant.length === 0}
                    >
                        <SelectTrigger id="survey">
                            <SelectValue placeholder="Tamamlanan bir uygulama seçin" />
                        </SelectTrigger>
                        <SelectContent>
                            {completedSurveysForParticipant.map(survey => (
                                <SelectItem key={survey.id} value={survey.id}>{survey.title}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <div className="flex justify-end">
                <Button onClick={handleGenerateReport} disabled={isLoading || isFetching || !selectedParticipant || !selectedSurvey}>
                    {isLoading ? (
                        <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Oluşturuluyor...
                        </>
                    ) : (
                        <>
                            <FileSearch className="w-4 h-4 mr-2" />
                            Rapor Oluştur
                        </>
                    )}
                </Button>
            </div>
        </div>
    );
};

export default IndividualReportGenerator;