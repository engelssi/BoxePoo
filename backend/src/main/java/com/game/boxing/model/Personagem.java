package com.game.boxing.model;

public abstract class Personagem implements Fighter {
    private String nome;
    private double vida;
    private double stamina;
    private boolean bloqueando;
    private Luvas luvas;

    public Personagem(String nome) {
        this.nome = nome;
        this.vida = 100.0;
        this.stamina = 100.0;
        this.bloqueando = false;
        this.luvas = new Luvas();
    }

    public Personagem(String nome, Luvas luvas) {
        this.nome = nome;
        this.vida = 100.0;
        this.stamina = 100.0;
        this.bloqueando = false;
        this.luvas = luvas;
    }

    public String getNome() { return nome; }
    public double getVida() { return vida; }
    public void setVida(double vida) {
        if (vida < 0) this.vida = 0;
        else if (vida > 100) this.vida = 100;
        else this.vida = vida;
    }
    public double getStamina() { return stamina; }
    public void setStamina(double stamina) {
        if (stamina < 0) this.stamina = 0;
        else if (stamina > 100) this.stamina = 100;
        else this.stamina = stamina;
    }
    public boolean isBloqueando() { return bloqueando; }
    public void setBloqueando(boolean bloqueando) { this.bloqueando = bloqueando; }
    public Luvas getLuvas() { return luvas; }
    public void setLuvas(Luvas luvas) { this.luvas = luvas; }

    @Override
    public void defend() { this.bloqueando = true; }

    @Override
    public boolean isKnockedDown() { return this.vida <= 0; }
}