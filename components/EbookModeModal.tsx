
import React, { useState } from 'react';
import { EbookIcon, LoadingSpinner } from './Icons';

interface EbookModeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (prompt: string) => Promise<void>;
}

export const EbookModeModal: React.FC<EbookModeModalProps> = ({ isOpen, onClose, onSubmit }) => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  if (!isOpen) {
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isGenerating) return;
    setIsGenerating(true);
    try {
      await onSubmit(prompt);
      setPrompt('');
    } catch (error) {
      console.error("Submission failed", error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-gray-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
    >
      <div
        className="bg-gray-800 rounded-lg p-6 md:p-8 w-full max-w-2xl shadow-2xl border border-gray-700 flex flex-col gap-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-brand-primary flex items-center gap-3">
            <EbookIcon />
            Modo E-book
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors text-3xl leading-none">&times;</button>
        </div>
        <p className="text-gray-400">
            Descreva o tema do seu e-book. A IA irá gerar 5 capítulos, cada um com aproximadamente 4700-4999 caracteres, e preencherá as 5 primeiras faixas.
        </p>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ex: A história da exploração espacial, desde os pioneiros até as missões modernas a Marte."
            className="w-full h-32 p-3 bg-gray-900 border border-gray-600 rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-brand-primary transition-colors"
            required
            disabled={isGenerating}
          />
          <button
            type="submit"
            disabled={!prompt.trim() || isGenerating}
            className="w-full sm:w-auto flex items-center self-end justify-center gap-2 px-6 py-3 font-semibold text-white bg-purple-600 rounded-lg shadow-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:ring-offset-2 focus:ring-offset-gray-800 transition-all disabled:bg-gray-600 disabled:cursor-not-allowed"
          >
            {isGenerating ? <LoadingSpinner /> : <EbookIcon />}
            {isGenerating ? 'Gerando E-book...' : 'Gerar E-book'}
          </button>
        </form>
      </div>
    </div>
  );
};
