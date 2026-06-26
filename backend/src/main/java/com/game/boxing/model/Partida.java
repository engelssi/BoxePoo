package com.game.boxing.model;

public class Partida {
    private PlayerBoxer jogador;
    private CpuBoxer oponente;
    private int[] pontuacaoDosRounds;
    private int roundAtual;

    public Partida(PlayerBoxer jogador, CpuBoxer oponente) {
        this.jogador = jogador;
        this.oponente = oponente;
        this.pontuacaoDosRounds = new int[3];
        this.roundAtual = 1;
    }

    public void registrarVitoriaDeRound(int numeroRound, int vencedorId) {
        if (numeroRound >= 1 && numeroRound <= 3) {
            this.pontuacaoDosRounds[numeroRound - 1] = vencedorId;
        }
    }

    public String obterPlacarFinal() {
        int vitoriasJogador = 0;
        int vitoriasCpu = 0;
        for (int i = 0; i < pontuacaoDosRounds.length; i++) {
            if (pontuacaoDosRounds[i] == 1) vitoriasJogador++;
            else if (pontuacaoDosRounds[i] == 2) vitoriasCpu++;
        }
        if (vitoriasJogador > vitoriasCpu) return "Vencedor: " + jogador.getNome();
        else if (vitoriasCpu > vitoriasJogador) return "Vencedor: " + oponente.getNome();
        else return "Empate na decisão dos Juízes!";
    }

    public int getRoundAtual() { return roundAtual; }
    public void proximoRound() {
        if (roundAtual < 3) {
            roundAtual++;
            jogador.setStamina(100.0);
            oponente.setStamina(100.0);
        }
    }
    public PlayerBoxer getJogador() { return jogador; }
    public CpuBoxer getOponente() { return oponente; }
}