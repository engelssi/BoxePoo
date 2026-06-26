package com.game.boxing.model;

public interface Fighter {
    void punch(Fighter target);
    void punch(Fighter target, PunchType type);
    void defend();
    void takeDamage(double rawDamage);
    boolean isKnockedDown();
}