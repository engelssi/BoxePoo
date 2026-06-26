import React, { useState, useEffect } from 'react';
import { javaSourceFiles, JavaFile } from '../data/javaSource';
import { JVMLog } from '../types/game';
import { Bot, Code2, ClipboardCheck, Copy, Terminal, CheckCircle2, ChevronRight, Award, CornerDownRight, RefreshCw, FileCode } from 'lucide-react';

interface JavaPresentationPanelProps {
  logs: JVMLog[];
  onClearLogs: () => void;
  activeConceptFilter: string | null;
  onFilterConcept: (concept: string | null) => void;
}

export default function JavaPresentationPanel({
  logs,
  onClearLogs,
  activeConceptFilter,
  onFilterConcept,
}: JavaPresentationPanelProps) {
  const [selectedFileIdx, setSelectedFileIdx] = useState(0);
  const [copied, setCopied] = useState<string | null>(null);

  const selectedFile = javaSourceFiles[selectedFileIdx];

  const handleCopy = (code: string, filename: string) => {
    navigator.clipboard.writeText(code);
    setCopied(filename);
    setTimeout(() => setCopied(null), 2500);
  };

  // POO list with details
  const pooRequirements = [
    { name: 'Encapsulamento', pts: '2.0', desc: 'Atributos private com Getters e Setters de limite em Personagem e Luvas.', key: 'ENCAPSULATION' },
    { name: 'Construtores', pts: '2.0', desc: 'Múltiplos construtores com sobrecarga em Personagem, Luvas e PlayerBoxer.', key: 'CONSTRUCTOR' },
    { name: 'Interface', pts: '2.0', desc: 'Interface Fighter definindo assinaturas padronizadas e contrato de métodos.', key: 'INTERFACE' },
    { name: 'Classe Abstrata', pts: '2.0', desc: 'Personagem como classe moldura que implementa Fighter e unifica herança.', key: 'INFO' },
    { name: 'Sobrecarga', pts: '1.0', desc: 'Definição de punch(target) e punch(target, PunchType) em PlayerBoxer.', key: 'OVERLOAD' },
    { name: 'Sobreposição', pts: '1.0', desc: 'Overriding de takeDamage() polimórfico em PlayerBoxer e CpuBoxer.', key: 'OVERWRITE' },
    { name: 'Funcionando', pts: '1.0', desc: 'Algoritmo pronto e testado em ambiente de terminal via Main.java.', key: 'INFO' },
    { name: 'Composição / Agregação', pts: '0.5', desc: 'Classe Boxer possui (Tem-Uma) Luvas como propriedade estruturada.', key: 'COMPOSITION' },
    { name: 'Array de Status', pts: '0.5', desc: 'Array primitivo em Partida.java arquivando pontuação final dos rounds.', key: 'ARRAY' },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="painel-poo-secao">
      {/* OOP Grade Requirements Checklist Card */}
      <div className="lg:col-span-4 flex flex-col gap-6">
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex flex-col h-full" id="requisitos-poo-card">
          <div className="flex items-center gap-2 mb-4">
            <Award className="w-5 h-5 text-amber-500" />
            <h2 className="text-lg font-display font-medium text-zinc-100">Avaliação POO / Notas</h2>
          </div>
          <p className="text-xs text-zinc-400 mb-4 font-sans leading-relaxed">
            Clique em qualquer critério para buscar onde ele está implementado ou use o painel lateral de arquivos:
          </p>

          <div className="flex flex-col gap-2 overflow-y-auto max-h-[360px] pr-1 scrollbar-thin">
            {pooRequirements.map((req) => {
              const worksAsFilter = req.key !== 'INFO';
              const isFiltered = activeConceptFilter === req.key;
              return (
                <button
                  key={req.name}
                  onClick={() => worksAsFilter && onFilterConcept(isFiltered ? null : req.key)}
                  className={`text-left p-2.5 rounded-lg border transition-all text-xs flex flex-col gap-1 ${
                    isFiltered
                      ? 'bg-amber-950/45 border-amber-600/60 text-zinc-100'
                      : worksAsFilter
                      ? 'bg-zinc-950/60 hover:bg-zinc-800/50 border-zinc-900 text-zinc-300'
                      : 'bg-zinc-950/20 border-zinc-900/60 text-zinc-400 opacity-80 cursor-default'
                  }`}
                  id={`req-btn-${req.name.toLowerCase().replace(/\s/g, '-')}`}
                >
                  <div className="flex justify-between items-center w-full">
                    <span className="font-medium font-sans flex items-center gap-1.5">
                      <CheckCircle2 className={`w-3.5 h-3.5 ${isFiltered ? 'text-amber-500' : 'text-emerald-500'}`} />
                      {req.name}
                    </span>
                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                      isFiltered ? 'bg-amber-900 text-amber-200' : 'bg-emerald-950 text-emerald-300'
                    }`}>
                      +{req.pts} pts
                    </span>
                  </div>
                  <p className="text-[11px] leading-relaxed opacity-90 pl-5">{req.desc}</p>
                </button>
              );
            })}
          </div>

          <div className="mt-auto pt-4 border-t border-zinc-800 flex items-center justify-between text-xs font-mono text-zinc-400">
            <span>Pontuação Total:</span>
            <span className="text-emerald-400 font-bold bg-emerald-950 px-2 py-0.5 rounded border border-emerald-900/40">11.0 / 10.0</span>
          </div>
        </div>
      </div>

      {/* Java Code File Viewer Card */}
      <div className="lg:col-span-8 flex flex-col gap-6">
        <div className="bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden flex flex-col h-full" id="visualizador-codigo-card">
          {/* File Selection Bar */}
          <div className="bg-zinc-900 border-b border-zinc-800 px-4 py-2 flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between w-full overflow-x-auto">
            <div className="flex gap-1.5 overflow-x-auto py-1 scrollbar-none">
              {javaSourceFiles.map((file, idx) => (
                <button
                  key={file.filename}
                  onClick={() => setSelectedFileIdx(idx)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-mono whitespace-nowrap transition-all ${
                    selectedFileIdx === idx
                      ? 'bg-zinc-800 text-amber-400 border border-zinc-700/60'
                      : 'bg-zinc-900 hover:bg-zinc-800/30 text-zinc-400'
                  }`}
                  id={`tab-file-${file.filename.toLowerCase().replace(/\./g, '-')}`}
                >
                  <FileCode className="w-3.5 h-3.5" />
                  {file.filename}
                </button>
              ))}
            </div>

            <button
              onClick={() => handleCopy(selectedFile.code, selectedFile.filename)}
              className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-sans transition-all w-full sm:w-auto"
              id="copy-code-btn"
            >
              {copied === selectedFile.filename ? (
                <>
                  <ClipboardCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-zinc-400" />
                  <span>Copiar Código</span>
                </>
              )}
            </button>
          </div>

          {/* Description and Concept Tags Header */}
          <div className="bg-zinc-900/40 px-5 py-3 border-b border-zinc-900 text-xs">
            <p className="text-zinc-300 font-sans leading-relaxed mb-2 flex items-center gap-1">
              <span className="font-semibold text-zinc-100">Descrição:</span> {selectedFile.description}
            </p>
            <div className="flex flex-wrap gap-1.5 items-center">
              <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider font-mono mr-1.5">Conceitos demonstrados neste arquivo:</span>
              {selectedFile.conceptHighlights.map((hl) => (
                <span key={hl} className="bg-zinc-800 text-amber-300 border border-zinc-700 px-2 py-0.5 rounded text-[10px] font-mono leading-none">
                  {hl}
                </span>
              ))}
            </div>
          </div>

          {/* Code Window with syntax styling */}
          <div className="p-4 bg-zinc-950 font-mono text-[12px] leading-relaxed text-zinc-300 overflow-auto max-h-[440px] border-b border-zinc-900 scrollbar-thin">
            <pre className="whitespace-pre">
              {selectedFile.code.split('\n').map((line, lIdx) => {
                // simple highlighters for colors
                let styledLine = line;
                
                // Color keywords (Java annotations, private/public, classes)
                const keywords = ['public', 'private', 'class', 'interface', 'extends', 'implements', 'package', 'import', 'void', 'double', 'boolean', 'int', 'String', 'new', 'this', 'super', 'return', 'if', 'else', 'for', 'override', '@Override'];
                
                // Escape simple regex
                const words = line.split(/(\W+)/);
                const styledWords = words.map(word => {
                  if (keywords.includes(word)) {
                    return `<span class="text-amber-500 font-semibold">${word}</span>`;
                  }
                  if (word.startsWith('"') && word.endsWith('"')) {
                    return `<span class="text-emerald-400">${word}</span>`;
                  }
                  if (word === 'Fighter' || word === 'Personagem' || word === 'PlayerBoxer' || word === 'CpuBoxer' || word === 'Luvas' || word === 'Partida') {
                    return `<span class="text-cyan-400 font-medium">${word}</span>`;
                  }
                  return word;
                });

                let processed = styledWords.join('');
                if (processed.trim().startsWith('//') || processed.trim().startsWith('/*') || processed.trim().startsWith('*')) {
                  processed = `<span class="text-zinc-500 italic">${processed}</span>`;
                }

                return (
                  <div key={lIdx} className="flex hover:bg-zinc-900/40 py-0.5">
                    <span className="w-8 text-zinc-600 block text-right select-none text-[10px] mr-4">{lIdx + 1}</span>
                    <span dangerouslySetInnerHTML={{ __html: processed }} />
                  </div>
                );
              })}
            </pre>
          </div>
          
          <div className="bg-zinc-950 p-3 px-5 flex items-center justify-between text-xs text-zinc-500 font-mono">
            <span>IDE Java Recomendada: NetBeans, VS Code ou IntelliJ</span>
            <span>Estilo de Arquivos: .java padrão</span>
          </div>
        </div>
      </div>

      {/* Real-time JVM Console Logger - Connected to Game Inputs */}
      <div className="lg:col-span-12">
        <div className="bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden shadow-2xl flex flex-col" id="console-jvm-container">
          <div className="bg-zinc-900 px-5 py-3 border-b border-zinc-800 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="flex gap-1.5">
                <span className="w-3 h-3 bg-red-500 rounded-full"></span>
                <span className="w-3 h-3 bg-yellow-500 rounded-full"></span>
                <span className="w-3 h-3 bg-green-500 rounded-full"></span>
              </div>
              <div className="h-4 w-[1px] bg-zinc-800 mx-1"></div>
              <Terminal className="w-4.5 h-4.5 text-zinc-400" />
              <span className="text-zinc-200 font-mono text-xs font-semibold tracking-wide">
                Console de Compilação & Rastreio JVM (Simulador Live POO)
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-sans text-zinc-500 bg-zinc-950 rounded px-2 py-0.5 border border-zinc-800 max-sm:hidden">
                Interativo: as ações do ringue imprimem logs aqui!
              </span>
              <button
                onClick={onClearLogs}
                className="text-[11px] font-mono hover:text-amber-400 text-zinc-400 flex items-center gap-1 transition-all"
                id="clear-logs-btn"
              >
                <RefreshCw className="w-3 h-3" />
                Limpar Logs
              </button>
            </div>
          </div>

          <div className="bg-black/95 p-4 h-[190px] overflow-y-auto font-mono text-xs scrollbar-thin select-text">
            {logs.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-zinc-600 italic gap-1.5">
                <Bot className="w-6 h-6 text-zinc-700" />
                <span>O console está pronto. Entre no ringue e execute golpes/defesas/esquivas para ver o rastreamento de POO!</span>
              </div>
            ) : (
              <div className="flex flex-col gap-1.5">
                {logs.map((log) => {
                  let colorClass = 'text-zinc-400';
                  if (log.type === 'CONSTRUCTOR') colorClass = 'text-cyan-400';
                  if (log.type === 'INTERFACE') colorClass = 'text-emerald-400';
                  if (log.type === 'OVERLOAD') colorClass = 'text-amber-400';
                  if (log.type === 'OVERWRITE') colorClass = 'text-violet-400';
                  if (log.type === 'ENCAPSULATION') colorClass = 'text-sky-400';
                  if (log.type === 'COMPOSITION') colorClass = 'text-pink-400';
                  if (log.type === 'ARRAY') colorClass = 'text-blue-400';

                  return (
                    <div key={log.id} className="border-b border-zinc-900/40 pb-1 hover:bg-zinc-900/30 px-1 rounded">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 justify-between">
                        <div className="flex items-start sm:items-center gap-2">
                          <span className="text-zinc-600 text-[10px] whitespace-nowrap">[{log.timestamp}]</span>
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded leading-none ${
                            log.type === 'CONSTRUCTOR' ? 'bg-cyan-950 text-cyan-200 border border-cyan-900/40' :
                            log.type === 'INTERFACE' ? 'bg-emerald-950 text-emerald-200 border border-emerald-900/40' :
                            log.type === 'OVERLOAD' ? 'bg-amber-950 text-amber-200 border border-amber-900/40' :
                            log.type === 'OVERWRITE' ? 'bg-violet-950 text-violet-200 border border-violet-900/40' :
                            log.type === 'ENCAPSULATION' ? 'bg-sky-950 text-sky-200 border border-sky-900/40' :
                            log.type === 'COMPOSITION' ? 'bg-pink-950 text-pink-200 border border-pink-900/40' :
                            'bg-zinc-800 text-zinc-300'
                          }`}>
                            {log.type}
                          </span>
                          <span className="text-zinc-300 font-sans tracking-wide">{log.message}</span>
                        </div>
                        <span className="text-zinc-500 text-[10px] font-mono sm:text-right italic">
                          Ficheiro: {log.type === 'INTERFACE' ? 'Fighter.java' : log.type === 'COMPOSITION' ? 'Luvas.java' : log.type === 'ARRAY' ? 'Partida.java' : 'PlayerBoxer.java'}
                        </span>
                      </div>
                      <div className="pl-6 mt-1 flex items-center gap-1.5 text-zinc-400 bg-zinc-950/40 p-1.5 rounded border border-zinc-900/20 text-[11px]">
                        <CornerDownRight className="w-3.5 h-3.5 text-zinc-600 shrink-0" />
                        <code className="text-emerald-500 font-semibold">{log.javaCode}</code>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
