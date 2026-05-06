import React, { useEffect } from "react";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { ConfirmModal } from "@/components/ui/ConfirmModal";

export interface FormField {
  name: string;
  label: string;
  type?: "text" | "number" | "select";
  placeholder?: string;
  required?: boolean;
  options?: { value: string | number; label: string }[];
}

interface GenericFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  fields: FormField[];
  onSubmit: (data: any) => void;
  isLoading?: boolean;
  confirmTitle?: string;
  confirmMessage?: string;
  submitLabel?: string;
}

export const GenericFormModal: React.FC<GenericFormModalProps> = ({
  isOpen,
  onClose,
  title,
  description,
  fields,
  onSubmit,
  isLoading,
  confirmTitle = "Konfirmasi Data",
  confirmMessage = "Yakin ingin menyimpan data ini?",
  submitLabel = "Simpan",
}) => {
  const [formData, setFormData] = React.useState<Record<string, any>>({});
  const [pendingData, setPendingData] = React.useState<Record<string, any> | null>(null);

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
        setFormData({});
        setPendingData(null);
    }
  }, [isOpen]);

  const handleChange = (name: string, value: any) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPendingData(formData);
  };

  const handleConfirmSubmit = () => {
    if (!pendingData) return;
    onSubmit(pendingData);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} description={description}>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          {fields.map((field) => (
            <div key={field.name} className="space-y-1.5">
              <label className="text-sm font-semibold text-foreground tracking-tight">
                {field.label}
              </label>
              {field.type === "select" ? (
                <div className="relative">
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 appearance-none transition-colors hover:bg-muted/50"
                    required={field.required}
                    value={formData[field.name] || ""}
                    onChange={(e) => handleChange(field.name, e.target.value)}
                  >
                    <option value="" disabled className="text-muted-foreground">Select an option...</option>
                    {field.options?.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-muted-foreground">
                    <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20">
                      <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                    </svg>
                  </div>
                </div>
              ) : (
                <Input
                  type={field.type || "text"}
                  placeholder={field.placeholder}
                  required={field.required}
                  value={formData[field.name] || ""}
                  onChange={(e) => handleChange(field.name, e.target.value)}
                  className="bg-background"
                />
              )}
            </div>
          ))}
        </div>
        <div className="flex justify-end gap-3 pt-4 border-t border-border/50">
          <Button variant="ghost" type="button" onClick={onClose} className="h-9 px-4 text-xs font-bold">
            Cancel
          </Button>
          <Button variant="default" type="submit" loading={isLoading} className="h-9 px-4 text-xs font-bold">
            {submitLabel}
          </Button>
        </div>
      </form>
      <ConfirmModal
        isOpen={!!pendingData}
        onClose={() => setPendingData(null)}
        onConfirm={handleConfirmSubmit}
        title={confirmTitle}
        message={confirmMessage}
        isLoading={isLoading}
        variant="default"
      />
    </Modal>
  );
};
