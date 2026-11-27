function obterPropriedadeObrigatoria(chave) {
  const valor = PropertiesService.getScriptProperties().getProperty(chave);
  if (!valor) {
    throw new Error(`Propriedade "${chave}" não configurada em Propriedades do script.`);
  }
  return valor;
}

function enviarEmailComIA() {
  const apiKey = obterPropriedadeObrigatoria("GEMINI_API_KEY");
  const destinatario = obterPropriedadeObrigatoria("DESTINATARIO_EMAIL");
  const assunto = "Bom dia Esposa! ☀️ Uma mensagem especial para você hoje";

  const prompt =
    "Escreva UMA ÚNICA mensagem de bom dia curta (máximo 2 parágrafos) com um tom amigável, acolhedor e motivacional. " +
    "Obrigatório: Comece a mensagem obrigatoriamente com 'Bom dia, Amor!', 'Bom dia, Vida!' ou 'Bom dia, Esposa!'. " +
    "Varie o estilo a cada dia de forma natural, escolhendo aleatoriamente uma das seguintes inspirações para misturar no texto: " +
    "1) Reflexão bíblica (com versículo inspirador); " +
    "2) Mensagem de positividade e foco; " +
    "3) Uma referência sutil e inspiradora a séries/animes como Chaves, Chapolin Colorado, Naruto, Frieren ou Entregas da Bruxa Kiki. " +
    "Atenção: Retorne APENAS o texto pronto do e-mail, sempre com 2 paragrafos de mais ou menos 50 palavras cada, sem introduções, sem explicações, sem marcadores e sem listar opções.";

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`;

  const payload = {
    contents: [
      {
        parts: [{ text: prompt }]
      }
    ]
  };

  const options = {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };

  let sucesso = false;
  let tentativas = 0;
  const maxTentativas = 5;
  let mensagemGerada = "";

  while (!sucesso && tentativas < maxTentativas) {
    tentativas++;
    try {
      const response = UrlFetchApp.fetch(url, options);
      const codigoHttp = response.getResponseCode();
      const respostaTexto = response.getContentText();

      if (codigoHttp === 200) {
        const data = JSON.parse(respostaTexto);
        const texto = data.candidates?.[0]?.content?.parts?.[0]?.text;

        if (texto) {
          mensagemGerada = texto.trim();
          sucesso = true;
        } else {
          Logger.log("Formato de resposta inesperado: " + respostaTexto);
          break;
        }
      } else {
        Logger.log(`Tentativa ${tentativas} falhou com código ${codigoHttp}: ${respostaTexto}`);
        if (codigoHttp === 503 && tentativas < maxTentativas) {
          Utilities.sleep(10000);
        } else {
          break;
        }
      }
    } catch (error) {
      Logger.log(`Erro na tentativa ${tentativas}: ${error.toString()}`);
      if (tentativas < maxTentativas) {
        Utilities.sleep(10000);
      }
    }
  }

  if (sucesso) {
    try {
      GmailApp.sendEmail(destinatario, assunto, mensagemGerada);
      Logger.log("E-mail enviado com sucesso!");
    } catch (emailError) {
      Logger.log(`Erro ao enviar o e-mail pelo Gmail: ${emailError.toString()}`);
    }
  } else {
    Logger.log(`Não foi possível gerar a mensagem após ${maxTentativas} tentativas devido à alta demanda.`);
  }
}