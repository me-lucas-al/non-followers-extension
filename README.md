# Quem não me segue de volta

Extensão do Chrome que mostra quem você segue no Instagram e não te segue de volta, com um botão para deixar de seguir cada conta.

> **Aviso:** projeto pessoal, sem relação com o Instagram ou a Meta. Ele usa a API interna do site, e ações automatizadas vão contra os Termos de Uso do Instagram. Isso pode levar a bloqueio temporário ou permanente da conta. Use por sua conta e risco.

## Instalar

Guia completo, com atualização, desinstalação e problemas comuns: [INSTALACAO.md](INSTALACAO.md).

1. Abra `chrome://extensions`.
2. Ative o **Modo do desenvolvedor** (canto superior direito).
3. Clique em **Carregar sem compactação** e escolha esta pasta.
4. Fixe a extensão na barra do Chrome (ícone de quebra-cabeça).

## Usar

1. Entre no Instagram em `https://www.instagram.com` com sua conta.
2. Clique no ícone da extensão: um painel abre no canto da página.
3. Clique em **Analisar** e espere carregar as listas.
4. Em cada conta, **Deixar de seguir** coloca o unfollow na fila.

Clicar no ícone de novo esconde ou mostra o painel.

## Como protege sua conta

- Antes de cada unfollow, a extensão procura a conta na sua lista de seguidores. Se ela te segue, nada é feito e o botão mostra "Te segue, mantido".
- Se a busca não der resposta certa, o unfollow não acontece e o botão mostra "Não confirmado, mantido".
- Os unfollows saem um por vez, com 12 segundos entre eles.
- Se o Instagram limitar as requisições (erro 429) ou a sessão expirar, a fila pausa por 10 minutos e os pedidos pendentes são cancelados.
- Se o Instagram bloquear a ação na sua conta (`feedback_required`, `spam`, `checkpoint`), a fila pausa por 2 horas.
- A leitura das listas repete automaticamente com espera crescente quando o Instagram pede para ir mais devagar.
- Respostas fora do formato esperado interrompem a análise em vez de gerar uma lista errada.

## Cuidados

- A extensão usa a API interna do site do Instagram com a sua sessão logada. Nada sai do seu navegador.
- O Instagram limita ações em massa. Mesmo com a fila, prefira poucas dezenas de unfollows por hora.
- A API interna pode mudar sem aviso e quebrar a extensão.

## Testes

Testes de unidade, sem navegador:

```bash
npm test
```

Teste ponta a ponta: carrega a extensão de verdade num Chromium de teste e responde às chamadas com um Instagram falso (`tests/e2e/fakes/fake-instagram.js`). Qualquer outro endereço é bloqueado, então nada chega ao Instagram real.

```bash
npx playwright install chromium
npm run test:e2e
```

O clique no ícone é disparado no listener real do service worker (`chrome.action.onClicked`). A cópia da extensão usada no teste recebe duas mudanças, só nela:
- permissão de acesso a `www.instagram.com`, que substitui o `activeTab` de um clique físico;
- painel com Shadow DOM aberto, para os seletores do Playwright o encontrarem.

## Publicação na Chrome Web Store

- `npm run package`: gera o ZIP para enviar à loja, em `dist/`.
- `npm run store:screenshots`: gera as capturas de tela 1280×800 em `store/screenshots/`.
- Textos da ficha, justificativas de permissões e respostas de privacidade: [store/ficha-da-loja.md](store/ficha-da-loja.md).
- Política de privacidade: [PRIVACIDADE.md](PRIVACIDADE.md).
