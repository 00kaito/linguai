import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Loader2, Languages, MessageSquare, ClipboardList, Sparkles, CheckCircle } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface LessonGeneratorProps {
  onLessonGenerated?: (lessonId: string) => void;
  className?: string;
}

export default function LessonGenerator({ onLessonGenerated, className = "" }: LessonGeneratorProps) {
  const [polishText, setPolishText] = useState("");
  const [generationStage, setGenerationStage] = useState<number>(0);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const stages = [
    { label: "Analizuję tekst...", progress: 20 },
    { label: "Tworzę warianty angielskie...", progress: 40 },
    { label: "Generat dialog kontekstowy...", progress: 60 },
    { label: "Przygotowuję ćwiczenia...", progress: 80 },
    { label: "Zapisuję lekcję...", progress: 100 },
  ];

  const generateLessonMutation = useMutation({
    mutationFn: async (text: string) => {
      // Simulate generation stages for better UX
      for (let i = 0; i < stages.length; i++) {
        setGenerationStage(i);
        await new Promise(resolve => setTimeout(resolve, i === 0 ? 1000 : 2000));
      }
      
      const response = await apiRequest("POST", "/api/lessons/generate", { polishText: text });
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Lekcja wygenerowana!",
        description: "Twoja lekcja została pomyślnie utworzona.",
      });
      
      if (onLessonGenerated) {
        onLessonGenerated(data.lessonId);
      } else {
        setLocation(`/lesson/${data.lessonId}`);
      }
      
      // Reset form
      setPolishText("");
      setGenerationStage(0);
    },
    onError: (error) => {
      toast({
        title: "Błąd generowania",
        description: "Nie udało się wygenerować lekcji. Sprawdź czy klucz API OpenAI jest skonfigurowany.",
        variant: "destructive",
      });
      setGenerationStage(0);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!polishText.trim()) {
      toast({
        title: "Błąd",
        description: "Proszę wprowadzić tekst do nauki.",
        variant: "destructive",
      });
      return;
    }
    
    if (polishText.length < 10) {
      toast({
        title: "Tekst za krótki",
        description: "Proszę wprowadzić dłuższy tekst (min. 10 znaków) dla lepszej lekcji.",
        variant: "destructive",
      });
      return;
    }
    
    generateLessonMutation.mutate(polishText.trim());
  };

  const isGenerating = generateLessonMutation.isPending;
  const currentStage = stages[generationStage] || stages[0];

  return (
    <div className={className}>
      <Card className="shadow-sm">
        <CardContent className="p-6">
          {isGenerating && (
            <div className="mb-6 p-4 bg-primary/5 rounded-lg border border-primary/20">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-2">
                  <Sparkles className="h-5 w-5 text-primary animate-pulse" />
                  <span className="font-medium text-primary">Generuję twoją lekcję</span>
                </div>
                <Badge variant="secondary" className="text-xs">
                  AI w działaniu
                </Badge>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{currentStage.label}</span>
                  <span className="font-medium">{currentStage.progress}%</span>
                </div>
                <Progress value={currentStage.progress} className="h-2" />
              </div>
              
              <div className="mt-3 text-xs text-muted-foreground">
                Proces może potrwać do 60 sekund. Proszę czekać...
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="polish-text" className="block text-sm font-medium text-foreground mb-3">
                Twój tekst po polsku
              </label>
              <Textarea
                id="polish-text"
                value={polishText}
                onChange={(e) => setPolishText(e.target.value)}
                rows={8}
                className="resize-none"
                placeholder="Wprowadź tekst, który chcesz nauczyć się wyrażać po angielsku w różnych kontekstach. Na przykład: 'Chcę wyrazić swoją frustrację dotyczącą opóźnień w projekcie, ale zrobić to w sposób profesjonalny.'"
                maxLength={500}
                disabled={isGenerating}
                data-testid="input-polish-text"
              />
              <div className="mt-2 text-xs text-muted-foreground">
                <span className={polishText.length > 450 ? "text-destructive" : ""} data-testid="text-char-count">
                  {polishText.length}
                </span>/500 znaków
                {polishText.length < 10 && polishText.length > 0 && (
                  <span className="ml-2 text-amber-600">• Minimum 10 znaków dla lepszej lekcji</span>
                )}
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <Button 
                type="submit" 
                disabled={isGenerating || polishText.length < 10}
                className="flex items-center space-x-2"
                data-testid="button-generate-lesson"
              >
                {isGenerating ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Languages className="h-4 w-4" />
                )}
                <span>
                  {isGenerating ? "Generuję..." : "Wygeneruj Lekcję"}
                </span>
              </Button>
              
              <div className="text-xs text-muted-foreground flex items-center">
                <Badge variant="secondary" className="mr-2">
                  <ClipboardList className="h-3 w-3 mr-1" />
                  Info
                </Badge>
                {isGenerating ? "AI tworzy spersonalizowaną lekcję..." : "Generowanie zajmuje około 60 sekund"}
              </div>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Features Preview - only show when not generating */}
      {!isGenerating && (
        <div className="mt-8 grid md:grid-cols-3 gap-4">
          <Card className="p-4 hover:shadow-sm transition-shadow">
            <CardContent className="p-0">
              <div className="text-accent mb-2">
                <Languages className="h-6 w-6" />
              </div>
              <h3 className="font-semibold mb-1">3 Warianty Tłumaczenia</h3>
              <p className="text-sm text-muted-foreground">Otrzymasz różne sposoby wyrażenia tej samej myśli</p>
            </CardContent>
          </Card>
          
          <Card className="p-4 hover:shadow-sm transition-shadow">
            <CardContent className="p-0">
              <div className="text-accent mb-2">
                <MessageSquare className="h-6 w-6" />
              </div>
              <h3 className="font-semibold mb-1">Dialog Kontekstowy</h3>
              <p className="text-sm text-muted-foreground">Zobaczysz różne zwroty w naturalnej rozmowie</p>
            </CardContent>
          </Card>
          
          <Card className="p-4 hover:shadow-sm transition-shadow">
            <CardContent className="p-0">
              <div className="text-accent mb-2">
                <ClipboardList className="h-6 w-6" />
              </div>
              <h3 className="font-semibold mb-1">Interaktywne Ćwiczenia</h3>
              <p className="text-sm text-muted-foreground">4 różne zadania sprawdzane przez AI</p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
