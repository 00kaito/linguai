import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { GraduationCap, Plus, BookOpen, CheckCircle, Clock } from "lucide-react";
import type { Lesson } from "@shared/schema";

export default function Lessons() {
  const [, setLocation] = useLocation();
  
  const { data: lessons, isLoading } = useQuery<Lesson[]>({
    queryKey: ["/api/lessons"],
  });

  const formatDate = (dateInput: string | Date) => {
    const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return "wczoraj";
    if (diffDays === 0) return "dzisiaj";
    return `${diffDays} dni temu`;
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
              <Button variant="ghost" onClick={() => setLocation("/")} data-testid="nav-new-lesson">
                <Plus className="mr-2 h-4 w-4" />
                Nowa Lekcja
              </Button>
              <Button variant="ghost" className="text-primary font-semibold" data-testid="nav-my-lessons">
                <BookOpen className="mr-2 h-4 w-4" />
                Moje Lekcje
              </Button>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-foreground mb-2">Moje Lekcje</h2>
            <p className="text-muted-foreground">Kontynuuj naukę lub rozpocznij nową lekcję</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-sm text-muted-foreground" data-testid="text-completed-count">
              <span className="font-semibold text-primary">
                {lessons?.filter(l => l.isCompleted).length || 0}
              </span> lekcji ukończonych
            </div>
            <Button onClick={() => setLocation("/")} data-testid="button-new-lesson">
              <Plus className="mr-2 h-4 w-4" />
              Nowa Lekcja
            </Button>
          </div>
        </div>

        {/* Lessons Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} className="p-6">
                <CardContent className="p-0">
                  <Skeleton className="h-4 w-3/4 mb-4" />
                  <Skeleton className="h-3 w-full mb-2" />
                  <Skeleton className="h-3 w-2/3 mb-4" />
                  <Skeleton className="h-2 w-full" />
                </CardContent>
              </Card>
            ))
          ) : lessons?.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">Brak lekcji</h3>
              <p className="text-muted-foreground mb-4">Rozpocznij naukę tworząc swoją pierwszą lekcję</p>
              <Button onClick={() => setLocation("/")} data-testid="button-create-first-lesson">
                <Plus className="mr-2 h-4 w-4" />
                Utwórz pierwszą lekcję
              </Button>
            </div>
          ) : (
            lessons?.map((lesson) => (
              <Card 
                key={lesson.id} 
                className="p-6 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => setLocation(`/lesson/${lesson.id}`)}
                data-testid={`card-lesson-${lesson.id}`}
              >
                <CardContent className="p-0">
                  <div className="flex items-start justify-between mb-4">
                    <div className={`p-2 rounded-lg ${lesson.isCompleted ? 'bg-primary/10' : 'bg-accent/10'}`}>
                      <BookOpen className={`${lesson.isCompleted ? 'text-primary' : 'text-accent'} h-4 w-4`} />
                    </div>
                    <Badge variant={lesson.isCompleted ? "default" : "secondary"} data-testid={`status-${lesson.id}`}>
                      {lesson.isCompleted ? (
                        <>
                          <CheckCircle className="mr-1 h-3 w-3" />
                          Ukończona
                        </>
                      ) : (
                        <>
                          <Clock className="mr-1 h-3 w-3" />
                          W trakcie
                        </>
                      )}
                    </Badge>
                  </div>
                  <h3 className="font-semibold mb-2 line-clamp-2" data-testid={`title-${lesson.id}`}>
                    {lesson.title}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-3" data-testid={`text-${lesson.id}`}>
                    {lesson.polishText}
                  </p>
                  
                  {!lesson.isCompleted && (
                    <div className="space-y-2 mb-4">
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">Postęp</span>
                        <span className="text-accent font-medium">
                          {lesson.completedExercises}/{lesson.totalExercises}
                        </span>
                      </div>
                      <div className="w-full bg-secondary rounded-full h-1.5">
                        <div 
                          className="bg-gradient-to-r from-secondary to-primary h-1.5 rounded-full transition-all duration-300"
                          style={{ width: `${(lesson.completedExercises / lesson.totalExercises) * 100}%` }}
                        />
                      </div>
                    </div>
                  )}
                  
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span data-testid={`date-${lesson.id}`}>
                      {formatDate(lesson.createdAt)}
                    </span>
                    <div className="flex items-center space-x-1" data-testid={`progress-${lesson.id}`}>
                      {lesson.isCompleted ? (
                        <>
                          <CheckCircle className="h-3 w-3 text-secondary" />
                          <span>{lesson.totalExercises}/{lesson.totalExercises} ćwiczenia</span>
                        </>
                      ) : (
                        <span>{lesson.completedExercises}/{lesson.totalExercises} ćwiczenia</span>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
