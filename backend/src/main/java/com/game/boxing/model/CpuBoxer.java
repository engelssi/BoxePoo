package com.game.boxing.model;

public class CpuBoxer extends Personagem {
    private double resistenciaPassiva;

    public CpuBoxer(String nome, double resistenciaPassiva) {
        super(nome);
        this.resistenciaPassiva = resistenciaPassiva;
    }

    public CpuBoxer(String nome, Luvas luvas, double resistenciaPassiva) {
        super(nome, luvas);
        this.resistenciaPassiva = resistenciaPassiva;
    }

    @Override
    public void punch(Fighter target) {
        this.punch(target, PunchType.CROSS);
    }

    @Override
    public void punch(Fighter target, PunchType type) {
        double dano = type.getBasePower() * this.getLuvas().getBonusAtaque();
        target.takeDamage(dano);
    }

    @Override
    public void takeDamage(double rawDamage) {
        double danoTotal = rawDamage - this.resistenciaPassiva;
        if (danoTotal < 2) danoTotal = 2;
        if (this.isBloqueando()) {
            danoTotal = danoTotal * 0.3;
            System.out.println("CPU " + this.getNome() + " bloqueou! Absorveu: " + danoTotal);
            this.setBloqueando(false);
        } else {
            System.out.println("CPU " + this.getNome() + " foi golpeada! Dano: " + danoTotal);
        }
        this.setVida(this.getVida() - danoTotal);
    }
}