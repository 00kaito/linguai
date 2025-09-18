import { useState, useEffect, useMemo } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Clock, Loader2, ClipboardList, GripVertical, X } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { LessonWithExercises } from "@shared/schema";

interface ExerciseComponentsProps {
  lesson: LessonWithExercises;
}

export default function ExerciseComponents({ lesson }: ExerciseComponentsProps) {
  const [exerciseAnswers, setExerciseAnswers] = useState<Record<string, string>>({});
  const [synonymMatches, setSynonymMatches] = useState<Record<string, Record<string, string>>>({});
  const [draggedItem, setDraggedItem] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const submitExerciseMutation = useMutation({
    mutationFn: async ({ exerciseId, userAnswer }: { exerciseId: string; userAnswer: string }) => {
      const response = await apiRequest("POST", `/api/exercises/${exerciseId}/submit`, { userAnswer });
      return response.json();
    },
    onSuccess: (data, variables) => {
      toast({
        title: "Ćwiczenie ocenione!",
        description: `Twoja ocena: ${data.score}/100`,
      });
      // Refetch lesson data to update progress
      queryClient.invalidateQueries({ queryKey: ["/api/lessons", lesson.id] });
    },
    onError: () => {
      toast({
        title: "Błąd",
        description: "Nie udało się ocenić ćwiczenia. Spróbuj ponownie.",
        variant: "destructive",
      });
    },
  });

  const handleAnswerChange = (exerciseId: string, answer: string) => {
    setExerciseAnswers(prev => ({
      ...prev,
      [exerciseId]: answer
    }));
  };

  const handleSubmitExercise = (exerciseId: string) => {
    const exercise = lesson.exercises.find(ex => ex.id === exerciseId);
    
    if (["english_synonym_matching", "english_polish_matching"].includes(exercise?.type)) {
      const synonymAnswer = formatSynonymAnswers(exerciseId);
      if (!synonymAnswer) {
        toast({
          title: "Błąd",
          description: "Proszę połączyć przynajmniej jedną parę przed wysłaniem.",
          variant: "destructive",
        });
        return;
      }
      submitExerciseMutation.mutate({ exerciseId, userAnswer: synonymAnswer });
    } else {
      const userAnswer = exerciseAnswers[exerciseId];
      if (!userAnswer?.trim()) {
        toast({
          title: "Błąd",
          description: "Proszę wprowadzić odpowiedź przed wysłaniem.",
          variant: "destructive",
        });
        return;
      }
      submitExerciseMutation.mutate({ exerciseId, userAnswer: userAnswer.trim() });
    }
  };

  const getExerciseIcon = (index: number) => {
    return index + 1;
  };

  const getExerciseTitle = (type: string) => {
    switch (type) {
      case "translation":
        return "Tłumaczenie zwrotów";
      case "professional_writing":
        return "Profesjonalny tekst";
      case "synonym_matching":
        return "Łączenie synonimów";
      case "essay":
        return "Wypracowanie";
      default:
        return "Ćwiczenie";
    }
  };

  const countWords = (text: string): number => {
    return text.trim().split(/\s+/).filter(word => word.length > 0).length;
  };

  // Initialize synonym matches for each exercise
  useEffect(() => {
    const synonymExercises = lesson.exercises.filter(ex => ["english_synonym_matching", "english_polish_matching"].includes(ex.type));
    synonymExercises.forEach(exercise => {
      if (!synonymMatches[exercise.id]) {
        setSynonymMatches(prev => ({
          ...prev,
          [exercise.id]: {}
        }));
      }
    });
  }, [lesson.exercises]);

  const handleSynonymMatch = (exerciseId: string, english: string, polish: string) => {
    setSynonymMatches(prev => ({
      ...prev,
      [exerciseId]: {
        ...prev[exerciseId],
        [english]: polish
      }
    }));
  };

  const handleRemoveMatch = (exerciseId: string, english: string) => {
    setSynonymMatches(prev => {
      const next = {...prev};
      const pairs = {...(next[exerciseId] || {})};
      delete pairs[english];
      next[exerciseId] = pairs;
      return next;
    });
  };

  const formatSynonymAnswers = (exerciseId: string): string => {
    const matches = synonymMatches[exerciseId] || {};
    return Object.entries(matches).map(([english, polish]) => `${english}->${polish}`).join(", ");
  };

  const handleDragStart = (e: React.DragEvent, english: string) => {
    setDraggedItem(english);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", english);
  };

  const handleDragEnd = () => {
    setDraggedItem(null);
  };

  const handleDrop = (e: React.DragEvent, exerciseId: string, polish: string) => {
    e.preventDefault();
    const english = e.dataTransfer.getData("text/plain");
    if (!english || english !== draggedItem) return;
    
    if (draggedItem) {
      handleSynonymMatch(exerciseId, draggedItem, polish);
    }
    setDraggedItem(null);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const shuffleArray = <T,>(array: T[]): T[] => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  // Memoize shuffled arrays to prevent re-shuffling on every render
  const shuffledEnglishSynonyms = useMemo(() => {
    return shuffleArray(lesson.synonymSynonyms.map(item => item.english));
  }, [lesson.synonymSynonyms]);

  const shuffledSynonymTargets = useMemo(() => {
    return shuffleArray(lesson.synonymSynonyms.map(item => item.synonym));
  }, [lesson.synonymSynonyms]);

  const shuffledEnglishTranslations = useMemo(() => {
    return shuffleArray(lesson.synonymTranslations.map(item => item.english));
  }, [lesson.synonymTranslations]);

  const shuffledPolishTranslations = useMemo(() => {
    return shuffleArray(lesson.synonymTranslations.map(item => item.polish));
  }, [lesson.synonymTranslations]);

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold flex items-center">
        <ClipboardList className="text-accent mr-3 h-5 w-5" />
        Interaktywne ćwiczenia
      </h2>

      {lesson.exercises.map((exercise, index) => (
        <Card key={exercise.id} className="p-6">
          <CardContent className="p-0">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold flex items-center">
                <span className={`w-6 h-6 ${exercise.isCompleted ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'} rounded-full text-xs flex items-center justify-center mr-3`}>
                  {getExerciseIcon(index)}
                </span>
                {getExerciseTitle(exercise.type)}
              </h3>
              <Badge variant={exercise.isCompleted ? "default" : "secondary"} data-testid={`status-exercise-${exercise.id}`}>
                {exercise.isCompleted ? (
                  <>
                    <CheckCircle className="mr-1 h-3 w-3" />
                    Ukończone
                  </>
                ) : (
                  <>
                    <Clock className="mr-1 h-3 w-3" />
                    {submitExerciseMutation.isPending ? "Sprawdzam..." : "Nie rozpoczęte"}
                  </>
                )}
              </Badge>
            </div>
            
            <p className="text-sm text-muted-foreground mb-4" data-testid={`text-question-${exercise.id}`}>
              {exercise.question}
            </p>

            {exercise.isCompleted ? (
              <div className="bg-secondary/30 p-4 rounded-lg">
                <div className="text-xs text-muted-foreground mb-2">Twoja odpowiedź:</div>
                <p className="text-sm italic mb-3" data-testid={`text-user-answer-${exercise.id}`}>
                  {exercise.userAnswer}
                </p>
                <div className="p-2 bg-secondary rounded text-xs text-secondary-foreground" data-testid={`text-ai-feedback-${exercise.id}`}>
                  <CheckCircle className="inline mr-1 h-3 w-3" />
                  AI Feedback: {exercise.aiFeedback} Ocena: {exercise.aiScore}/100
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {["english_synonym_matching", "english_polish_matching"].includes(exercise.type) ? (
                  // Drag and Drop Component for Synonym Matching
                  <div className="space-y-4">
                    <div className="text-sm text-muted-foreground mb-4">
                      Przeciągnij angielskie zwroty do odpowiadających im polskich tłumaczeń:
                    </div>
                    
                    <div className="grid md:grid-cols-2 gap-6">
                      {/* English Phrases - Draggable Items */}
                      <div className="space-y-3">
                        <h4 className="font-medium text-sm text-primary">Angielskie zwroty</h4>
                        <div className="space-y-2">
                          {(exercise.type === "english_synonym_matching" ? shuffledEnglishSynonyms : shuffledEnglishTranslations).map((english, idx) => {
                            const isMatched = synonymMatches[exercise.id]?.[english];
                            const isDragging = draggedItem === english;

                            return (
                              <div
                                key={`${english}-${idx}`}
                                draggable={!isMatched}
                                onDragStart={(e) => handleDragStart(e, english)}
                                onDragEnd={handleDragEnd}
                                className={`
                                  p-3 border rounded-lg cursor-move transition-all duration-200
                                  ${isMatched 
                                    ? 'bg-green-50 border-green-300 text-green-800 cursor-default opacity-50' 
                                    : 'bg-card border-border hover:bg-accent hover:border-accent-foreground'
                                  }
                                  ${isDragging ? 'opacity-50 scale-95' : ''}
                                  ${!isMatched ? 'hover:shadow-md' : ''}
                                `}
                                data-testid={`draggable-english-${exercise.id}-${idx}`}
                              >
                                <div className="flex items-center justify-between">
                                  <span className="text-sm">{english}</span>
                                  {!isMatched && (
                                    <GripVertical className="h-4 w-4 text-muted-foreground" />
                                  )}
                                  {isMatched && (
                                    <div className="flex items-center space-x-2">
                                      <CheckCircle className="h-4 w-4 text-green-600" />
                                      <button
                                        onClick={() => handleRemoveMatch(exercise.id, english)}
                                        className="text-red-500 hover:text-red-700 p-1"
                                        data-testid={`button-remove-match-${exercise.id}-${idx}`}
                                      >
                                        <X className="h-3 w-3" />
                                      </button>
                                    </div>
                                  )}
                                </div>
                                {isMatched && (
                                  <div className="text-xs text-green-600 mt-1">
                                    → {synonymMatches[exercise.id][english]}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Targets - Drop Zones */}
                      <div className="space-y-3">
                        <h4 className="font-medium text-sm text-accent">{exercise.type === 'english_synonym_matching' ? 'Synonimy (EN)' : 'Polskie tłumaczenia'}</h4>
                        <div className="space-y-2">
                          {(exercise.type === "english_synonym_matching" ? shuffledSynonymTargets : shuffledPolishTranslations).map((target, idx) => {
                            const isTargeted = Object.values(synonymMatches[exercise.id] || {}).includes(target);

                            return (
                              <div
                                key={`${target}-${idx}`}
                                onDrop={(e) => handleDrop(e, exercise.id, target)}
                                onDragOver={handleDragOver}
                                className={`
                                  p-3 border-2 border-dashed rounded-lg min-h-[48px] flex items-center transition-all duration-200
                                  ${isTargeted 
                                    ? 'bg-green-50 border-green-300 text-green-800' 
                                    : 'bg-accent/5 border-accent/30 hover:bg-accent/10 hover:border-accent/50'
                                  }
                                  ${draggedItem ? 'border-primary/50 bg-primary/5' : ''}
                                `}
                                data-testid={`dropzone-target-${exercise.id}-${idx}`}
                              >
                                <span className="text-sm">{target}</span>
                                {isTargeted && (
                                  <CheckCircle className="ml-auto h-4 w-4 text-green-600" />
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Progress Indicator */}
                    <div className="text-sm text-muted-foreground text-center">
                      Dopasowano: {Object.keys(synonymMatches[exercise.id] || {}).length} / {exercise.type === 'english_synonym_matching' ? lesson.synonymSynonyms.length : lesson.synonymTranslations.length}
                    </div>
                  </div>
                ) : (
                  // Regular Textarea for other exercise types
                  <Textarea
                    value={exerciseAnswers[exercise.id] || ""}
                    onChange={(e) => handleAnswerChange(exercise.id, e.target.value)}
                    rows={exercise.type === "essay" ? 8 : 4}
                    maxLength={exercise.type === "essay" ? 2000 : undefined}
                    className="resize-none"
                    placeholder={
                      exercise.type === "essay" 
                        ? "Rozpocznij pisanie swojego wypracowania tutaj..." 
                        : "Wprowadź swoją odpowiedź..."
                    }
                    data-testid={`textarea-exercise-${exercise.id}`}
                  />
                )}
                
                <div className="flex items-center justify-between">
                  {exercise.type === "essay" && (
                    <div className="text-xs text-muted-foreground" data-testid={`text-word-count-${exercise.id}`}>
                      <span className={(exerciseAnswers[exercise.id] || "").length > 2000 ? "text-destructive" : ""}>
                        {(exerciseAnswers[exercise.id] || "").length}
                      </span>/2000 znaków
                    </div>
                  )}
                  
                  <Button
                    onClick={() => handleSubmitExercise(exercise.id)}
                    disabled={submitExerciseMutation.isPending}
                    className="ml-auto"
                    data-testid={`button-submit-exercise-${exercise.id}`}
                  >
                    {submitExerciseMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Sprawdzam...
                      </>
                    ) : (
                      "Sprawdź AI"
                    )}
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
