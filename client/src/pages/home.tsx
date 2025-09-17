import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, GraduationCap, Plus, BookOpen, Languages, MessageSquare, ClipboardList } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const [polishText, setPolishText] = useState("");
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const generateLessonMutation = useMutation({
    mutationFn: async (text: string) => {
      const response = await apiRequest("POST", "/api/lessons/generate", { polishText: text });
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Lekcja wygenerowana!",
        description: "Twoja lekcja została pomyślnie utworzona.",
      });
      setLocation(`/lesson/${data.lessonId}`);
    },
    onError: () => {
      toast({
        title: "Błąd",
        description: "Nie udało się wygenerować lekcji. Spróbuj ponownie.",
        variant: "destructive",
      });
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
    generateLessonMutation.mutate(polishText.trim());
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <GraduationCap className="text-primary-foreground text-lg h-5 w-5" />
              </div>
              <h1 className="text-xl font-semibold text-foreground">AI English Learning</h1>
            </div>
            <nav className="flex space-x-4">
              <Button variant="ghost" className="text-primary font-semibold" data-testid="nav-new-lesson">
                <Plus className="mr-2 h-4 w-4" />
                Nowa Lekcja
              </Button>
              <Button variant="ghost" onClick={() => setLocation("/lessons")} data-testid="nav-my-lessons">
                <BookOpen className="mr-2 h-4 w-4" />
                Moje Lekcje
              </Button>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-foreground mb-3">Rozpocznij naukę angielskiego</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Wpisz tekst po polsku, a AI stworzy dla Ciebie spersonalizowaną lekcję z różnymi kontekstami i ćwiczeniami.
          </p>
        </div>

        <Card className="shadow-sm">
          <CardContent className="p-6">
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
                  data-testid="input-polish-text"
                />
                <div className="mt-2 text-xs text-muted-foreground">
                  <span className={polishText.length > 450 ? "text-destructive" : ""} data-testid="text-char-count">
                    {polishText.length}
                  </span>/500 znaków
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <Button 
                  type="submit" 
                  disabled={generateLessonMutation.isPending}
                  className="flex items-center space-x-2"
                  data-testid="button-generate-lesson"
                >
                  {generateLessonMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Languages className="h-4 w-4" />
                  )}
                  <span>
                    {generateLessonMutation.isPending ? "Generuję..." : "Wygeneruj Lekcję"}
                  </span>
                </Button>
                <div className="text-xs text-muted-foreground flex items-center">
                  <Badge variant="secondary" className="mr-2">
                    <ClipboardList className="h-3 w-3 mr-1" />
                    Info
                  </Badge>
                  Generowanie lekcji zajmuje około 30 sekund
                </div>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Features */}
        <div className="mt-8 grid md:grid-cols-3 gap-4">
          <Card className="p-4">
            <CardContent className="p-0">
              <div className="text-accent mb-2">
                <Languages className="h-6 w-6" />
              </div>
              <h3 className="font-semibold mb-1">3 Warianty Tłumaczenia</h3>
              <p className="text-sm text-muted-foreground">Otrzymasz różne sposoby wyrażenia tej samej myśli</p>
            </CardContent>
          </Card>
          <Card className="p-4">
            <CardContent className="p-0">
              <div className="text-accent mb-2">
                <MessageSquare className="h-6 w-6" />
              </div>
              <h3 className="font-semibold mb-1">Dialog Kontekstowy</h3>
              <p className="text-sm text-muted-foreground">Zobaczysz różne zwroty w naturalnej rozmowie</p>
            </CardContent>
          </Card>
          <Card className="p-4">
            <CardContent className="p-0">
              <div className="text-accent mb-2">
                <ClipboardList className="h-6 w-6" />
              </div>
              <h3 className="font-semibold mb-1">Interaktywne Ćwiczenia</h3>
              <p className="text-sm text-muted-foreground">4 różne zadania sprawdzane przez AI</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
