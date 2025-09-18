import { useLocation, useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, GraduationCap, Plus, BookOpen, Languages, MessageSquare, RotateCcw } from "lucide-react";
import type { LessonWithExercises } from "@shared/schema";
import ExerciseComponents from "@/components/exercise-components";

export default function LessonDetail() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  
  const { data: lesson, isLoading } = useQuery<LessonWithExercises>({
    queryKey: ["/api/lessons", id],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        {/* Header Skeleton */}
        <header className="bg-card border-b border-border">
          <div className="max-w-6xl mx-auto px-4 py-4">
            <Skeleton className="h-8 w-48" />
          </div>
        </header>
        
        <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
          <Skeleton className="h-32 w-full" />
          <div className="grid lg:grid-cols-2 gap-6">
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="pt-6 text-center">
            <h2 className="text-lg font-semibold mb-2">Lekcja nie znaleziona</h2>
            <p className="text-muted-foreground mb-4">Nie udało się znaleźć żądanej lekcji.</p>
            <Button onClick={() => setLocation("/lessons")} data-testid="button-back-to-lessons">
              Powrót do lekcji
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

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
              <Button variant="ghost" onClick={() => setLocation("/")} data-testid="nav-new-lesson">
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
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Lesson Header */}
        <Card className="p-6 mb-6">
          <CardContent className="p-0">
            <div className="flex items-center justify-between mb-4">
              <Button 
                variant="ghost" 
                onClick={() => setLocation("/lessons")}
                data-testid="button-back-to-lessons"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Powrót do lekcji
              </Button>
              <div className="flex items-center space-x-4">
                <div className="text-sm text-muted-foreground">Postęp:</div>
                <div className="flex items-center space-x-2">
                  <div className="w-24 bg-secondary rounded-full h-2">
                    <div 
                      className="bg-gradient-to-r from-secondary to-primary h-2 rounded-full transition-all duration-300"
                      style={{ width: `${(lesson.completedExercises / lesson.totalExercises) * 100}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium" data-testid="text-lesson-progress">
                    {lesson.completedExercises}/{lesson.totalExercises}
                  </span>
                </div>
              </div>
            </div>
            <h1 className="text-2xl font-bold text-foreground mb-2" data-testid="text-lesson-title">
              {lesson.title}
            </h1>
            <p className="text-muted-foreground">
              <strong>Oryginalny tekst:</strong> {lesson.polishText}
            </p>
          </CardContent>
        </Card>

        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          {/* 3 English Variants */}
          <Card className="p-6">
            <CardContent className="p-0">
              <h2 className="text-xl font-semibold mb-4 flex items-center">
                <Languages className="text-primary mr-3 h-5 w-5" />
                3 Warianty po angielsku
              </h2>
              <div className="space-y-4">
                {lesson.englishVariants.map((variant, index) => {
                  const styles = [
                    { bg: "bg-primary/5", border: "border-primary", text: "text-primary", label: "FORMAL / BIZNESOWY" },
                    { bg: "bg-accent/5", border: "border-accent", text: "text-accent", label: "DIPLOMATYCZNY" },
                    { bg: "bg-secondary", border: "border-muted", text: "text-muted-foreground", label: "BEZPOŚREDNI" },
                  ];
                  const style = styles[index] || styles[2];
                  
                  return (
                    <div key={index} className={`p-4 ${style.bg} rounded-lg border-l-4 ${style.border}`}>
                      <div className={`text-xs ${style.text} font-medium mb-2`}>{style.label}</div>
                      <p className="text-sm" data-testid={`text-variant-${index}`}>{variant}</p>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Dialogue Context */}
          <Card className="p-6">
            <CardContent className="p-0">
              <h2 className="text-xl font-semibold mb-4 flex items-center">
                <MessageSquare className="text-accent mr-3 h-5 w-5" />
                Dialog kontekstowy
              </h2>
              <div className="space-y-4 text-sm">
                {lesson.dialogue.map((message, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className={`w-8 h-8 ${message.speaker === 'JA' ? 'bg-primary/10' : 'bg-muted'} rounded-full flex items-center justify-center flex-shrink-0`}>
                      <span className={`${message.speaker === 'JA' ? 'text-primary' : 'text-muted-foreground'} font-medium text-xs`}>
                        {message.speaker}
                      </span>
                    </div>
                    <p className={`${message.speaker === 'JA' ? 'bg-primary/5' : 'bg-muted/50'} p-3 rounded-lg`} data-testid={`text-dialogue-${index}`}>
                      {message.message}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Synonyms and Expressions */}
        <Card className="p-6 mb-6">
          <CardContent className="p-0">
            <h2 className="text-xl font-semibold mb-4 flex items-center">
              <RotateCcw className="text-secondary mr-3 h-5 w-5" />
              Synonimy i zwroty
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* English Synonyms */}
              <div>
                <h3 className="font-medium mb-2 text-primary" data-testid="text-synonym-category-english">
                  Synonimy słowne
                </h3>
                <div className="space-y-1 text-sm text-muted-foreground">
                  {lesson.synonymSynonyms.map((item, itemIndex) => (
                    <div key={itemIndex} data-testid={`text-synonym-english-${itemIndex}`} className="flex justify-between">
                      <span>• {item.english}</span>
                      <span className="text-xs italic text-muted-foreground/70">→ {item.synonym}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* English-Polish Translations */}
              <div>
                <h3 className="font-medium mb-2 text-primary" data-testid="text-synonym-category-translations">
                  Tłumaczenia
                </h3>
                <div className="space-y-1 text-sm text-muted-foreground">
                  {lesson.synonymTranslations.map((item, itemIndex) => (
                    <div key={itemIndex} data-testid={`text-synonym-translation-${itemIndex}`} className="flex justify-between">
                      <span>• {item.english}</span>
                      <span className="text-xs italic text-muted-foreground/70">({item.polish})</span>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Alternative Expressions */}
              <div>
                <h3 className="font-medium mb-2 text-primary" data-testid="text-synonym-category-expressions">
                  Alternatywne zwroty wyrażeń
                </h3>
                <div className="space-y-1 text-sm text-muted-foreground">
                  {lesson.expressions.map((item, itemIndex) => (
                    <div key={itemIndex} data-testid={`text-synonym-expression-${itemIndex}`} className="flex justify-between">
                      <span>• {item.original}</span>
                      <span className="text-xs italic text-muted-foreground/70">→ {item.alternative}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Interactive Exercises */}
        <ExerciseComponents lesson={lesson} />
      </div>
    </div>
  );
}
