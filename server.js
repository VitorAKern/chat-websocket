const { WebSocketServer } = require('ws');
const wss = new WebSocketServer({ port: 8080 });

console.log("🚀 Servidor de Salas WebSocket rodando na porta 8080");

wss.on('connection', (ws) => {
  console.log("👥 Alguém se conectou ao servidor.");

  ws.on('message', (dados) => {
    // Transformamos o texto JSON que veio do cliente em objeto JS
    const comando = JSON.parse(dados.toString());

    // AÇÃO 1: Usuário quer entrar em uma sala
    if (comando.tipo === 'entrar') {
      ws.salaAtual = comando.sala; // "Carimbamos" a conexão com o nome da sala
      console.log(`👤 Usuário entrou na sala: ${ws.salaAtual}`);
      
      ws.send(`Sua mensagem: Você entrou na sala [${ws.salaAtual}]`);
      return;
    }

    // AÇÃO 2: Usuário enviando mensagem para a sala dele
    if (comando.tipo === 'mensagem') {
      const salaDoRemetente = ws.salaAtual;

      if (!salaDoRemetente) {
        ws.send("Erro: Você precisa entrar em uma sala primeiro!");
        return;
      }

      console.log(`💬 Mensagem para a sala [${salaDoRemetente}]: ${comando.texto}`);

      // FILTRO: Enviamos a mensagem APENAS para quem está na mesma sala
      wss.clients.forEach((cliente) => {
        if (cliente.readyState === ws.OPEN && cliente.salaAtual === salaDoRemetente) {
          cliente.send(`[Sala ${salaDoRemetente}]: ${comando.texto}`);
        }
      });
    }
  });

  ws.on('close', () => {
    console.log("❌ Um usuário desconectou.");
  });
});