package com.game.boxing.model;

public class PlayerBoxer extends Personagem {

    public PlayerBoxer(String nome) {
        super(nome);
    }

    public PlayerBoxer(String nome, Luvas luvas) {
        super(nome, luvas);
    }

    @Override
    public void punch(Fighter target) {
        this.punch(target, PunchType.JAB);
    }

    @Override
    public void punch(Fighter target, PunchType type) {
        if (this.getStamina() < 15.0) {
            System.out.println(this.getNome() + " está sem oxigênio para golpear!");
            return;
        }
        double staminaGasta = type == PunchType.JAB ? 12 : (type == PunchType.CROSS ? 20 : 30);
        this.setStamina(this.getStamina() - staminaGasta);
        double danoCalculado = type.getBasePower() * this.getLuvas().getBonusAtaque();
        System.out.println(this.getNome() + " desfere um " + type.name() + " com poder " + danoCalculado);
        target.takeDamage(danoCalculado);
    }

    @Override
    public void takeDamage(double rawDamage) {
        double danoSegurado = rawDamage;
        if (this.isBloqueando()) {
            danoSegurado = rawDamage * 0.2;
            System.out.println(this.getNome() + " bloqueia o golpe! Dano reduzido para: " + danoSegurado);
            this.setBloqueando(false);
        } else {
            System.out.println(this.getNome() + " recebe um direto limpo! Dano: " + danoSegurado);
        }
        this.setVida(this.getVida() - danoSegurado);
    }
}