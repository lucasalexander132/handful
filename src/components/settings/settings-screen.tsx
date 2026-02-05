import { ArrowLeft, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ThemeToggle } from './theme-toggle';
import { BackupRestore } from './backup-restore';
import { NotificationSettings } from './notification-settings';
import { useWeightUnit } from '@/hooks';
import { cn } from '@/lib/utils';

interface SettingsScreenProps {
  onBack: () => void;
  onViewTutorial: () => void;
}

export function SettingsScreen({ onBack, onViewTutorial }: SettingsScreenProps) {
  const { unit, setUnit, isLoaded } = useWeightUnit();

  return (
    <div className="flex-1 flex flex-col min-h-0">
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
      <main className="flex-1 min-h-0 p-4 space-y-4 overflow-y-auto">
        <ThemeToggle />

        {/* Weight unit preference */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Weight Unit</CardTitle>
            <CardDescription>Choose your preferred unit for weight tracking</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoaded && (
              <div className="flex rounded-lg border border-border overflow-hidden">
                <button
                  onClick={() => setUnit('lbs')}
                  className={cn(
                    'flex-1 min-h-[44px] text-sm font-semibold transition-colors',
                    unit === 'lbs'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground'
                  )}
                >
                  lbs
                </button>
                <button
                  onClick={() => setUnit('kg')}
                  className={cn(
                    'flex-1 min-h-[44px] text-sm font-semibold transition-colors',
                    unit === 'kg'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground'
                  )}
                >
                  kg
                </button>
              </div>
            )}
          </CardContent>
        </Card>

        <NotificationSettings />

        <BackupRestore />

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Help</CardTitle>
            <CardDescription>Learn how to use Handful</CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              variant="outline"
              onClick={onViewTutorial}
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
