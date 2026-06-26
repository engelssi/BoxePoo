import React, { useState, useEffect } from 'react';
import BoxingRing from './components/BoxingRing';
import { MatchState, FighterStats, OpponentState, JVMLog } from './types/game';
import { javaSourceFiles } from './data/javaSource';
import { Download, Play, Trophy, Users, Check } from 'lucide-react';

export default function App() {
  const [matchState, setMatchState] = useState<MatchState>('MENU');
  
  // Realtime logging trace remains silently in state without rendering on screen
  const [logs, setLogs] = useState<JVMLog[]>([]);
  const [downloadDropdownOpen, setDownloadDropdownOpen] = useState(false);
  const [downloadSuccessFile, setDownloadSuccessFile] = useState<string | null>(null);

  const [playerStats, setPlayerStats] = useState<FighterStats>({
    nome: 'Jogador',
    vida: 100,
    maxVida: 100,
    stamina: 100,
    maxStamina: 100,
    bloqueando: false,
    esquiva: 'NONE',
    luvasDano: 1.0,
    score: 0,
  });

  const [opponent, setOpponent] = useState<OpponentState>({
    nome: 'Kleber Bambam',
    vida: 90,
    maxVida: 90,
    bloqueando: false,
    guardUp: false,
    actionState: 'IDLE',
    punchType: null,
    targetPunchProgress: 0,
    xOffset: 0,
    dodgeCooldown: 0,
    aiTimer: 0,
    difficultyMultiplier: 0.9,
  });

  const [selectedOpponentType, setSelectedOpponentType] = useState<'BAMBAM' | 'POPO' | 'TYSON'>('BAMBAM');

  // Push new tracking log helper
  const handleAddLog = (type: JVMLog['type'], message: string, javaCode: string) => {
    const timestamp = new Date().toLocaleTimeString('pt-BR', { hour12: false });
    const newLog: JVMLog = {
      id: Math.random().toString(36).substring(2, 9),
      timestamp,
      type,
      message,
      javaCode,
    };
    setLogs(prev => [newLog, ...prev.slice(0, 49)]); // keep last 50 logs of POO
  };

  // Helper function to trigger client-side file downloads of Java classes for work submission
  const downloadJavaFile = (filename: string, code: string) => {
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setDownloadSuccessFile(filename);
    setTimeout(() => setDownloadSuccessFile(null), 2500);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans flex flex-col selection:bg-amber-500/30 selection:text-amber-200">
      
      {/* Sleek, minimalist game Header */}
      <header className="border-b border-zinc-900 bg-zinc-950/80 backdrop-blur-md sticky top-0 z-50 px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse"></span>
            <h1 className="text-sm font-display font-bold text-zinc-100 uppercase tracking-wider">
              Boxing Showdown <span className="text-amber-500">POO</span>
            </h1>
          </div>

          <div className="flex items-center gap-2">
            {/* Simple Dropdown for student to download their Java project sources secretly */}
            <div className="relative">
              <button
                onClick={() => setDownloadDropdownOpen(!downloadDropdownOpen)}
                className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white font-mono text-[11px] transition-all cursor-pointer"
                id="secret-download-btn"
              >
                <Download className="w-3.5 h-3.5 text-zinc-400" />
                <span>Download Fontes .java</span>
              </button>

              {downloadDropdownOpen && (
                <div className="absolute right-0 mt-2 w-60 bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl z-50 p-2 flex flex-col gap-1">
                  <span className="text-[10px] font-mono text-zinc-500 font-bold px-2.5 py-1 block border-b border-zinc-850">
                    Arquivos para o trabalho de POO:
                  </span>
                  
                  {javaSourceFiles.map((file) => (
                    <button
                      key={file.filename}
                      onClick={() => {
                        downloadJavaFile(file.filename, file.code);
                        setDownloadDropdownOpen(false);
                      }}
                      className="text-left px-2.5 py-1.5 hover:bg-zinc-800 text-zinc-350 hover:text-white rounded-md text-xs font-mono flex justify-between items-center transition-all cursor-pointer"
                      id={`secret-file-download-${file.filename.replace(/\./g, '-')}`}
                    >
                      <span className="truncate">{file.filename}</span>
                      {downloadSuccessFile === file.filename ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400 font-bold" />
                      ) : (
                        <Download className="w-3 h-3 text-zinc-600" />
                      )}
                    </button>
                  ))}
                  <div className="p-1 px-2.5 text-[9px] text-zinc-500 font-mono italic leading-normal border-t border-zinc-850 mt-1">
                    Essas classes contêm os requisitos (Interface, Classe Abstrata, Sobrecargas, Sobreposições, Arrays e Composição).
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Gameplay Screen centered */}
      <main className="flex-grow max-w-4xl w-full mx-auto p-4 sm:p-6 flex flex-col justify-center">
        
        <div className="flex flex-col gap-2">
          {/* Main Visual interactive Boxer stage */}
          <div className="flex flex-col">
            <BoxingRing
              matchState={matchState}
              setMatchState={setMatchState}
              playerStats={playerStats}
              setPlayerStats={setPlayerStats}
              opponent={opponent}
              setOpponent={setOpponent}
              onAddLog={handleAddLog}
              selectedOpponentType={selectedOpponentType}
              setSelectedOpponentType={setSelectedOpponentType}
            />
          </div>
          
          {/* Tiny subtle keyboard hint bar */}
          <div className="flex items-center justify-between text-[11px] text-zinc-400 font-mono px-3 py-1.5 bg-zinc-900/10 border border-zinc-900/35 rounded-lg mt-1">
            <span className="flex items-center gap-1">
              <span className="font-bold text-amber-500">Mecânicas Rápidas:</span>
              <span>[J/K/L] Socos</span>
              <span className="text-zinc-600">|</span>
              <span>[A/D] Esquivas</span>
              <span className="text-zinc-600">|</span>
              <span>[S] Bloqueio</span>
            </span>
            <span className="text-zinc-500 text-[10px]">
              Evasivas certas garantem Contra-Golpes!
            </span>
          </div>
        </div>

      </main>

      {/* Standard simple credits footer */}
      <footer className="border-t border-zinc-900 bg-zinc-950 py-4 px-4 text-center text-[11px] text-zinc-600 font-mono">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>Duelo de Boxe — 100% Funcional</span>
          <span>Classes Java prontas para entrega via menu no topo</span>
        </div>
      </footer>
    </div>
  );
}
