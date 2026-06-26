package com.game.boxing.model;

public class Luvas {
    private String modelo;
    private double bonusAtaque;

    public Luvas() {
        this.modelo = "Luvas Padrão Recruta";
        this.bonusAtaque = 1.0;
    }

    public Luvas(String modelo, double bonusAtaque) {
        this.modelo = modelo;
        this.bonusAtaque = bonusAtaque;
    }

    public String getModelo() { return modelo; }
    public void setModelo(String modelo) { this.modelo = modelo; }
    public double getBonusAtaque() { return bonusAtaque; }
    public void setBonusAtaque(double bonusAtaque) {
        if (bonusAtaque >= 1.0 && bonusAtaque <= 3.0) {
            this.bonusAtaque = bonusAtaque;
        }
    }
}