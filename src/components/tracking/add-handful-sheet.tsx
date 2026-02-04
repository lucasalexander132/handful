import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
} from '@/components/ui/drawer';

interface AddHandfulSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddHandfulSheet({ open, onOpenChange }: AddHandfulSheetProps) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} modal={false}>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Add Handful</DrawerTitle>
          <DrawerDescription>
            Select a handful type
          </DrawerDescription>
        </DrawerHeader>
        <div className="p-4 pb-8">
          <p className="text-center text-muted-foreground">
            Handful type selection will be added in plan 02-04
          </p>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
