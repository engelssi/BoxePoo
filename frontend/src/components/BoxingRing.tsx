import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MatchState, DodgeDirection, PunchType, FighterStats, OpponentState, JVMLog } from '../types/game';
import { playPunchSound, playBlockSound, playWhooshSound, playBellSound, playBeepSound, playCrowdCheer } from '../utils/audio';
import { Sword, Shield, Zap, Sparkles, Volume2, Maximize2, RotateCcw, AlertTriangle, ShieldCheck, Trophy, ChevronRight, User } from 'lucide-react';

interface BoxingRingProps {
  matchState: MatchState;
  setMatchState: (state: MatchState) => void;
  playerStats: FighterStats;
  setPlayerStats: React.Dispatch<React.SetStateAction<FighterStats>>;
  opponent: OpponentState;
  setOpponent: React.Dispatch<React.SetStateAction<OpponentState>>;
  onAddLog: (type: JVMLog['type'], message: string, javaCode: string) => void;
  selectedOpponentType: 'BAMBAM' | 'POPO' | 'TYSON';
  setSelectedOpponentType: (type: 'BAMBAM' | 'POPO' | 'TYSON') => void;
}

export default function BoxingRing({
  matchState,
  setMatchState,
  playerStats,
  setPlayerStats,
  opponent,
  setOpponent,
  onAddLog,
  selectedOpponentType,
  setSelectedOpponentType,
}: BoxingRingProps) {
  // Game states
  const [refereeCount, setRefereeCount] = useState<number>(10);
  const [round, setRound] = useState<number>(1);
  const [showCounterText, setShowCounterText] = useState<boolean>(false);
  const [screenFlash, setScreenFlash] = useState<'NONE' | 'HIT' | 'BLOCK' | 'LEVEL_UP'>('NONE');
  const [punchAnim, setPunchAnim] = useState<'NONE' | 'LEFT' | 'RIGHT' | 'SPECIAL'>('NONE');
  const [cameraShake, setCameraShake] = useState<boolean>(false);
  const [presentsMuted, setPresentsMuted] = useState<boolean>(false);
  const [messageToast, setMessageToast] = useState<string>('');

  // Java Backend integration states
  const [javaMode, setJavaMode] = useState<boolean>(false);
  const [javaLoading, setJavaLoading] = useState<boolean>(false);
  const [javaConnected, setJavaConnected] = useState<boolean | null>(null);
  const [javaError, setJavaError] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string>(() => {
    const stored = localStorage.getItem('boxing-session-id');
    if (stored) return stored;
    const newId = 'player-' + Date.now();
    localStorage.setItem('boxing-session-id', newId);
    return newId;
  });

  // Checks if the Java HTTPServer is listening on port 8080
  const testJavaConnection = async (): Promise<boolean> => {
    try {
      const res = await fetch(`http://localhost:8080/api/game/health?sessionId=${encodeURIComponent(sessionId)}`);
      if (res.ok) {
        setJavaConnected(true);
        setJavaError(null);
        return true;
      }
    } catch (e) {
      // Server down or aborted
    }
    setJavaConnected(false);
    return false;
  };

  // Helper to coordinate state transitions with HTTP actions
  const handleJavaAction = async (endpoint: string): Promise<boolean> => {
    try {
      const separator = endpoint.includes('?') ? '&' : '?';
      const url = `http://localhost:8080${endpoint}${separator}sessionId=${encodeURIComponent(sessionId)}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Servidor indisponível.');
      const data = await res.json();
      
      if (data.player) {
        setPlayerStats(prev => ({
          ...prev,
          vida: Number(data.player.vida),
          stamina: Number(data.player.stamina),
        }));
      }
      if (data.opponent) {
        setOpponent(prev => ({
          ...prev,
          vida: Number(data.opponent.vida),
        }));
      }
      if (data.round) {
        setRound(Number(data.round));
      }
      if (data.traceLogs) {
        const lines = data.traceLogs.split('\n');
        lines.forEach((line: string) => {
          if (line.trim()) {
            let cat: 'CONSTRUCTOR' | 'INTERFACE' | 'OVERWRITE' | 'OVERLOAD' | 'ENCAPSULATION' | 'COMPOSITION' | 'ARRAY' | 'INFO' = 'INFO';
            if (line.includes('[SOBRECARGA]')) cat = 'OVERLOAD';
            else if (line.includes('[SOBREPOSIÇÃO]')) cat = 'OVERWRITE';
            else if (line.includes('[ENCAPSULAMENTO]')) cat = 'ENCAPSULATION';
            else if (line.includes('[ARRAY]')) cat = 'ARRAY';
            else if (line.includes('[REST START]')) cat = 'CONSTRUCTOR';
            
            onAddLog(cat, `[JAVA_BACKEND] ${line}`, `// Executado em tempo real na JVM Java local`);
          }
        });
      }
      return true;
    } catch (e) {
      console.error('Falha na requisição para o back-end Java:', e);
      setJavaConnected(false);
      setJavaMode(false);
      showToast('ERRO: Conexão interrompida com Java!');
      setJavaError('O servidor Java desconectou. Verifique se ele está rodando em http://localhost:8080');
      return false;
    }
  };

  const gameLoopRef = useRef<number | null>(null);
  const opponentMovementTimer = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);

  // Stats definition for different roster
  const cpuRoster = {
    BAMBAM: { nome: 'Kleber Bambam', maxVida: 90, passiveDefense: 3, intelligence: 0.3, speed: 0.9, title: 'Amador Desafiante' },
    POPO: { nome: 'Acelino Popó Freitas', maxVida: 110, passiveDefense: 6, intelligence: 0.7, speed: 1.3, title: 'Campeão Super Pena' },
    TYSON: { nome: 'Iron Mike Tyson', maxVida: 140, passiveDefense: 10, intelligence: 0.9, speed: 1.7, title: 'A Lenda dos Pesados' },
  };

  // Sound triggers wrapping with muting safeguard
  const triggerSound = (action: () => void) => {
    if (!presentsMuted) {
      action();
    }
  };

  // Helper trigger messages
  const showToast = (msg: string) => {
    setMessageToast(msg);
    setTimeout(() => setMessageToast(''), 2200);
  };

  // Initialize selected fighter
  const initFight = async (cpuKey: 'BAMBAM' | 'POPO' | 'TYSON') => {
    const chosen = cpuRoster[cpuKey];
    
    if (javaMode) {
      setJavaLoading(true);
      const isOk = await testJavaConnection();
      if (!isOk) {
        setJavaLoading(false);
        setJavaMode(false);
        showToast('Erro de Conexão com Servidor Java local!');
        return;
      }
      
      const success = await handleJavaAction(`/api/game/start?opponent=${cpuKey}`);
      setJavaLoading(false);
      if (!success) {
        return;
      }
      
      // Seed default structural client stats for UI layout consistency
      setPlayerStats(prev => ({
        ...prev,
        nome: 'Jogador Real (Java)',
        maxVida: 100,
        maxStamina: 100,
        bloqueando: false,
        esquiva: 'NONE',
        luvasDano: cpuKey === 'BAMBAM' ? 1.0 : cpuKey === 'POPO' ? 1.4 : 1.8,
        score: prev.score,
      }));
      setOpponent(prev => ({
        ...prev,
        maxVida: chosen.maxVida,
        guardUp: false,
        actionState: 'IDLE',
        punchType: null,
        targetPunchProgress: 0,
        xOffset: 0,
        dodgeCooldown: 0,
        aiTimer: 0,
        difficultyMultiplier: chosen.speed,
      }));
    } else {
      setPlayerStats({
        nome: 'Jogador Recruta',
        vida: 100,
        maxVida: 100,
        stamina: 100,
        maxStamina: 100,
        bloqueando: false,
        esquiva: 'NONE',
        luvasDano: cpuKey === 'BAMBAM' ? 1.0 : cpuKey === 'POPO' ? 1.4 : 1.8,
        score: 0,
      });

      setOpponent({
        nome: chosen.nome,
        vida: chosen.maxVida,
        maxVida: chosen.maxVida,
        bloqueando: false,
        guardUp: false,
        actionState: 'IDLE',
        punchType: null,
        targetPunchProgress: 0,
        xOffset: 0,
        dodgeCooldown: 0,
        aiTimer: 0,
        difficultyMultiplier: chosen.speed,
      });
    }

    // Player constructor log
    onAddLog(
      'CONSTRUCTOR',
      `Objeto PlayerBoxer instanciado com o construtor parametrizado de Personagem.`,
      `PlayerBoxer player = new PlayerBoxer("Popó", new Luvas("Couro Profissional", 1.8));`
    );

    // CPU Constructor log
    onAddLog(
      'CONSTRUCTOR',
      `Objeto CpuBoxer "${chosen.nome}" instanciado. Atribuição de resistência passiva de ${chosen.passiveDefense}.0`,
      `CpuBoxer cpu = new CpuBoxer("${chosen.nome}", ${chosen.passiveDefense}.0);`
    );

    // Composition log
    onAddLog(
      'COMPOSITION',
      `O Lutador jogador possui um objeto do tipo Luvas para modelar os itens de combate (Composição).`,
      `this.luvas = new Luvas("Luvas Profissionais de Couro", 1.8);`
    );

    setRound(1);
    setMatchState('ROUND_START');
    triggerSound(() => playBellSound());
    
    // Array logs
    onAddLog(
      'ARRAY',
      `Array pontuacaoDosRounds de tamanho 3 foi inicializado para guardar o histórico de pontuações de cada round.`,
      `this.pontuacaoDosRounds = new int[3]; // Guarda pontuação do Round 1 ao 3`
    );

    setTimeout(() => {
      setMatchState('FIGHTING');
    }, 2000);
  };

  // Player action punch JAB with Overloading
  const playerPunch = useCallback((type: PunchType) => {
    if (matchState !== 'FIGHTING') return;
    if (playerStats.stamina < (type === 'JAB' ? 12 : type === 'CROSS' ? 20 : 30)) {
      showToast('Estamina muito baixa para desferir golpes!');
      onAddLog(
        'ENCAPSULATION',
        `Tentativa de golpe bloqueada por estamina estrita (< 15%). setStamina impedido.`,
        `if (this.stamina < 15.0) { System.out.println("Sem estamina!"); return; }`
      );
      return;
    }

    // Set animation fist trigger
    setPunchAnim(type === 'JAB' ? 'LEFT' : type === 'CROSS' ? 'RIGHT' : 'SPECIAL');
    setTimeout(() => setPunchAnim('NONE'), 300);

    if (javaMode) {
      // Delegate all OOP state calculations directly to the real local Java Server!
      handleJavaAction(`/api/game/action?type=PUNCH&punchType=${type}`);
      triggerSound(() => playPunchSound(type !== 'JAB'));
      return;
    }

    // Calculate stamina depletion via Encapsulation
    const cost = type === 'JAB' ? 12 : type === 'CROSS' ? 20 : 30;
    const damageRaw = type === 'JAB' ? 12 : type === 'CROSS' ? 22 : 32;
    const finalDamage = damageRaw * playerStats.luvasDano;

    setPlayerStats(prev => ({ ...prev, stamina: Math.max(0, prev.stamina - cost) }));

    // Overloading log
    if (type === 'JAB') {
      onAddLog(
        'OVERLOAD',
        `Método sobrecarregado invocado: punch(target) sem argumentos de tipo assume JAB padrão por sobrecarga.`,
        `player.punch(oponente); // Sobrecarga: chama soco simples de Jab`
      );
    } else {
      onAddLog(
        'OVERLOAD',
        `Método sobrecarregado invocado: punch(target, PunchType.${type}) passando tipo determinado.`,
        `player.punch(oponente, PunchType.${type}); // Sobrecarga de método!`
      );
    }

    // Is the CPU blocking?
    let finalCpuDamage = finalDamage;
    const cpuBlocked = opponent.bloqueando || (opponent.actionState === 'IDLE' && Math.random() < 0.25);

    // Check hit
    if (cpuBlocked) {
      finalCpuDamage = Math.max(2, finalDamage * 0.2); // Reduced by 80%
      triggerSound(() => playBlockSound());
      onAddLog(
        'OVERWRITE',
        `Oponente executou takeDamage(double) sobrescrita de Personagem. Golpe bloqueado reduzido.`,
        `oponente.takeDamage(${damageRaw}); // Sobreposição de método polimórfico na CpuBoxer`
      );
      showToast('GOLPE BLOQUEADO!');
      setOpponent(prev => ({
        ...prev,
        vida: Math.max(0, prev.vida - finalCpuDamage)
      }));
    } else if (opponent.actionState === 'PREPARING_PUNCH' && playerStats.esquiva === 'NONE') {
      // Counter Opportunity! Double damage!
      finalCpuDamage = finalDamage * 2.0;
      triggerSound(() => playPunchSound(true));
      setShowCounterText(true);
      setTimeout(() => setShowCounterText(false), 900);
      showToast('CONTRA-GOLPE DA ESQUIVA! 2x Dano!');
      onAddLog(
        'OVERWRITE',
        `CONTRA-ATAQUE! Oponente sofreu dano limpo crítico de ${finalCpuDamage} durante preparo de golpe.`,
        `oponente.takeDamage(${finalCpuDamage} * 2); // CPU vulnerável ao contra-ataque`
      );
      setOpponent(prev => ({
        ...prev,
        vida: Math.max(0, prev.vida - finalCpuDamage),
        actionState: 'HIT',
        targetPunchProgress: 0,
      }));
      setTimeout(() => {
        setOpponent(prev => (prev.actionState === 'HIT' ? { ...prev, actionState: 'IDLE' } : prev));
      }, 400);
    } else {
      // Clean hit
      triggerSound(() => playPunchSound(type !== 'JAB'));
      onAddLog(
        'OVERWRITE',
        `Oponente sofreu golpe direto. Executando takeDamage() da classe CpuBoxer.`,
        `oponente.takeDamage(${finalCpuDamage}); // Chamada polimórfica`
      );
      setOpponent(prev => ({
        ...prev,
        vida: Math.max(0, prev.vida - finalCpuDamage),
        actionState: 'HIT',
      }));
      setTimeout(() => {
        setOpponent(prev => (prev.actionState === 'HIT' ? { ...prev, actionState: 'IDLE' } : prev));
      }, 450);
    }

    // Encapsulation update logs
    onAddLog(
      'ENCAPSULATION',
      `Vida da CPU modificada através de validação encapsulada. Nova vida: ${(opponent.vida - finalCpuDamage).toFixed(1)}%`,
      `oponente.setVida(${ (opponent.vida - finalCpuDamage).toFixed(1) }); // Encapsulado`
    );

  }, [matchState, playerStats, opponent, onAddLog]);

  // Handle keys listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (matchState !== 'FIGHTING') return;

      switch (e.key.toLowerCase()) {
        case 'a':
        case 'arrowleft':
          // Dodge Left
          if (playerStats.esquiva === 'NONE') {
            setPlayerStats(prev => ({ ...prev, esquiva: 'LEFT' }));
            triggerSound(() => playWhooshSound());
            onAddLog(
              'INTERFACE',
              `Lutador executou evasiva rápida. Interface Fighter controlando estados corporais do Jogador.`,
              `player.dodge(Direction.LEFT); // Regra instanciada pela interface`
            );
            setTimeout(() => {
              setPlayerStats(prev => ({ ...prev, esquiva: 'NONE' }));
            }, 350);
          }
          break;
        case 'd':
        case 'arrowright':
          // Dodge Right
          if (playerStats.esquiva === 'NONE') {
            setPlayerStats(prev => ({ ...prev, esquiva: 'RIGHT' }));
            triggerSound(() => playWhooshSound());
            onAddLog(
              'INTERFACE',
              `Lutador desviou para a direita. Interface Fighter controlando evasiva.`,
              `player.dodge(Direction.RIGHT); // Chamando evasiva corporativa`
            );
            setTimeout(() => {
              setPlayerStats(prev => ({ ...prev, esquiva: 'NONE' }));
            }, 350);
          }
          break;
        case 's':
        case 'arrowdown':
          // Hold Block Guard UP
          if (!playerStats.bloqueando) {
            setPlayerStats(prev => ({ ...prev, bloqueando: true }));
            if (javaMode) {
              handleJavaAction('/api/game/action?type=DEFEND&value=true');
            }
            onAddLog(
              'INTERFACE',
              `Guarda levantada. Interface Fighter executando o método defend().`,
              `player.defend(); // Sobrescrito herdado da interface Fighter`
            );
          }
          break;
        case 'j':
          playerPunch('JAB');
          break;
        case 'k':
          playerPunch('CROSS');
          break;
        case 'l':
          playerPunch('HOOK');
          break;
        default:
          break;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 's' || e.key.toLowerCase() === 'arrowdown') {
        setPlayerStats(prev => ({ ...prev, bloqueando: false }));
        if (javaMode) {
          handleJavaAction('/api/game/action?type=DEFEND&value=false');
        }
        onAddLog(
          'ENCAPSULATION',
          `Bloqueio desativado (setBloqueando(false)).`,
          `player.setBloqueando(false);`
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [matchState, playerStats, playerPunch, onAddLog]);

  // AI Game Logic loop timer
  useEffect(() => {
    if (matchState !== 'FIGHTING') {
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
      return;
    }

    const cpuMoveRate = opponent.difficultyMultiplier;

    const gameLoop = (timestamp: number) => {
      if (!lastTimeRef.current) lastTimeRef.current = timestamp;
      const deltaTime = (timestamp - lastTimeRef.current) / 1000;
      lastTimeRef.current = timestamp;

      // Player Stamina Regeneration continuous
      setPlayerStats(prev => {
        if (prev.stamina < prev.maxStamina) {
          const regen = prev.bloqueando ? 8 : 22; // slower regeneration while guarding
          return { ...prev, stamina: Math.min(prev.maxStamina, prev.stamina + regen * deltaTime) };
        }
        return prev;
      });

      // Opponent side-to-side float weaving animation
      opponentMovementTimer.current += deltaTime * 2.5 * cpuMoveRate;
      const waveX = Math.sin(opponentMovementTimer.current) * 45;
      setOpponent(prev => ({ ...prev, xOffset: waveX }));

      // Opponent AI State Machine Decision ticks
      setOpponent(prev => {
        const nextTimer = prev.aiTimer + deltaTime;
        
        // 1. Evaluate knockdown
        if (prev.vida <= 0) {
          return {
            ...prev,
            actionState: 'KNOCKED_DOWN',
            targetPunchProgress: 0,
            aiTimer: 0,
          };
        }

        // 2. Idle State - decide next action
        if (prev.actionState === 'IDLE') {
          if (nextTimer > (2.5 / cpuMoveRate)) {
            // Decide to attack!
            const selectPunch: PunchType = Math.random() < 0.65 ? 'JAB' : 'CROSS';
            return {
              ...prev,
              actionState: 'PREPARING_PUNCH',
              punchType: selectPunch,
              targetPunchProgress: 0,
              aiTimer: 0,
            };
          }
          // Random defense guard
          if (Math.random() < 0.015) {
            return { ...prev, bloqueando: !prev.bloqueando, aiTimer: nextTimer };
          }
          return { ...prev, aiTimer: nextTimer };
        }

        // 3. Preparing Punch State (Telegraphing) - triggers reactive eye glitter or danger flash
        if (prev.actionState === 'PREPARING_PUNCH') {
          const prepTime = 0.55; // time the player has to react (dodge/block)
          const newProgress = Math.min(100, (nextTimer / prepTime) * 100);

          if (newProgress >= 100) {
            return {
              ...prev,
              actionState: 'PUNCHING',
              targetPunchProgress: 0,
              aiTimer: 0,
            };
          }
          return { ...prev, targetPunchProgress: newProgress, aiTimer: nextTimer };
        }

        // 4. Punching strike release
        if (prev.actionState === 'PUNCHING') {
          // Strike is landing! Resolve conflict logic and check player defensive moves
          let hitPlayer = true;
          const isJab = prev.punchType === 'JAB';

          // Correct dodges avoid the blow!
          // Jab can be dodged left/right. Cross can be dodged Left. Hook can be dodged Right.
          if (playerStats.esquiva === 'LEFT' && prev.punchType === 'CROSS') {
            hitPlayer = false;
          } else if (playerStats.esquiva === 'RIGHT' && prev.punchType === 'JAB') {
            hitPlayer = false;
          } else if (playerStats.esquiva !== 'NONE') {
            // General dodge rate
            hitPlayer = false;
          }

          if (!hitPlayer) {
            // Player successfully evaded the punch!
            triggerSound(() => playWhooshSound());
            showToast('ESQUIVA PERFEITA!');
            onAddLog(
              'OVERWRITE',
              `Jogador executou takeDamage(0.0) de forma evasiva. Efeito polimórfico de redução total de dano.`,
              `player.takeDamage(0.0); // Evasiva bem-sucedida! Multiplicador zero`
            );
            return {
              ...prev,
              actionState: 'RECOVERING',
              aiTimer: 0,
            };
          }

          if (javaMode) {
            // Let the Java server resolve the CPU punching the Player
            handleJavaAction(`/api/game/action?type=CPU_PUNCH&punchType=${prev.punchType || 'JAB'}`);
            triggerSound(() => playPunchSound(true));
            setScreenFlash(playerStats.bloqueando ? 'BLOCK' : 'HIT');
            if (!playerStats.bloqueando) {
              setCameraShake(true);
              setTimeout(() => setCameraShake(false), 300);
              showToast('HIT RECEBIDO!');
            } else {
              showToast('BLOQUEADO!');
            }
            return {
              ...prev,
              actionState: 'RECOVERING',
              aiTimer: 0,
            };
          }

          // Resolve damage directly to player
          const cpuPower = isJab ? 15 : 22;
          let playerFinalDamage = cpuPower;

          if (playerStats.bloqueando) {
            playerFinalDamage = Math.max(2, cpuPower * 0.15); // Player guards reduces 85%
            triggerSound(() => playBlockSound());
            setScreenFlash('BLOCK');
            setTimeout(() => setScreenFlash('NONE'), 200);
            showToast('BLOQUEADO!');
            onAddLog(
              'OVERWRITE',
              `Jogador absorveu golpe no bloqueio. takeDamage() reduzido em 85% de impacto.`,
              `player.takeDamage(${cpuPower}); // Método polimórfico herdado reduzindo dano para ${playerFinalDamage.toFixed(1)}`
            );
          } else {
            // Clean direct impact on player!
            triggerSound(() => playPunchSound(true));
            setScreenFlash('HIT');
            setCameraShake(true);
            setTimeout(() => setScreenFlash('NONE'), 300);
            setTimeout(() => setCameraShake(false), 300);
            showToast('HIT RECEBIDO!');
            onAddLog(
              'OVERWRITE',
              `Jogador sofreu soco contundente direto. takeDamage() aplicando impacto integral.`,
              `player.takeDamage(${cpuPower}); // Direto recebido na face`
            );
          }

          // Apply damage to Player Box
          setPlayerStats(playerPrev => ({
            ...playerPrev,
            vida: Math.max(0, playerPrev.vida - playerFinalDamage)
          }));

          return {
            ...prev,
            actionState: 'RECOVERING',
            aiTimer: 0,
          };
        }

        // 5. Recovering after missing or throwing
        if (prev.actionState === 'RECOVERING') {
          if (nextTimer > 0.6) {
            return {
              ...prev,
              actionState: 'IDLE',
              punchType: null,
              targetPunchProgress: 0,
              aiTimer: 0,
            };
          }
          return { ...prev, aiTimer: nextTimer };
        }

        return prev;
      });

      gameLoopRef.current = requestAnimationFrame(gameLoop);
    };

    gameLoopRef.current = requestAnimationFrame(gameLoop);
    return () => {
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    };
  }, [matchState, opponent.difficultyMultiplier, playerStats.esquiva, playerStats.bloqueando, onAddLog]);

  // Check Game State transitions (Win / Loss / Knockouts)
  useEffect(() => {
    // 1. Is Player KO'd?
    if (playerStats.vida <= 0 && matchState === 'FIGHTING') {
      setMatchState('KO_PLAYER');
      setRefereeCount(10);
      onAddLog(
        'INTERFACE',
        `Jogador foi à lona! Juiz invoca contagem regressiva da interface do combate.`,
        `referee.beginVerificationContagem(player); // Contagem de nocaute`
      );
    }

    // 2. Is CPU KO'd?
    if (opponent.vida <= 0 && matchState === 'FIGHTING') {
      setMatchState('KO_CPU');
      setRefereeCount(10);
      triggerSound(() => playCrowdCheer());
      onAddLog(
        'INTERFACE',
        `CPU Oponente foi à lona! Juiz inicia a contagem de conformação física.`,
        `referee.beginVerificationContagem(oponente);`
      );
    }
  }, [playerStats.vida, opponent.vida, matchState, setMatchState, onAddLog]);

  // Referee countdown interval
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (matchState === 'KO_PLAYER' || matchState === 'KO_CPU') {
      interval = setInterval(() => {
        setRefereeCount(prev => {
          if (prev <= 1) {
            clearInterval(interval!);
            if (matchState === 'KO_PLAYER') {
              setMatchState('DEFEAT');
              triggerSound(() => playBeepSound(150, 0.8));
              onAddLog('INFO', `Juiz declara K.O técnico! Vitória do CpuBoxer.`, `System.out.println("VENCEDOR POR KO: " + oponente.getNome());`);
            } else {
              setMatchState('VICTORY');
              triggerSound(() => playCrowdCheer());
              setPlayerStats(p => ({ ...p, score: p.score + 500 }));
              onAddLog('INFO', `Juiz completa a contagem técnica! Vitória do PlayerBoxer por K.O!`, `System.out.println("VENCEDOR POR KO: " + player.getNome());`);
            }
            return 0;
          }
          triggerSound(() => playBeepSound(440, 0.15));
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [matchState, setMatchState, onAddLog]);

  // Reset/Restart Game completely
  const restartAll = () => {
    setMatchState('MENU');
    setPlayerStats(p => ({ ...p, vida: 100, stamina: 100 }));
    setOpponent(o => ({ ...o, vida: 100 }));
  };

  // Skip match statuses
  const advanceAfterStatus = () => {
    if (matchState === 'VICTORY' || matchState === 'DEFEAT') {
      setMatchState('MENU');
    }
  };

  return (
    <div className={`relative bg-zinc-950 border border-zinc-900 rounded-2xl p-4 overflow-hidden h-[540px] flex flex-col justify-between ${
      cameraShake ? 'translate-y-1 rotate-1 scale-[1.01]' : 'translate-y-0 rotate-0 scale-100'
    } transition-all duration-75 shadow-2xl w-full select-none`} id="boxing-ring-viewport">
      
      {/* Background Arena visual indicators */}
      <div className="absolute inset-0 bg-radial from-zinc-900 via-zinc-950 to-black opacity-90 z-0"></div>
      
      {/* Dynamic Screen hit flashes */}
      <div className={`absolute inset-0 pointer-events-none z-30 transition-all ${
        screenFlash === 'HIT' ? 'bg-red-500/30' :
        screenFlash === 'BLOCK' ? 'bg-blue-500/20' :
        screenFlash === 'LEVEL_UP' ? 'bg-emerald-500/20' : 'bg-transparent'
      }`}></div>

      {/* Ring top spotlights and banner decor */}
      <div className="absolute top-0 inset-x-0 h-40 bg-linear-to-b from-cyan-950/20 to-transparent pointer-events-none z-10 flex justify-between px-8">
        <div className="w-16 h-12 bg-zinc-900/40 rounded-b-full border-x border-b border-zinc-800 flex items-center justify-center">
          <div className="w-4 h-4 bg-yellow-500/25 rounded-full animate-ping"></div>
        </div>
        <div className="w-16 h-12 bg-zinc-900/40 rounded-b-full border-x border-b border-zinc-800 flex items-center justify-center">
          <div className="w-4 h-4 bg-blue-500/25 rounded-full animate-ping"></div>
        </div>
      </div>

      {/* Renders Menu View */}
      {matchState === 'MENU' && (
        <div className="absolute inset-0 bg-zinc-950/95 z-40 flex flex-col items-center justify-center p-6 text-center" id="menu-inicial">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col items-center"
          >
            <div className="flex items-center gap-1.5 px-3 py-1 bg-amber-950/40 border border-amber-800/45 rounded-full text-amber-500 text-[11px] uppercase font-mono font-bold tracking-wider mb-3">
              <Zap className="w-3 h-3 text-amber-500" />
              apresentação de poo
            </div>
            <h1 className="text-3xl sm:text-4xl font-display font-medium text-zinc-100 tracking-tight leading-none mb-2">
              BOXING <span className="text-amber-500">SHOWDOWN</span> POO
            </h1>
            <p className="text-sm text-zinc-400 font-sans max-w-md leading-relaxed mb-6">
              Jogo em Primeira Pessoa interativo de boxe. Explore conceitos acadêmicos de POO Java mapeados com ações no ringue 2D!
            </p>
          </motion.div>

          <div className="w-full max-w-sm bg-zinc-900/60 border border-zinc-800/80 p-4 rounded-xl flex flex-col gap-3 mb-6">
            <span className="text-[10px] font-mono font-bold text-zinc-500 uppercase tracking-wider text-left">Escolha Seu Oponente</span>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => setSelectedOpponentType('BAMBAM')}
                className={`py-2 px-3 rounded-lg border text-left text-xs transition-all flex justify-between items-center ${
                  selectedOpponentType === 'BAMBAM'
                    ? 'bg-amber-950/30 border-amber-600 text-zinc-200'
                    : 'bg-zinc-950 border-zinc-800/60 text-zinc-400 hover:border-zinc-700/60'
                }`}
                id="btn-select-bambam"
              >
                <div className="flex flex-col">
                  <span className="font-semibold text-zinc-200 font-sans">Kleber Bambam</span>
                  <span className="text-[10px] text-zinc-500">{cpuRoster.BAMBAM.title}</span>
                </div>
                <span className="text-[10px] font-mono bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-400">Easy (Passive Def)</span>
              </button>

              <button
                onClick={() => setSelectedOpponentType('POPO')}
                className={`py-2 px-3 rounded-lg border text-left text-xs transition-all flex justify-between items-center ${
                  selectedOpponentType === 'POPO'
                    ? 'bg-amber-950/30 border-amber-600 text-zinc-200'
                    : 'bg-zinc-950 border-zinc-800/60 text-zinc-400 hover:border-zinc-700/60'
                }`}
                id="btn-select-popo"
              >
                <div className="flex flex-col">
                  <span className="font-semibold text-zinc-200 font-sans">Acelino Popó Freitas</span>
                  <span className="text-[10px] text-zinc-500">{cpuRoster.POPO.title}</span>
                </div>
                <span className="text-[10px] font-mono bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-400">Medium (Reflexes)</span>
              </button>

              <button
                onClick={() => setSelectedOpponentType('TYSON')}
                className={`py-2 px-3 rounded-lg border text-left text-xs transition-all flex justify-between items-center ${
                  selectedOpponentType === 'TYSON'
                    ? 'bg-amber-950/30 border-amber-600 text-zinc-200'
                    : 'bg-zinc-950 border-zinc-800/60 text-zinc-400 hover:border-zinc-700/60'
                }`}
                id="btn-select-tyson"
              >
                <div className="flex flex-col">
                  <span className="font-semibold text-zinc-200 font-sans">Iron Mike Tyson</span>
                  <span className="text-[10px] text-zinc-500">{cpuRoster.TYSON.title}</span>
                </div>
                <span className="text-[10px] font-mono bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-400">HARD (KO Beast)</span>
              </button>
            </div>
          </div>

          {/* Java Backend Connectivity Card */}
          <div className="w-full max-w-sm bg-zinc-900/60 border border-zinc-800/80 p-4 rounded-xl flex flex-col gap-3 mb-6 relative">
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-wider">
                🔌 CONEXÃO COM SERV. JAVA
              </span>
              <div className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${javaConnected ? 'bg-emerald-500 shadow-sm shadow-emerald-500 animate-pulse' : javaConnected === false ? 'bg-red-500 shadow-sm shadow-red-500' : 'bg-zinc-600'}`}></span>
                <span className="text-[10px] uppercase font-mono font-semibold text-zinc-400">
                  {javaConnected ? 'JAVA ONLINE' : javaConnected === false ? 'DESCONECTADO' : 'NÃO TESTADO'}
                </span>
              </div>
            </div>

            <div className="flex bg-zinc-950/80 p-1 rounded-lg border border-zinc-800/50">
              <button
                type="button"
                onClick={() => {
                  setJavaMode(false);
                  setJavaConnected(null);
                  setJavaError(null);
                }}
                className={`flex-1 py-1 text-[11px] font-semibold font-sans rounded-md transition-all ${!javaMode ? 'bg-zinc-800 text-amber-500 shadow-sm' : 'text-zinc-500 hover:text-zinc-300'}`}
              >
                Offline (Navegador)
              </button>
              <button
                type="button"
                onClick={async () => {
                  setJavaLoading(true);
                  const isOk = await testJavaConnection();
                  setJavaLoading(false);
                  if (isOk) {
                    setJavaMode(true);
                    showToast('CONECTADO COM SUCESSO AO JAVA!');
                  } else {
                    setJavaMode(false);
                    showToast('ERRO: Não encontrou Java na porta 8080');
                    setJavaError('Certifique-se de executar o arquivo JavaGameServer.java localmente na sua máquina!');
                  }
                }}
                className={`flex-1 py-1 text-[11px] font-semibold font-sans rounded-md transition-all flex items-center justify-center gap-1 ${javaMode ? 'bg-amber-950/40 text-amber-500 border border-amber-800/40 font-bold' : 'text-zinc-500 hover:text-zinc-300'}`}
              >
                {javaLoading ? 'Conectando...' : 'Modo Real Java (8080)'}
              </button>
            </div>

            {javaError && (
              <div className="text-[10px] text-red-400 bg-red-950/25 border border-red-900/35 p-2 rounded-lg text-left leading-normal font-sans">
                {javaError}
              </div>
            )}
            
            {!javaMode && (
              <div className="text-[10px] text-zinc-500 text-left leading-relaxed font-sans">
                No mestre Java (Porta 8080), as ações executam a lógica de POO em tempo real no servidor com traces JVM na tela!
              </div>
            )}
          </div>

          <div className="flex gap-3 justify-center w-full max-w-sm">
            <button
              onClick={() => initFight(selectedOpponentType)}
              className="px-6 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 font-sans font-medium text-sm flex items-center justify-center gap-1.5 transition-all shadow-lg active:scale-95 w-full cursor-pointer"
              id="desafiar-btn"
            >
              <Sword className="w-4 h-4" />
              Subir no Ringue !
            </button>
            
            <button
              onClick={() => setMatchState('TUTORIAL')}
              className="px-4 py-2.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-sans text-xs flex items-center justify-center gap-1 transition-all active:scale-95 shrink-0 cursor-pointer"
              id="controle-tutorial-btn"
            >
              Como Jogar
            </button>
          </div>

          <div className="mt-8 flex gap-4 text-zinc-600 font-mono text-[10px]">
            <span>Apresentador: {playerStats.nome}</span>
            <span>Estilo: Primeira Pessoa 2D</span>
          </div>
        </div>
      )}

      {/* Renders Controls & Tutorial View */}
      {matchState === 'TUTORIAL' && (
        <div className="absolute inset-0 bg-zinc-950/95 z-40 flex flex-col items-center justify-center p-6 text-zinc-200" id="tela-tutorial">
          <h2 className="text-xl font-display text-zinc-100 font-medium mb-3">Como Lutar (Teclado e Clique)</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-md text-xs mb-6 w-full text-left">
            <div className="bg-zinc-900 p-3 rounded-lg border border-zinc-800">
              <span className="font-bold text-amber-500 font-mono block mb-1">Ataques</span>
              <ul className="list-disc list-inside space-y-1 text-zinc-400">
                <li><kbd className="bg-zinc-950 px-1.5 py-0.5 rounded border border-zinc-800 font-bold mr-1">J</kbd> - Jab Rápido (10 Dano)</li>
                <li><kbd className="bg-zinc-950 px-1.5 py-0.5 rounded border border-zinc-800 font-bold mr-1">K</kbd> - Direto/Cross (18 Dano)</li>
                <li><kbd className="bg-zinc-950 px-1.5 py-0.5 rounded border border-zinc-800 font-bold mr-1">L</kbd> - Gancho Hook (25 Dano)</li>
              </ul>
            </div>
            <div className="bg-zinc-900 p-3 rounded-lg border border-zinc-800">
              <span className="font-bold text-amber-500 font-mono block mb-1">Movimentação</span>
              <ul className="list-disc list-inside space-y-1 text-zinc-400">
                <li><kbd className="bg-zinc-950 px-1.5 py-0.5 rounded border border-zinc-800 font-bold mr-1">A</kbd> ou <kbd className="font-bold">←</kbd> - Desviar Esquerda</li>
                <li><kbd className="bg-zinc-950 px-1.5 py-0.5 rounded border border-zinc-800 font-bold mr-1">D</kbd> ou <kbd className="font-bold">→</kbd> - Desviar Direita</li>
                <li>Hold <kbd className="bg-zinc-950 px-1.5 py-0.5 rounded border border-zinc-800 font-bold mr-1">S</kbd> ou <kbd className="font-bold">↓</kbd> - Bloquear</li>
              </ul>
            </div>
          </div>

          <p className="text-xs text-zinc-400 font-sans max-w-sm mb-6 text-center leading-relaxed">
            <span className="font-bold text-amber-400 block mb-1">💡 DICA PARA APRESENTAÇÃO:</span>
            Aguarde o oponente ficar com os <span className="text-red-500 font-bold">olhos brilhando</span> (preparando o soco) e aperte logo <kbd className="bg-zinc-800 px-1 rounded">A</kbd> ou <kbd className="bg-zinc-800 px-1 rounded">D</kbd> para esquivar. Isso desvia do golpe e o deixa sob <span className="text-amber-500 font-bold">CONTRA-GOLPE</span> com dano dobrado!
          </p>

          <button
            onClick={() => setMatchState('MENU')}
            className="px-6 py-2 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-sans font-medium text-xs rounded-lg transition-all"
            id="tutorial-voltar-btn"
          >
            Entendido, Voltar ao Menu
          </button>
        </div>
      )}

      {/* Renders KO Count Down View */}
      {(matchState === 'KO_PLAYER' || matchState === 'KO_CPU') && (
        <div className="absolute inset-0 bg-red-950/70 z-30 flex flex-col items-center justify-center p-6 text-center crt-scanner" id="toca-ko-count">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex flex-col items-center"
          >
            <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-1.5 rounded-full font-mono text-sm uppercase tracking-widest font-bold mb-4 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-red-400" />
              Nocaute Técnico!
            </div>
            <h2 className="text-5xl font-display font-bold text-zinc-100 tracking-tight leading-none mb-4">
              {matchState === 'KO_PLAYER' ? 'VOCÊ ESTÁ NO CHÃO !' : 'FORA DE COMBATE !'}
            </h2>
            <div className="text-7xl font-mono text-amber-400 font-extrabold animate-pulse bg-zinc-950 border border-zinc-800 rounded-2xl w-32 py-2 mb-4">
              {refereeCount}
            </div>
            <p className="text-xs text-zinc-300 max-w-xs font-sans leading-relaxed">
              O juiz está fazendo a contagem regulamentar de POO baseada nas garantias de vida!
            </p>
          </motion.div>
        </div>
      )}

      {/* Renders Fight Victory or Defeat Screens */}
      {(matchState === 'VICTORY' || matchState === 'DEFEAT') && (
        <div className="absolute inset-0 bg-zinc-950/95 z-40 flex flex-col items-center justify-center p-6 text-center" id="tela-fim-partida">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex flex-col items-center"
          >
            {matchState === 'VICTORY' ? (
              <>
                <div className="w-16 h-16 bg-amber-500/10 border border-amber-500 rounded-full flex items-center justify-center text-amber-500 mb-4 animate-bounce">
                  <Trophy className="w-8 h-8" />
                </div>
                <h2 className="text-3xl font-display font-bold text-amber-500 mb-1">VITÓRIA POR NOCAUTE!</h2>
                <p className="text-zinc-400 text-sm max-w-xs mb-6">
                  Você desferiu os golpes perfeitos! O oponente não resistiu aos danos das chamadas de métodos polimórficos!
                </p>
              </>
            ) : (
              <>
                <div className="w-16 h-16 bg-red-950/50 border border-red-800 rounded-full flex items-center justify-center text-red-500 mb-4">
                  <AlertTriangle className="w-8 h-8 animate-pulse" />
                </div>
                <h2 className="text-3xl font-display font-bold text-zinc-100 mb-1">DERROTA POR K.O.</h2>
                <p className="text-zinc-400 text-sm max-w-xs mb-6">
                  Você foi nocauteado antes de vencer. Ajuste suas esquivas para se defender de forma encapsulada!
                </p>
              </>
            )}

            <button
              onClick={restartAll}
              className="px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-sans font-medium rounded-lg transition-all cursor-pointer flex items-center gap-1.5"
              id="fim-partida-recriar-btn"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Voltar ao Menu
            </button>
          </motion.div>
        </div>
      )}

      {/* Renders Round Start Overlay Flash */}
      {matchState === 'ROUND_START' && (
        <div className="absolute inset-0 bg-zinc-950/90 z-30 flex flex-col items-center justify-center text-center animate-fade-in" id="round-start-layer">
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex flex-col items-center"
          >
            <h3 className="text-zinc-500 text-sm uppercase tracking-widest font-mono font-bold mb-1">combate iniciado</h3>
            <h2 className="text-5xl font-display font-extrabold text-amber-400">ROUND {round}</h2>
            <div className="h-[2px] w-20 bg-amber-500/30 my-3"></div>
            <p className="text-xs text-zinc-400 font-sans italic">Defenda e golpeie com ritmo!</p>
          </motion.div>
        </div>
      )}

      {/* Renders MAIN HUD GAMEPLAY PANEL Header */}
      <div className="relative z-10 flex justify-between items-start w-full gap-4 shrink-0" id="combo-hud-topo">
        {/* Left Hand: Player Health & Stamina */}
        <div className="flex flex-col gap-1 max-w-[150px] sm:max-w-[200px]" id="hud-player-stats">
          <div className="flex items-center gap-1 text-[10px] font-mono font-bold text-zinc-400">
            <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
            <span>VOCÊ (PlayerBoxer)</span>
          </div>
          {/* Health Bar */}
          <div className="w-28 sm:w-40 bg-zinc-900 border border-zinc-800/80 rounded-full h-3 overflow-hidden flex">
            <motion.div
              animate={{ width: `${playerStats.vida}%` }}
              className="bg-emerald-500 h-full rounded-full"
            />
          </div>
          {/* Stamina Bar */}
          <div className="w-28 sm:w-40 bg-zinc-900 border border-zinc-800/80 rounded-full h-2 overflow-hidden flex">
            <motion.div
              animate={{ width: `${playerStats.stamina}%` }}
              className="bg-cyan-500 h-full rounded-full"
            />
          </div>
          <div className="flex justify-between font-mono text-[9px] text-zinc-500">
            <span>HP: {playerStats.vida.toFixed(0)}%</span>
            <span>ST: {playerStats.stamina.toFixed(0)}%</span>
          </div>
        </div>

        {/* Center Round Indicator */}
        <div className="flex flex-col items-center gap-1 bg-zinc-900/40 border border-zinc-800/60 p-1.5 px-3 rounded-lg text-center font-mono">
          <span className="text-[9px] text-zinc-500 uppercase tracking-widest">tempo</span>
          <span className="text-xs font-bold text-zinc-100">ROUND {round}</span>
          {matchState === 'FIGHTING' && (
            <span className="text-[8px] text-amber-500 tracking-wider uppercase font-bold animate-pulse">LUTA ATIVA</span>
          )}
        </div>

        {/* Right Hand: CPU opponent stats */}
        <div className="flex flex-col items-end gap-1 max-w-[150px] sm:max-w-[200px]" id="hud-cpu-stats">
          <div className="flex items-center gap-1 text-[10px] font-mono font-bold text-zinc-400 justify-end text-right">
            <span>{opponent.nome} (CpuBoxer)</span>
            <span className="w-2 h-2 bg-red-500 rounded-full"></span>
          </div>
          {/* Health Bar */}
          <div className="w-28 sm:w-40 bg-zinc-900 border border-zinc-800/80 rounded-full h-3 overflow-hidden flex justify-end">
            <motion.div
              animate={{ width: `${(opponent.vida / opponent.maxVida) * 100}%` }}
              className="bg-red-500 h-full rounded-full"
            />
          </div>
          <div className="flex justify-between font-mono text-[9px] text-zinc-500 w-full sm:w-40">
            <span>RES: {cpuRoster[selectedOpponentType].passiveDefense}</span>
            <span>HP: {((opponent.vida / opponent.maxVida) * 100).toFixed(0)}%</span>
          </div>
        </div>
      </div>

      {/* MIDDLE SECTION - Opponent Avatar rendering (Dynamic weaving/dodge, punch indicators, eye glitter) */}
      <div className="relative flex-grow flex items-center justify-center py-2 z-0" id="boxer-ring-estagio">
        <AnimatePresence>
          {showCounterText && (
            <motion.div
              initial={{ scale: 0.6, opacity: 0, y: 15 }}
              animate={{ scale: 1.1, opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="absolute top-4 bg-amber-500 text-zinc-950 font-display font-bold text-xs px-3 py-1 rounded-sm shadow-xl z-20 flex items-center gap-1"
            >
              <Zap className="w-3.5 h-3.5 fill-current" />
              CONTRA-GOLPE! DANO DOUBLE
            </motion.div>
          )}
        </AnimatePresence>

        {/* Interactive message center toast */}
        {messageToast && (
          <div className="absolute top-14 bg-zinc-900/90 border border-zinc-800 text-zinc-100 font-mono text-[10px] px-2.5 py-1 rounded shadow-md z-20 flex items-center gap-1.5 animate-bounce">
            <div className="w-1.5 h-1.5 bg-amber-500 rounded-full"></div>
            {messageToast}
          </div>
        )}

        {/* Render 2D Abstract Opponent Boxer with inline motion tag */}
        <motion.div
          animate={{
            x: opponent.xOffset,
            y: opponent.actionState === 'PREPARING_PUNCH' ? 10 : opponent.actionState === 'PUNCHING' ? -35 : 0,
            scale: opponent.actionState === 'PUNCHING' ? 1.15 : opponent.actionState === 'HIT' ? 0.94 : 1.0,
            rotate: opponent.actionState === 'HIT' ? -4 : opponent.xOffset / 10,
          }}
          transition={{ type: 'spring', stiffness: 120, damping: 10 }}
          className="relative w-64 h-64 flex flex-col items-center justify-end"
          id="cpu-opponent-avatar-box"
        >
          {/* Opponent Body SVG representation */}
          <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-2xl">
            {/* Draw Boxer shoulders and jacket */}
            <path
              d="M 40,200 L 160,200 L 140,120 L 60,120 Z"
              fill={selectedOpponentType === 'TYSON' ? '#3f3f46' : selectedOpponentType === 'POPO' ? '#27272a' : '#18181b'}
              stroke="#52525b"
              strokeWidth="2"
            />
            {/* Chest muscle highlights */}
            <path d="M 100,120 L 100,170" stroke="#71717a" strokeWidth="1.5" />
            <path d="M 70,140 Q 100,150 130,140" stroke="#52525b" strokeWidth="1.5" fill="none" />

            {/* Neck */}
            <rect x="85" y="100" width="30" height="25" fill="#71717a" stroke="#52525b" strokeWidth="1.5" />

            {/* Head Face */}
            <circle
              cx="100"
              cy="75"
              r="35"
              fill={opponent.actionState === 'HIT' ? '#f87171' : '#a1a1aa'}
              stroke="#52525b"
              strokeWidth="2.5"
            />

            {/* Eye cover/brows */}
            <path d="M 78,65 L 122,65" stroke="#3f3f46" strokeWidth="3" />

            {/* Nose */}
            <path d="M 100,68 L 100,78 L 96,78" fill="none" stroke="#27272a" strokeWidth="2" />

            {/* Mouth */}
            {opponent.actionState === 'HIT' ? (
              <circle cx="100" cy="90" r="4" fill="#7f1d1d" />
            ) : opponent.actionState === 'PREPARING_PUNCH' ? (
              <path d="M 90,92 Q 100,86 110,92" fill="none" stroke="#27272a" strokeWidth="2.5" />
            ) : (
              <path d="M 92,90 Q 100,94 108,90" fill="none" stroke="#27272a" strokeWidth="2" />
            )}

            {/* AI eye glitter glow when prepping punch (REACT TIME INDICATOR/TELEGRAPH) */}
            {opponent.actionState === 'PREPARING_PUNCH' && (
              <>
                <circle cx="88" cy="62" r="3" fill="#ef4444" className="animate-ping" />
                <circle cx="88" cy="62" r="3" fill="#ef4444" />
                <circle cx="112" cy="62" r="3" fill="#ef4444" className="animate-ping" />
                <circle cx="112" cy="62" r="3" fill="#ef4444" />
              </>
            )}

            {/* Opponent fists (Defensive stance or attacking) */}
            {opponent.actionState === 'PUNCHING' ? (
              // Fist punching towards screen (giant fist)
              <motion.circle
                initial={{ r: 12, cy: 100 }}
                animate={{ r: 35, cy: 60, cx: 100 }}
                className="fill-red-600 stroke-red-800"
                strokeWidth="4"
              />
            ) : opponent.actionState === 'KNOCKED_DOWN' ? (
              // Fists down in defeat
              <>
                <circle cx="55" cy="180" r="14" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />
                <circle cx="145" cy="180" r="14" fill="#ef4444" stroke="#991b1b" strokeWidth="2" />
              </>
            ) : (
              // Fists held high in protective guard
              <>
                <motion.circle
                  animate={{
                    y: opponent.bloqueando ? -15 : 0,
                    x: opponent.bloqueando ? 25 : 0,
                  }}
                  cx="70"
                  cy="95"
                  r="16"
                  fill="#7f1d1d"
                  stroke="#ef4444"
                  strokeWidth="2"
                />
                <motion.circle
                  animate={{
                    y: opponent.bloqueando ? -15 : 0,
                    x: opponent.bloqueando ? -25 : 0,
                  }}
                  cx="130"
                  cy="95"
                  r="16"
                  fill="#7f1d1d"
                  stroke="#ef4444"
                  strokeWidth="2"
                />
              </>
            )}
          </svg>

          {/* Telegraph progress bar at bottom of target */}
          {opponent.actionState === 'PREPARING_PUNCH' && (
            <div className="absolute -bottom-4 w-28 bg-zinc-900 border border-zinc-800 h-2.5 rounded-full overflow-hidden flex">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${opponent.targetPunchProgress}%` }}
                className="bg-red-500 h-full"
              />
            </div>
          )}

          {/* Staggered hit stars / sparks */}
          <AnimatePresence>
            {opponent.actionState === 'HIT' && (
              <motion.div
                initial={{ scale: 0.2, opacity: 0 }}
                animate={{ scale: 1.2, opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 flex items-center justify-center pointer-events-none"
              >
                <div className="relative">
                  <Sparkles className="w-16 h-16 text-yellow-400 absolute -top-8 -left-8 animate-spin" />
                  <div className="w-10 h-10 border-4 border-yellow-500 rounded-full absolute -top-5 -left-5 animate-ping"></div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* BOTTOM ACTION RAIL - Show's details of what buttons/gestures are available */}
      <div className="relative z-10 flex flex-col gap-3 shrink-0" id="painel-controle-baixo">
        {/* On-screen Combat Buttons for mouse click & mobile presentation */}
        <div className="flex gap-2 w-full justify-center text-xs">
          {matchState === 'FIGHTING' ? (
            <>
              {/* Defense blocking buttons */}
              <button
                onMouseDown={() => {
                  setPlayerStats(prev => ({ ...prev, bloqueando: true }));
                  onAddLog('INTERFACE', `Guarda ativada pelo clique na interface (defend()).`, `player.defend();`);
                }}
                onMouseUp={() => {
                  setPlayerStats(prev => ({ ...prev, bloqueando: false }));
                  onAddLog('ENCAPSULATION', `Bloqueio desativado (setBloqueando(false)).`, `player.setBloqueando(false);`);
                }}
                onTouchStart={() => setPlayerStats(prev => ({ ...prev, bloqueando: true }))}
                onTouchEnd={() => setPlayerStats(prev => ({ ...prev, bloqueando: false }))}
                className="px-3 py-2 bg-blue-900/90 active:bg-blue-800 text-zinc-100 rounded-lg border border-blue-700/60 transition-all font-medium flex items-center justify-center gap-1 select-none cursor-pointer grow"
                id="btn-on-block"
              >
                <Shield className="w-3.5 h-3.5 text-blue-300" />
                Segurar Bloqueio
              </button>

              {/* Punch JAB */}
              <button
                onClick={() => playerPunch('JAB')}
                className="px-3 py-2 bg-zinc-900 active:bg-zinc-800 text-amber-500 rounded-lg border border-zinc-850 hover:bg-zinc-850 transition-all font-mono font-bold select-none cursor-pointer shrink-0"
                id="btn-on-jab"
              >
                JAB (J)
              </button>

              {/* Punch CROSS */}
              <button
                onClick={() => playerPunch('CROSS')}
                className="px-3 py-2 bg-zinc-900 active:bg-zinc-800 text-amber-500 rounded-lg border border-zinc-850 hover:bg-zinc-850 transition-all font-mono font-bold select-none cursor-pointer shrink-0"
                id="btn-on-cross"
              >
                CROSS (K)
              </button>

              {/* Pitch Hook Heavy */}
              <button
                onClick={() => playerPunch('HOOK')}
                className="px-3 py-2 bg-amber-500 active:bg-amber-400 text-zinc-950 rounded-lg border border-amber-600 transition-all font-mono font-bold select-none cursor-pointer shrink-0"
                id="btn-on-hook"
              >
                HOOK (L)
              </button>
            </>
          ) : (
            <div className="text-zinc-500 text-xs text-center italic py-2 font-mono">
              Inicie um combate para ativar o painel de boxe e responder dinamicamente!
            </div>
          )}
        </div>

        {/* Dynamic Fist Hands (Player Representation in 1st Person) */}
        {matchState === 'FIGHTING' && (
          <div className="absolute bottom-6 inset-x-0 h-2 px-12 pointer-events-none flex justify-between z-10">
            {/* Left Fist Arm (Slide punch up on JAB) */}
            <motion.div
              animate={{
                y: punchAnim === 'LEFT' ? -180 : playerStats.bloqueando ? -64 : 0,
                x: playerStats.bloqueando ? 60 : 0,
                scale: punchAnim === 'LEFT' ? 1.6 : playerStats.bloqueando ? 1.1 : 1.0,
              }}
              transition={{ type: 'spring', stiffness: 220, damping: 15 }}
              className="relative w-22 h-44 bg-zinc-800 rounded-t-full flex items-start justify-center border-t border-x border-zinc-700 shadow-2xl overflow-visible"
              style={{ originY: 1 }}
            >
              {/* Glove portion */}
              <div className="w-24 h-24 bg-red-600 border border-red-500 rounded-full -mt-8 flex items-center justify-center">
                {/* Shield Icon when blocking */}
                {playerStats.bloqueando && <ShieldCheck className="w-8 h-8 text-blue-300 animate-pulse" />}
              </div>
            </motion.div>

            {/* Right Fist Arm (Slide punch up on CROSS) */}
            <motion.div
              animate={{
                y: punchAnim === 'RIGHT' ? -180 : punchAnim === 'SPECIAL' ? -220 : playerStats.bloqueando ? -64 : 0,
                x: playerStats.bloqueando ? -60 : 0,
                scale: punchAnim === 'RIGHT' || punchAnim === 'SPECIAL' ? 1.6 : playerStats.bloqueando ? 1.1 : 1.0,
              }}
              transition={{ type: 'spring', stiffness: 220, damping: 15 }}
              className="relative w-22 h-44 bg-zinc-800 rounded-t-full flex items-start justify-center border-t border-x border-zinc-700 shadow-2xl overflow-visible"
              style={{ originY: 1 }}
            >
              {/* Glove portion */}
              <div className={`w-24 h-24 ${punchAnim === 'SPECIAL' ? 'bg-amber-500 border-amber-400' : 'bg-red-600 border-red-500'} border rounded-full -mt-8 flex items-center justify-center`}>
                {/* Sparkles when Hook special hits or active */}
                {punchAnim === 'SPECIAL' && <Sparkles className="w-8 h-8 text-zinc-950 animate-ping" />}
                {playerStats.bloqueando && <ShieldCheck className="w-8 h-8 text-blue-300 animate-pulse" />}
              </div>
            </motion.div>
          </div>
        )}

        {/* Header HUD Base Indicators */}
        <div className="flex justify-between items-center bg-zinc-900/60 border border-zinc-850/60 px-4 py-2 rounded-xl text-[11px] font-mono">
          <div className="flex gap-4">
            <span className="text-zinc-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse"></span>
              Esquivar: A / D {playerStats.esquiva !== 'NONE' && <span className="font-bold text-amber-500">[{playerStats.esquiva}]</span>}
            </span>
            <span className="text-zinc-400 flex items-center gap-1 max-sm:hidden">
              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
              Garda: Segurar S
            </span>
          </div>

          <div className="flex gap-3">
            {/* Sound Toggle */}
            <button
              onClick={() => {
                setPresentsMuted(!presentsMuted);
                triggerSound(() => playBeepSound(400, 0.1));
              }}
              className="text-zinc-400 hover:text-zinc-200 transition-all flex items-center gap-1 cursor-pointer"
              id="sound-toggle-btn"
            >
              <Volume2 className={`w-3.5 h-3.5 ${presentsMuted ? 'text-zinc-650 line-through' : 'text-amber-500'}`} />
              <span>{presentsMuted ? 'Mudo' : 'Som'}</span>
            </button>
            
            {matchState !== 'MENU' && (
              <button
                onClick={restartAll}
                className="text-red-500 text-[10px] font-mono hover:underline cursor-pointer"
                id="abort-fight-btn"
              >
                Desistir!
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
