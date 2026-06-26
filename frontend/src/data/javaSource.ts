export interface JavaFile {
  filename: string;
  description: string;
  code: string;
  conceptHighlights: string[];
}

export const javaSourceFiles: JavaFile[] = [
  {
    filename: 'Fighter.java',
    description: 'Interface essencial que declara as ações de combate. (Conceito: Interface)',
    conceptHighlights: ['Interface (Contrato de comportamento)', 'Métodos abstratos implícitos'],
    code: `package jogo.boxe;

/**
 * REQUISITO: Interface (Pontuação: 2.0)
 * Define o contrato de comportamento obrigatório para qualquer lutador participando do combate.
 */
public interface Fighter {
    // Métodos abstratos que as classes filhas obrigatoriamente devem implementar
    void punch(Fighter target);
    void punch(Fighter target, PunchType type); // Exemplo de assinatura para Sobrecarga posterior
    void defend();
    void takeDamage(double rawDamage);
    boolean isKnockedDown();
}`
  },
  {
    filename: 'PunchType.java',
    description: 'Enumera os tipos de golpes disponíveis para sobrecarga.',
    conceptHighlights: ['Enumerações', 'Organização de constantes de golpe'],
    code: `package jogo.boxe;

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

    public double getBasePower() {
        return basePower;
    }

    public String getDescricao() {
        return descricao;
    }
}`
  },
  {
    filename: 'Luvas.java',
    description: 'Classe que representa as luvas utilizadas por um lutador. (Conceito: Composição)',
    conceptHighlights: ['Composição/Agregação (Luva pertence ao lutador)', 'Encapsulamento completo'],
    code: `package jogo.boxe;

/**
 * REQUISITO ADICIONAL OPTATIVA: Composição ou Agregação (Pontuação: 0.5)
 * Um Lutador possui (TEM-UM) modificador de Luvas. 
 * Se o objeto Luva for destruído ou alterado, afeta os status de dano final.
 */
public class Luvas {
    private String modelo;
    private double bonusAtaque;

    // REQUISITO: Construtores (Pontuação: 2.0)
    public Luvas() {
        this.modelo = "Luvas Padrão Recruta";
        this.bonusAtaque = 1.0; // Multiplicador base
    }

    public Luvas(String modelo, double bonusAtaque) {
        this.modelo = modelo;
        this.bonusAtaque = bonusAtaque;
    }

    // REQUISITO: Encapsulamento (Pontuação: 2.0)
    public String getModelo() {
        return this.modelo;
    }

    public void setModelo(String modelo) {
        this.modelo = modelo;
    }

    public double getBonusAtaque() {
        return this.bonusAtaque;
    }

    public void setBonusAtaque(double bonusAtaque) {
        if (bonusAtaque >= 1.0 && bonusAtaque <= 3.0) {
            this.bonusAtaque = bonusAtaque;
        }
    }
}`
  },
  {
    filename: 'Personagem.java',
    description: 'Classe moldura abstrata que unifica atributos físicos e comportamento comum. (Conceito: Classe Abstrata, Encapsulamento)',
    conceptHighlights: ['Classe Abstrata (Não pode ser instanciada diretamente)', 'Encapsulamento (private + getters/setters)', 'Múltiplos Construtores'],
    code: `package jogo.boxe;

/**
 * REQUISITO: Classe Abstrata (Pontuação: 2.0)
 * Representa um molde genérico de lutador. Não pode ser inicializado diretamente (new Personagem() é inválido).
 * Implementa a interface Fighter.
 */
public abstract class Personagem implements Fighter {
    // REQUISITO: Encapsulamento (Pontuação: 2.0)
    // Atributos privados protegidos contra acesso externo maligno
    private String nome;
    private double vida;
    private double stamina;
    private boolean bloqueando;
    
    // REQUISITO: Composição (O lutador possui um objeto Luvas de forma integrada)
    private Luvas luvas;

    // REQUISITO: Construtor (Sobrecarga de Construtor)
    public Personagem(String nome) {
        this.nome = nome;
        this.vida = 100.0;
        this.stamina = 100.0;
        this.bloqueando = false;
        this.luvas = new Luvas(); // Composição padrão
    }

    public Personagem(String nome, Luvas luvas) {
        this.nome = nome;
        this.vida = 100.0;
        this.stamina = 100.0;
        this.bloqueando = false;
        this.luvas = luvas; // Composição com injecção customizada
    }

    // Getters e Setters controlados (Essencial no Encapsulamento)
    public String getNome() {
        return nome;
    }

    public double getVida() {
        return vida;
    }

    public void setVida(double vida) {
        // Validação de limites garante a integridade dos dados internos
        if (vida < 0) {
            this.vida = 0;
        } else if (vida > 100) {
            this.vida = 100;
        } else {
            this.vida = vida;
        }
    }

    public double getStamina() {
        return stamina;
    }

    public void setStamina(double stamina) {
        if (stamina < 0) this.stamina = 0;
        else if (stamina > 100) this.stamina = 100;
        else this.stamina = stamina;
    }

    public boolean isBloqueando() {
        return bloqueando;
    }

    public void setBloqueando(boolean bloqueando) {
        this.bloqueando = bloqueando;
    }

    public Luvas getLuvas() {
        return luvas;
    }

    public void setLuvas(Luvas luvas) {
        this.luvas = luvas;
    }

    // Comportamento comum
    @Override
    public void defend() {
        this.bloqueando = true;
    }

    @Override
    public boolean isKnockedDown() {
        return this.vida <= 0;
    }
}`
  },
  {
    filename: 'PlayerBoxer.java',
    description: 'Classe específica do jogador que estende Personagem. Implementa Sobrecarga e Sobreposição.',
    conceptHighlights: ['Herança (extends Personagem)', 'Sobrecarga de Métodos (punch)', 'Sobreposição de Métodos (takeDamage)'],
    code: `package jogo.boxe;

/**
 * Classe concreta que estende o Personagem abstrato.
 */
public class PlayerBoxer extends Personagem {

    public PlayerBoxer(String nome) {
        super(nome);
    }

    public PlayerBoxer(String nome, Luvas luvas) {
        super(nome, luvas);
    }

    // REQUISITO: Sobrecarga (Métodos com mesma assinatura, mas parâmetros diferentes) (Pontuação: 1.0)
    @Override
    public void punch(Fighter target) {
        // Invoca o soco simples por padrão usando JAB
        this.punch(target, PunchType.JAB);
    }

    // REQUISITO: Sobrecarga em Ação
    @Override
    public void punch(Fighter target, PunchType type) {
        if (this.getStamina() < 15.0) {
            System.out.println(this.getNome() + " está sem oxigênio para golpear!");
            return;
        }
        
        // Consome stamina proporcional e golpeia
        double staminaGasta = type == PunchType.JAB ? 12 : (type == PunchType.CROSS ? 20 : 30);
        this.setStamina(this.getStamina() - staminaGasta);

        double danoCalculado = type.getBasePower() * this.getLuvas().getBonusAtaque();
        System.out.println(this.getNome() + " desfere um " + type.name() + " com poder " + danoCalculado);
        
        target.takeDamage(danoCalculado);
    }

    // REQUISITO: Sobreposição / Polimorfismo (Override de takeDamage) (Pontuação: 1.0)
    // Redefine como o dano é absorvido pelas regras particulares do Jogador
    @Override
    public void takeDamage(double rawDamage) {
        double danoSegurado = rawDamage;
        if (this.isBloqueando()) {
            danoSegurado = rawDamage * 0.2; // Reduz em 80% usando a defesa
            System.out.println(this.getNome() + " bloqueia o golpe excelente! Dano reduzido para: " + danoSegurado);
            this.setBloqueando(false); // Reseta a guarda
        } else {
            System.out.println(this.getNome() + " recebe um direto limpo! Dano integral: " + danoSegurado);
        }
        
        this.setVida(this.getVida() - danoSegurado);
    }
}`
  },
  {
    filename: 'CpuBoxer.java',
    description: 'Lutador controlado pela inteligência artificial. Mostra sobreposição com comportamento personalizado.',
    conceptHighlights: ['Sobreposição personalizada', 'Dificuldade dinâmica baseada em status'],
    code: `package jogo.boxe;

/**
 * Representa os oponentes do jogo controlados pelo computador.
 */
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
        // IA bate forte por padrão
        this.punch(target, PunchType.CROSS);
    }

    @Override
    public void punch(Fighter target, PunchType type) {
        double dano = type.getBasePower() * this.getLuvas().getBonusAtaque();
        target.takeDamage(dano);
    }

    // REQUISITO: Sobreposição (Pontuação: 1.0)
    // A CPU absorve dano de forma diferente devido sua resistência passiva robótica
    @Override
    public void takeDamage(double rawDamage) {
        double danoTotal = rawDamage - this.resistenciaPassiva;
        if (danoTotal < 2) danoTotal = 2; // Dano mínimo

        if (this.isBloqueando()) {
            danoTotal = danoTotal * 0.3; // Reduz em 70% o impacto
            System.out.println("CPU " + this.getNome() + " bloqueou! Absorveu somente " + danoTotal);
            this.setBloqueando(false);
        } else {
            System.out.println("CPU " + this.getNome() + " foi golpeada! Dano sofrido: " + danoTotal);
        }

        this.setVida(this.getVida() - danoTotal);
    }
}`
  },
  {
    filename: 'Partida.java',
    description: 'Classe coordenadora principal. Gerencia as rodadas, guarda pontuações e executa a simulação. (Conceito: Array)',
    conceptHighlights: ['Arrays para historico de rounds', 'Cooperação de múltiplos objetos de classe'],
    code: `package jogo.boxe;

/**
 * REQUISITO COMPACTADO OPCIONAL: Array (Pontuação: 0.5)
 * Controla os rounds e usa um Array primitivo estático para arquivar pontuações corporativas por round.
 */
public class Partida {
    private PlayerBoxer jogador;
    private CpuBoxer oponente;
    
    // REQUISITO ADICIONAL OPTATIVA: Array (Pontuação: 0.5)
    private int[] pontuacaoDosRounds; // Guarda quem ganhou cada round (1 = Jogador, 2 = CPU, 0 = Empate)
    private int roundAtual;

    public Partida(PlayerBoxer jogador, CpuBoxer oponente) {
        this.jogador = jogador;
        this.oponente = oponente;
        
        // Inicializa o Array primitivo de rounds para acomodar combate de 3 rounds
        this.pontuacaoDosRounds = new int[3]; 
        this.roundAtual = 1;
    }

    public void registrarVitoriaDeRound(int numeroRound, int vencedorId) {
        if (numeroRound >= 1 && numeroRound <= 3) {
            // Arrays em Java começam em index 0 (Conceito de indexaçao de Arrays)
            this.pontuacaoDosRounds[numeroRound - 1] = vencedorId;
            System.out.println("Round " + numeroRound + " vencido pelo Lutador ID: " + vencedorId);
        }
    }

    // Retorna o resumo geral das pontuações usando laço tradicional no array
    public String obterPlacarFinal() {
        int vitoriasJogador = 0;
        int vitoriasCpu = 0;

        // Laço de repetição tradicional sobre o Array
        for (int i = 0; i < pontuacaoDosRounds.length; i++) {
            if (pontuacaoDosRounds[i] == 1) {
                vitoriasJogador++;
            } else if (pontuacaoDosRounds[i] == 2) {
                vitoriasCpu++;
            }
        }

        if (vitoriasJogador > vitoriasCpu) {
            return "Vencedor por Pontos Unânimes: " + jogador.getNome();
        } else if (vitoriasCpu > vitoriasJogador) {
            return "Vencedor por Pontos Unânimes: " + oponente.getNome();
        } else {
            return "Combate empatado na decisão dos Juízes!";
        }
    }

    public int getRoundAtual() {
        return roundAtual;
    }

    public void proximoRound() {
        if (roundAtual < 3) {
            roundAtual++;
            // Regenera stamina dos lutadores via encapsulamento
            jogador.setStamina(100.0);
            oponente.setStamina(100.0);
        }
    }
}`
  },
  {
    filename: 'Main.java',
    description: 'Classe de testes executável que demonstra todos os recursos operando em console local Java.',
    conceptHighlights: ['Ponto de entrada (public static void main)', 'Simulação das chamadas das regras', 'Demonstração prática de POO'],
    code: `package jogo.boxe;

/**
 * REQUISITO: Funcionando (Pontuação: 1.0)
 * Ponto de entrada executável JVM oficial para testar no NetBeans, Eclipse ou VS Code.
 */
public class Main {
    public static void main(String[] args) {
        System.out.println("========== SHIELD BOXING POO SIMULATOR SECURE INITIATION ==========");
        
        // 1. Instanciando agressivamente as Luvas do Campeão (Agregação/Composição)
        Luvas luvasDeOuro = new Luvas("Luvas Profissionais de Couro", 1.8);
        
        // 2. Criando Lutadores através da herança (PlayerBoxer e CpuBoxer que herdam de Personagem)
        PlayerBoxer popo = new PlayerBoxer("Acelino Popó Freitas", luvasDeOuro);
        CpuBoxer bambam = new CpuBoxer("Kleber Bambam", 5.0); // bambam tem 5.0 de resistência passiva

        System.out.println("Lutador 1: " + popo.getNome() + " de nível profissional ativo!");
        System.out.println("Lutador 2 (IA): " + bambam.getNome() + " preparado!");

        // 3. Criando a Partida (Coordenadora com Array de pontuações de rounds)
        Partida duelo = new Partida(popo, bambam);

        System.out.println("\\n--- INICIANDO ROUND 1 ---");
        
        // 4. Testando a Sobrecarga (Overloading) de golpe do Jogador
        System.out.println("[Teste Sobrecarga 1 - Soco Simples padrão (Jab)]");
        popo.punch(bambam); // Executa punch sem segundo argumento

        System.out.println("[Teste Sobrecarga 2 - Soco Pesado específico (Cross)]");
        popo.punch(bambam, PunchType.CROSS); // Executa com especificação de PunchType

        // 5. Testando a Sobrescrita / Sobreposição (Override) na CPU ao tomar danos
        System.out.println("[Status de Vida da CPU Bambam antes: " + bambam.getVida() + "]");
        
        // 6. Testando defesa e danos cruzados
        System.out.println("[CPU se esquiva e entra em postura de guarda]");
        bambam.defend(); 
        popo.punch(bambam, PunchType.HOOK); // Gancho pesado contra guarda reduzida

        System.out.println("[Status de Vida da CPU Bambam pós soco com guarda: " + bambam.getVida() + "]");

        // 7. Simular ataque da CPU e sobreposição de dano do Jogador
        System.out.println("\\n[Ataque da CPU contra o Jogador]");
        popo.defend(); // Jogador levanta a guarda
        bambam.punch(popo, PunchType.CROSS); // Bambam tenta derrubar Popó

        System.out.println("Vida de Popó restante: " + popo.getVida());

        // 8. Registrando progresso do Round no Array primitivo
        duelo.registrarVitoriaDeRound(1, 1); // Round 1 vencido pelo Popó (id: 1)
        duelo.registrarVitoriaDeRound(2, 1); // Round 2 vencido pelo Popó (id: 1)
        duelo.registrarVitoriaDeRound(3, 2); // Round 3 vencido pelo Bambam (id: 2)

        // 9. Extraindo Placar a partir das posições dos Arrays
        System.out.println("\\n============== RESULTADO DO CONSELHO DE JUÍZES ==============");
        System.out.println(duelo.obterPlacarFinal());
        System.out.println("==============================================================");
    }
}`
  },
  {
    filename: 'JavaGameServer.java',
    description: 'Servidor Backend REST real em Java para conectar a interface Web à sua JVM local via requisições HTTP API!',
    conceptHighlights: ['Servidor HTTP nativo do JDK (com.sun.net.httpserver)', 'Manipulação de Endpoints REST', 'Configuração de CORS para Conectividade Web'],
    code: `package java_backend;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.util.HashMap;
import java.util.Map;

/**
 * SERVIDOR BACKEND JAVA AUTOMÁTICO (JDK Padrão)
 * 
 * Cria um servidor REST HTTP na porta 8080 com suporte total a CORS (Cross-Origin Resource Sharing).
 * Permite que a interface do jogo em React faça requisições reais e execute a lógica POO em Java!
 * 
 * Como executar:
 * 1) Compile os arquivos: javac java_backend/*.java
 * 2) Inicie o servidor: java java_backend.JavaGameServer
 */
public class JavaGameServer {

    private static Partida partidaAtiva = null;
    private static final int PORT = 8080;

    public static void main(String[] args) throws IOException {
        HttpServer server = HttpServer.create(new InetSocketAddress(PORT), 0);
        
        // Contextos das rotas das APIs do jogo de boxe
        server.createContext("/api/game/health", new HealthHandler());
        server.createContext("/api/game/start", new StartHandler());
        server.createContext("/api/game/action", new ActionHandler());
        
        server.setExecutor(null); // Executor padrão thread-pooling
        System.out.println("=====================================================================");
        System.out.println("  🥊 SERVIDOR BACKEND BOXING POO INICIADO COM SUCESSO EM JAVA! 🥊");
        System.out.println("  Servidor escutando requisições REST na porta: " + PORT);
        System.out.println("  URL base local: http://localhost:" + PORT);
        System.out.println("=====================================================================");
        System.out.println("  Pressione CTRL+C na janela de comando para interromper.");
        System.out.println("  Conecte seu front-end React ativando o 'Modo Java' nas opções!");
        System.out.println("=====================================================================");
        server.start();
    }

    private static Map<String, String> parseQueryParams(String query) {
        Map<String, String> result = new HashMap<>();
        if (query == null || query.trim().isEmpty()) {
            return result;
        }
        for (String param : query.split("&")) {
            String[] entry = param.split("=");
            if (entry.length > 1) {
                result.put(entry[0], entry[1]);
            } else if (entry.length == 1) {
                result.put(entry[0], "");
            }
        }
        return result;
    }

    private static void sendJsonResponse(HttpExchange exchange, int statusCode, String jsonResponse) throws IOException {
        exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
        exchange.getResponseHeaders().set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
        exchange.getResponseHeaders().set("Access-Control-Allow-Headers", "Content-Type, Authorization");
        exchange.getResponseHeaders().set("Content-Type", "application/json; charset=UTF-8");

        if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
            exchange.sendResponseHeaders(204, -1);
            return;
        }

        byte[] bytes = jsonResponse.getBytes("UTF-8");
        exchange.sendResponseHeaders(statusCode, bytes.length);
        OutputStream os = exchange.getResponseBody();
        os.write(bytes);
        os.close();
    }

    static class HealthHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            String response = "{" +
                "\"status\":\"ok\"," +
                "\"message\":\"Servidor Java POO está rodando e pronto para receber socos!\"," +
                "\"porta\":" + PORT +
            "}";
            sendJsonResponse(exchange, 200, response);
        }
    }

    static class StartHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            Map<String, String> params = parseQueryParams(exchange.getRequestURI().getQuery());
            String opponentKey = params.getOrDefault("opponent", "BAMBAM").toUpperCase();
            
            PlayerBoxer.clearLogs();
            PlayerBoxer.log("[REST START] Iniciando motor de luta no servidor Java.");

            Luvas luvasLiga = new Luvas("Luvas Avançadas de Carbono", 1.5);
            PlayerBoxer player = new PlayerBoxer("Jogador", 100.0, luvasLiga);
            
            CpuBoxer cpu;
            if ("POPO".equals(opponentKey)) {
                cpu = new CpuBoxer("Acelino Popó Freitas", 110.0, 6.0, new Luvas("Luvas de Liga Mítica", 1.8));
            } else if ("TYSON".equals(opponentKey)) {
                cpu = new CpuBoxer("Iron Mike Tyson", 140.0, 10.0, new Luvas("Luvas Destruidoras de Aço", 2.2));
            } else {
                cpu = new CpuBoxer("Kleber Bambam", 90.0, 3.0, new Luvas("Luvas Básicas de Treino", 1.0));
            }

            partidaAtiva = new Partida(player, cpu);
            PlayerBoxer.log("[REST START] Objetos instanciados no Heap do Java. Pronto!");

            String stateJson = getGameStateJson();
            sendJsonResponse(exchange, 201, stateJson);
        }
    }

    static class ActionHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            if (partidaAtiva == null) {
                sendJsonResponse(exchange, 400, "{\"error\":\"Nenhuma partida ativa. Chame /start primeiro.\"}");
                return;
            }

            Map<String, String> params = parseQueryParams(exchange.getRequestURI().getQuery());
            String action = params.getOrDefault("type", "PUNCH").toUpperCase();

            PlayerBoxer.clearLogs();
            PlayerBoxer player = partidaAtiva.getJogador();
            CpuBoxer cpu = partidaAtiva.getOponente();

            if ("PUNCH".equals(action)) {
                String punchTypeStr = params.getOrDefault("punchType", "JAB").toUpperCase();
                PunchType pType = PunchType.valueOf(punchTypeStr);
                
                double staminaCost = pType == PunchType.JAB ? 12 : (pType == PunchType.CROSS ? 20 : 30);
                if (player.getStamina() < staminaCost) {
                    PlayerBoxer.log("[ENCAPSULAMENTO] Sem estamina suficiente em Java.");
                } else {
                    player.punch(cpu, pType);
                }
            } else if ("DEFEND".equals(action)) {
                String statusBloqueando = params.getOrDefault("value", "true");
                player.setBloqueando(statusBloqueando.equals("true"));
                PlayerBoxer.log("[ENCAPSULAMENTO] Guarda modificada para " + player.isBloqueando() + " pelo jogador.");
            } else if ("CPU_PUNCH".equals(action)) {
                String punchTypeStr = params.getOrDefault("punchType", "CROSS").toUpperCase();
                PunchType pType = PunchType.valueOf(punchTypeStr);
                // CPU attacks player
                cpu.punch(player, pType);
            } else if ("REGEN_STAMINA".equals(action)) {
                double rate = player.isBloqueando() ? 8.0 : 25.0;
                player.setStamina(player.getStamina() + rate);
                cpu.setStamina(cpu.getStamina() + 15.0);
            }

            if (cpu.getVida() <= 0) {
                partidaAtiva.registrarVencerRound(partidaAtiva.getRoundAtual(), 1);
            }

            String stateJson = getGameStateJson();
            sendJsonResponse(exchange, 200, stateJson);
        }
    }

    private static String getGameStateJson() {
        if (partidaAtiva == null) {
            return "{}";
        }
        PlayerBoxer p = partidaAtiva.getJogador();
        CpuBoxer c = partidaAtiva.getOponente();

        String rawLogs = PlayerBoxer.getLogs();
        String escapedLogs = rawLogs.replace("\"", "\\\"").replace("\n", "\\n");

        return "{" +
            "\"player\":{" +
                "\"nome\":\"" + p.getNome() + "\"," +
                "\"vida\":" + p.getVida() + "," +
                "\"stamina\":" + p.getStamina() + "," +
                "\"bloqueando\":" + p.isBloqueando() +
            "}," +
            "\"opponent\":{" +
                "\"nome\":\"" + c.getNome() + "\"," +
                "\"vida\":" + c.getVida() + "," +
                "\"bloqueando\":" + c.isBloqueando() +
            "}," +
            "\"round\":" + partidaAtiva.getRoundAtual() + "," +
            "\"traceLogs\":\"" + escapedLogs + "\"" +
        "}";
    }
}
`
  }
];

export function generateFullZipProjectCode(): string {
  return `=== INSTRUÇÕES PARA EXECUTAR O SEU CO-TRABALHO COM BACKEND REAL JAVA ===
1. Crie uma pasta chamada 'java_backend' localmente em seu computador.
2. Salve os arquivos .java dentro dela:
   - java_backend/Fighter.java
   - java_backend/PunchType.java
   - java_backend/Luvas.java
   - java_backend/Personagem.java
   - java_backend/PlayerBoxer.java
   - java_backend/CpuBoxer.java
   - java_backend/Partida.java
   - java_backend/JavaGameServer.java
3. Acesse a pasta raiz onde está a pasta 'java_backend' via terminal e execute:
   javac java_backend/*.java
4. Inicie o servidor Java executando:
   java java_backend.JavaGameServer
5. No jogo rodando no seu navegador, clique em "Ativar Conexão com Servidor Java" para integrar em tempo real!
`;
}
