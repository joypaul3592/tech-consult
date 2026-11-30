import React from "react";
import { AlertTriangleIcon, TrashIcon } from "@/components/icons/Icons";
import { Button, Modal } from "../admin/ui";

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  isDanger?: boolean;
  isLoading?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  title,
  description,
  confirmText = "Confirm",
  cancelText = "Cancel",
  isDanger = true,
  isLoading = false,
  onConfirm,
  onClose,
}) => (
  <Modal
    open={isOpen}
    onClose={onClose}
    size="sm"
    dismissible={!isLoading}
    title={title}
    footer={
      <>
        <Button
          variant="secondary"
          disabled={isLoading}
          onClick={onClose}
          data-autofocus
        >
          {cancelText}
        </Button>
        <Button
          variant={isDanger ? "danger" : "primary"}
          disabled={isLoading}
          onClick={onConfirm}
        >
          {isDanger && <TrashIcon />}
          {isLoading ? "Working…" : confirmText}
        </Button>
      </>
    }
  >
    <div className="flex items-start gap-4">
      <div
        className={`flex size-10 shrink-0 items-center justify-center rounded-md ${
          isDanger ? "bg-danger/10 text-danger" : "bg-warning/10 text-warning"
        }`}
      >
        <AlertTriangleIcon className="size-5" />
      </div>
      <p className="text-sm leading-relaxed text-foreground/80">
        {description}
      </p>
    </div>
  </Modal>
);
