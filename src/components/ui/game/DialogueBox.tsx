import { useStoryStore } from '@/stores/storyStore';

export function DialogueBox() {
  const { currentDialogue, dialogueSpeaker, hideDialogue } = useStoryStore();
  
  if (!currentDialogue) return null;
  
  return (
    <div 
      className="fixed bottom-28 left-1/2 -translate-x-1/2 max-w-lg w-full px-4 pointer-events-auto"
      onClick={() => hideDialogue()}
    >
      <div className="bg-background/80 backdrop-blur-md rounded-xl p-4 animate-fade-in shadow-2xl">
        {dialogueSpeaker && (
          <p className="text-xs text-primary font-semibold mb-1.5 uppercase tracking-wider">
            {dialogueSpeaker}
          </p>
        )}
        <p className="text-foreground/90 text-sm leading-relaxed">
          {currentDialogue}
        </p>
        <p className="text-[10px] text-muted-foreground/40 mt-2 text-right">
          Click to dismiss
        </p>
      </div>
    </div>
  );
}
