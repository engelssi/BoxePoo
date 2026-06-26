package com.game.boxing.model;

public class GameState {
    private PlayerBoxer player;
    private CpuBoxer opponent;
    private int round;
    private boolean emAndamento;
    private String mensagem;

    public GameState() {
        this.emAndamento = true;
        this.round = 1;
        this.mensagem = "Combate iniciado!";
    }

    public PlayerBoxer getPlayer() { return player; }
    public void setPlayer(PlayerBoxer player) { this.player = player; }
    public CpuBoxer getOpponent() { return opponent; }
    public void setOpponent(CpuBoxer opponent) { this.opponent = opponent; }
    public int getRound() { return round; }
    public void setRound(int round) { this.round = round; }
    public boolean isEmAndamento() { return emAndamento; }
    public void setEmAndamento(boolean emAndamento) { this.emAndamento = emAndamento; }
    public String getMensagem() { return mensagem; }
    public void setMensagem(String mensagem) { this.mensagem = mensagem; }
}