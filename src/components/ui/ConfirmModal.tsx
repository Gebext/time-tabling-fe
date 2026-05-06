import React from "react";
import { Modal } from "./Modal";
import { Button } from "./Button";
import { AlertTriangle } from "lucide-react";

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  isLoading?: boolean;
  variant?: "destructive" | "default";
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  isLoading,
  variant = "destructive",
}) => {
  return (
    <Modal 
        isOpen={isOpen} 
        onClose={onClose} 
        title={title}
        className="max-w-md"
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-start gap-4">
           <div className={`mt-1 h-10 w-10 shrink-0 rounded-full flex items-center justify-center ${variant === 'destructive' ? 'bg-destructive/10 text-destructive' : 'bg-primary/10 text-primary'}`}>
                <AlertTriangle size={20} />
           </div>
           <div className="space-y-1.5">
             <p className="text-sm text-muted-foreground leading-relaxed">
                {message}
             </p>
           </div>
        </div>

        <div className="flex justify-end gap-3 pt-6 border-t">
          <Button variant="ghost" onClick={onClose} disabled={isLoading} className="text-xs font-bold">
            Cancel
          </Button>
          <Button
            variant={variant === 'destructive' ? 'destructive' : 'default'}
            onClick={onConfirm}
            loading={isLoading}
            className="text-xs font-bold"
          >
            {variant === 'destructive' ? 'Confirm Delete' : 'Confirm Action'}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
