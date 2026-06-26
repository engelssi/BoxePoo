package com.game.boxing.controller;

import com.game.boxing.model.GameState;
import com.game.boxing.service.BoxingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@Controller
@CrossOrigin(origins = "*")
public class GameController {

    @Autowired
    private BoxingService boxingService;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    // REST endpoints for Java Mode connection
    // CORREÇÃO: defaultValue em todos os @RequestParam para evitar MissingServletRequestParameterException
    @GetMapping("/api/game/health")
    @ResponseBody
    public Map<String, Object> health(
            @RequestParam(name = "sessionId", defaultValue = "default") String sessionId) {
        return Map.of("status", "ok", "message", "Servidor Java Boxing POO está rodando!", "porta", 8080, "session", sessionId);
    }

    @GetMapping("/api/game/start")
    @ResponseBody
    public GameState start(
            @RequestParam(name = "sessionId", defaultValue = "default") String sessionId,
            @RequestParam(name = "opponent", defaultValue = "BAMBAM") String opponent) {
        return boxingService.iniciarJogo(sessionId, opponent);
    }

    @GetMapping("/api/game/action")
    @ResponseBody
    public GameState action(
            @RequestParam(name = "sessionId", defaultValue = "default") String sessionId,
            @RequestParam(name = "type", defaultValue = "PUNCH") String type,
            @RequestParam(name = "punchType", defaultValue = "JAB") String punchType) {
        return boxingService.processarAcao(sessionId, type, punchType);
    }

    // WebSocket endpoints
    @MessageMapping("/game/iniciar")
    @SendTo("/topic/game-state")
    public GameState iniciar(@Payload Map<String, String> payload) {
        String sessionId = payload.getOrDefault("sessionId", "default");
        String opponent = payload.getOrDefault("opponent", "BAMBAM");
        return boxingService.iniciarJogo(sessionId, opponent);
    }

    @MessageMapping("/game/acao")
    @SendTo("/topic/game-state")
    public GameState acao(@Payload Map<String, Object> payload) {
        String sessionId = (String) payload.getOrDefault("sessionId", "default");
        String acao = (String) payload.getOrDefault("acao", "");
        String punchType = (String) payload.getOrDefault("punchType", "JAB");
        return boxingService.processarAcao(sessionId, acao, punchType);
    }

    @MessageMapping("/game/reset")
    @SendTo("/topic/game-state")
    public GameState resetar(@Payload Map<String, String> payload) {
        String sessionId = payload.getOrDefault("sessionId", "default");
        return boxingService.resetar(sessionId);
    }
}