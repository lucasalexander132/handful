import { ArrowLeft, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ThemeToggle } from './theme-toggle';
import { BackupRestore } from './backup-restore';
import { useOnboardingComplete } from '@/hooks';

interface SettingsScreenProps {
  onBack: () => void;
}

export function SettingsScreen({ onBack }: SettingsScreenProps) {
  const { resetOnboarding } = useOnboardingComplete();

  const handleViewTutorial = async () => {
    await resetOnboarding();
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Header */}
      <header className="flex items-center gap-3 p-4 border-b border-border">
        <Button
          variant="ghost"
          size="icon"
          onClick={onBack}
          className="touch-target"
        >
          <ArrowLeft className="h-5 w-5" />
          <span className="sr-only">Back</span>
        </Button>
        <h1 className="text-xl font-bold">Settings</h1>
      </header>

      {/* Settings content */}
      <main className="flex-1 p-4 space-y-4 overflow-auto">
        <ThemeToggle />

        <BackupRestore />

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Help</CardTitle>
            <CardDescription>Learn how to use Handful</CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              variant="outline"
              onClick={handleViewTutorial}
              className="w-full"
            >
              <BookOpen className="h-4 w-4 mr-2" />
              View Tutorial
            </Button>
          </CardContent>
        </Card>

        {/* App info */}
        <div className="text-center text-sm text-muted-foreground pt-4">
          <p>Handful v0.1.0</p>
          <p className="mt-1">Your data is stored locally on this device.</p>
        </div>
      </main>
    </div>
  );
}
