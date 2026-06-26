package com.game.boxing.service;

import com.game.boxing.model.*;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
public class BoxingService {
    private Map<String, Partida> sessoes = new HashMap<>();

    public GameState iniciarJogo(String sessionId, String opponentType) {
        Luvas luvasJogador = new Luvas("Luvas Avançadas de Carbono", 1.5);
        PlayerBoxer jogador = new PlayerBoxer("Jogador", luvasJogador);

        CpuBoxer cpu;
        if ("POPO".equals(opponentType)) {
            cpu = new CpuBoxer("Acelino Popó Freitas", new Luvas("Luvas de Liga Mítica", 1.8), 6.0);
        } else if ("TYSON".equals(opponentType)) {
            cpu = new CpuBoxer("Iron Mike Tyson", new Luvas("Luvas Destruidoras de Aço", 2.2), 10.0);
        } else {
            cpu = new CpuBoxer("Kleber Bambam", new Luvas("Luvas Básicas de Treino", 1.0), 3.0);
        }

        Partida partida = new Partida(jogador, cpu);
        sessoes.put(sessionId, partida);

        GameState state = new GameState();
        state.setPlayer(jogador);
        state.setOpponent(cpu);
        state.setMensagem("Round 1 - Fight!");
        return state;
    }

    public GameState processarAcao(String sessionId, String acao, String punchType) {
        Partida partida = sessoes.get(sessionId);
        if (partida == null) {
            // Se não encontrar sessão, cria uma nova com BAMBAM
            partida = new Partida(
                new PlayerBoxer("Jogador", new Luvas("Luvas Avançadas de Carbono", 1.5)),
                new CpuBoxer("Kleber Bambam", new Luvas("Luvas Básicas de Treino", 1.0), 3.0)
            );
            sessoes.put(sessionId, partida);
        }

        PlayerBoxer jogador = partida.getJogador();
        CpuBoxer cpu = partida.getOponente();
        GameState state = new GameState();
        state.setPlayer(jogador);
        state.setOpponent(cpu);
        state.setRound(partida.getRoundAtual());

        if (!jogador.isKnockedDown() && !cpu.isKnockedDown()) {
            switch (acao.toUpperCase()) {
                case "PUNCH":
                    try {
                        PunchType pt = PunchType.valueOf(punchType != null ? punchType : "JAB");
                        jogador.punch(cpu, pt);
                        state.setMensagem("Você desferiu um " + pt.name() + "!");
                    } catch (IllegalArgumentException e) {
                        state.setMensagem("Tipo de golpe inválido!");
                    }
                    break;
                case "DEFEND":
                    jogador.defend();
                    state.setMensagem("Guarda levantada!");
                    break;
                case "CPU_PUNCH":
                    try {
                        PunchType cpt = PunchType.valueOf(punchType != null ? punchType : "CROSS");
                        cpu.punch(jogador, cpt);
                        state.setMensagem(cpu.getNome() + " acertou um " + cpt.name() + "!");
                    } catch (IllegalArgumentException e) {
                        state.setMensagem("Tipo de golpe da CPU inválido!");
                    }
                    break;
            }
        }

        if (cpu.isKnockedDown()) {
            state.setEmAndamento(false);
            state.setMensagem("Vitória por KO! " + cpu.getNome() + " foi derrotado!");
            partida.registrarVitoriaDeRound(partida.getRoundAtual(), 1);
        } else if (jogador.isKnockedDown()) {
            state.setEmAndamento(false);
            state.setMensagem("Derrota por KO! Você foi nocauteado por " + cpu.getNome());
            partida.registrarVitoriaDeRound(partida.getRoundAtual(), 2);
        }

        return state;
    }

    public GameState resetar(String sessionId) {
        sessoes.remove(sessionId);
        return iniciarJogo(sessionId, "BAMBAM");
    }
}