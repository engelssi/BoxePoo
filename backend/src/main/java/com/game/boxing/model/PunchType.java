package com.game.boxing.model;

public enum PunchType {
    JAB(10.0, "Rápido e leve"),
    CROSS(18.0, "Direto potente"),
    HOOK(25.0, "Gancho devastador");

    private final double basePower;
    private final String descricao;

    PunchType(double basePower, String descricao) {
        this.basePower = basePower;
        this.descricao = descricao;
    }

    public double getBasePower() { return basePower; }
    public String getDescricao() { return descricao; }
}