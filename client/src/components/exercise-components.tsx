import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Clock, Loader2, ClipboardList } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { LessonWithExercises } from "@shared/schema";

interface ExerciseComponentsProps {
  lesson: LessonWithExercises;
}

export default function ExerciseComponents({ lesson }: ExerciseComponentsProps) {
  const [exerciseAnswers, setExerciseAnswers] = useState<Record<string, string>>({});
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
                <Textarea
                  value={exerciseAnswers[exercise.id] || ""}
                  onChange={(e) => handleAnswerChange(exercise.id, e.target.value)}
                  rows={exercise.type === "essay" ? 8 : 4}
                  className="resize-none"
                  placeholder={
                    exercise.type === "essay" 
                      ? "Rozpocznij pisanie swojego wypracowania tutaj..." 
                      : "Wprowadź swoją odpowiedź..."
                  }
                  data-testid={`textarea-exercise-${exercise.id}`}
                />
                
                <div className="flex items-center justify-between">
                  {exercise.type === "essay" && (
                    <div className="text-xs text-muted-foreground" data-testid={`text-word-count-${exercise.id}`}>
                      <span className={countWords(exerciseAnswers[exercise.id] || "") > 200 ? "text-destructive" : ""}>
                        {countWords(exerciseAnswers[exercise.id] || "")}
                      </span>/200 słów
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
