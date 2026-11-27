# Automação de Mensagem Matinal com Google Apps Script e Gemini API

Script em Google Apps Script que gera diariamente uma mensagem curta e personalizada com a API do Gemini e envia o texto por e-mail via Gmail, com mecanismo de nova tentativa em falhas temporárias do serviço.

## O que a automação faz

- Envia um prompt estruturado ao endpoint `generateContent` do Gemini pedindo uma única mensagem de até 2 parágrafos (cerca de 50 palavras por parágrafo).
- Varia o repertório da mensagem entre reflexão bíblica com versículo, positividade e foco, ou referências sutis a séries e animes (*Chaves*, *Chapolin Colorado*, *Naruto*, *Frieren* e *O Serviço de Entregas da Kiki*).
- Tenta até 5 vezes em caso de erro `503` ou falha de rede, aguardando 10 segundos (`10000 ms`) entre cada tentativa.
- Envia o e-mail final pelo `GmailApp` apenas quando o texto é retornado com sucesso.

## Tecnologias utilizadas

- **Google Apps Script** (`UrlFetchApp`, `GmailApp`, `Utilities`, `Logger`)
- **Gemini API** (`v1beta/models/gemini-3.5-flash-lite:generateContent`)
- **JavaScript** (ES6+)

## Estrutura do código

- `enviarEmailComIA()`: função principal que monta o payload JSON, executa o loop de tentativas com `UrlFetchApp.fetch()` e dispara `GmailApp.sendEmail()` quando `codigoHttp === 200`.

## Como configurar e executar

1. Acesse [script.google.com](https://script.google.com/) e crie um novo projeto.
2. Cole a função `enviarEmailComIA()` no editor de código (`Código.gs`).
3. Gere uma chave de API no Google AI Studio e substitua o valor de `apiKey` (de preferência carregando via `PropertiesService.getScriptProperties()`).
4. Defina o e-mail de destino em `destinatario` e ajuste o `assunto` se necessário.
5. Execute `enviarEmailComIA()` manualmente uma vez para autorizar as permissões do `UrlFetchApp` e do `GmailApp`.
6. No menu **Acionadores (Triggers)** do Google Apps Script, crie um acionador baseado em tempo (`Baseado em tempo` -> `Timer de dia` -> intervalo desejado) apontando para `enviarEmailComIA`.

## Segurança e observações

- Nunca publique chaves de API reais em repositórios públicos. Use `PropertiesService` para guardar segredos fora do código-fonte.
- O parâmetro `muteHttpExceptions: true` permite inspecionar códigos HTTP como `503` e registrar detalhes no `Logger` antes de encerrar ou tentar novamente.
