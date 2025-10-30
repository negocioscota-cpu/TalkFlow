import React, { useState, useRef, useEffect } from 'react';
import type { HistoryItem } from '../types';
import { PlayIcon, PauseIcon, DownloadIcon, TrashIcon, ShareIcon } from './Icons';

interface HistoryPanelProps {
  isOpen: boolean;
  onClose: () => void;
  history: HistoryItem[];
  onDelete: (id: string) => void;
}

interface HistoryItemCardProps {
  item: HistoryItem;
  onDelete: (id: string) => void;
}

const HistoryItemCard: React.FC<HistoryItemCardProps> = ({ item, onDelete }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Cleanup audio element on component unmount
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const handlePlayToggle = () => {
    if (!audioRef.current) {
      audioRef.current = new Audio(item.url);
      audioRef.current.onended = () => setIsPlaying(false);
    }

    if (isPlaying) {
      audioRef.current.pause();
      // Don't reset time, allow resume
      setIsPlaying(false);
    } else {
      audioRef.current.play().catch(e => console.error("Error playing audio:", e));
      setIsPlaying(true);
    }
  };

  const handleDownload = () => {
    const a = document.createElement('a');
    a.style.display = 'none';
    a.href = item.url;
    a.download = item.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleShare = async () => {
    const file = new File([item.blob], item.name, { type: item.blob.type });
    
    // Check for Web Share API support for files
    if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title: item.name,
          text: 'Ouça este áudio que criei com o TalkFlow.',
        });
      } catch (error) {
        if ((error as DOMException).name !== 'AbortError') {
          console.error('Erro ao compartilhar:', error);
          // If sharing files is supported but fails for another reason, fallback to download
          alert('Ocorreu um erro ao compartilhar. O download será iniciado para compartilhamento manual.');
          handleDownload();
        }
      }
    } else {
      // If Web Share API is not supported at all, or doesn't support files
      alert('Seu navegador não suporta compartilhamento direto. O arquivo será baixado para que você possa compartilhá-lo manualmente.');
      handleDownload();
    }
  };

  return (
    <div className="bg-gray-700 p-3 rounded-md flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
      <div className="flex-grow min-w-0">
        <p className="font-bold text-brand-secondary truncate" title={item.name}>{item.name}</p>
        <p className="text-sm text-gray-400">
          {item.timestamp.toLocaleString('pt-BR')}
        </p>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <button onClick={handlePlayToggle} className="p-2 rounded-full bg-gray-600 hover:bg-brand-primary transition-colors focus:outline-none focus:ring-2 focus:ring-brand-light" title="Reproduzir/Pausar">
          {isPlaying ? <PauseIcon /> : <PlayIcon />}
        </button>
        <button onClick={handleShare} className="p-2 rounded-full bg-gray-600 hover:bg-green-500 transition-colors focus:outline-none focus:ring-2 focus:ring-green-400" title="Compartilhar Áudio">
          <ShareIcon />
        </button>
        <button onClick={handleDownload} className="p-2 rounded-full bg-gray-600 hover:bg-brand-primary transition-colors focus:outline-none focus:ring-2 focus:ring-brand-light" title="Baixar Áudio">
          <DownloadIcon />
        </button>
        <button onClick={() => onDelete(item.id)} className="p-2 rounded-full bg-gray-600 hover:bg-red-500 transition-colors focus:outline-none focus:ring-2 focus:ring-red-400" title="Excluir Áudio">
          <TrashIcon />
        </button>
      </div>
    </div>
  );
};

export const HistoryPanel: React.FC<HistoryPanelProps> = ({ isOpen, onClose, history, onDelete }) => {
  return (
    <div
      className={`fixed top-0 right-0 h-full bg-gray-800/80 backdrop-blur-sm z-40 transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'} w-full max-w-md border-l border-gray-700 shadow-2xl flex flex-col`}
      aria-hidden={!isOpen}
      role="dialog"
      aria-modal="true"
      aria-labelledby="history-panel-title"
    >
      <div className="flex justify-between items-center p-4 border-b border-gray-700 flex-shrink-0">
        <h2 id="history-panel-title" className="text-xl font-bold text-brand-primary">Histórico de Áudio</h2>
        <button onClick={onClose} aria-label="Fechar painel de histórico" className="text-gray-400 hover:text-white transition-colors text-3xl leading-none">&times;</button>
      </div>

      <div className="flex-grow p-4 overflow-y-auto">
        {history.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-500">
            <p>Nenhum áudio foi gerado ainda.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {[...history].reverse().map(item => (
              <HistoryItemCard key={item.id} item={item} onDelete={onDelete} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};