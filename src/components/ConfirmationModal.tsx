// src/components/ConfirmationModal.tsx
import React from 'react';
import Modal from './Modal'; // Importe le composant Modal générique

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void; // Pour annuler / fermer
  onConfirm: () => void; // Pour confirmer l'action
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  isSubmitting?: boolean;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirmer l'action", // Titre par défaut
  message,
  confirmText = "Confirmer", // Texte du bouton de confirmation par défaut
  cancelText = "Annuler", // Texte du bouton d'annulation par défaut
  isSubmitting = false, // État de soumission
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <p className="text-text-base mb-6 text-sm">{message}</p>

      <div className="flex justify-end space-x-3 mt-4">
        <button
          onClick={onClose}
          className="px-4 py-2 rounded-lg bg-card-light text-text-muted hover:bg-gray-700 hover:text-text-highlight transition-colors"
          disabled={isSubmitting} // Désactive le bouton Annuler pendant la soumission
        >
          {cancelText}
        </button>
        <button
          onClick={onConfirm}
          className="px-4 py-2 rounded-lg bg-red-status text-white hover:bg-red-700 transition-colors shadow-md"
          disabled={isSubmitting} // Désactive le bouton Confirmer pendant la soumission
        >
          {isSubmitting ? '...' : confirmText} {/* Afficher "..." pendant la soumission */}
        </button>
      </div>
    </Modal>
  );
};

export default ConfirmationModal;