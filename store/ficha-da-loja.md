# Ficha da Chrome Web Store

Textos e respostas prontos para preencher o painel do desenvolvedor da Chrome Web Store.

## Pacote

Gere o ZIP com:

```bash
npm run package
```

O arquivo sai em `dist/non-followers-extension-<versão>.zip` e contém só `manifest.json`, `src/` e `icons/`. A cada envio novo, aumente o campo `version` do `manifest.json`.

## Ficha da loja

**Nome:** Quem não me segue de volta

**Resumo (até 132 caracteres):**
Mostra quem você segue no Instagram e não te segue de volta, com botão para deixar de seguir.

**Descrição:**

Descubra quem você segue no Instagram e não te segue de volta, direto no site do Instagram.

Como usar:
1. Entre na sua conta em instagram.com.
2. Clique no ícone da extensão.
3. Clique em "Analisar" e veja a lista.
4. Se quiser, clique em "Deixar de seguir" em cada conta.

Proteções para sua conta:
• Antes de cada unfollow, a extensão confere de novo se a conta te segue. Se seguir, nada é feito.
• Os unfollows saem um por vez, com intervalo entre eles.
• Se o Instagram limitar as ações, a fila pausa sozinha.

Privacidade: a extensão só conversa com o Instagram/Meta (a API do site e as imagens de perfil). Ela não guarda nem envia seus dados para o desenvolvedor ou para terceiros.

Aviso: projeto independente, sem relação com o Instagram ou a Meta. Ações automatizadas podem ir contra os Termos de Uso do Instagram e levar a bloqueio da conta. Use por sua conta e risco.

**Categoria:** Redes sociais e comunicação

**Idioma:** Português (Brasil)

**Ícone da loja (128×128):** `icons/icon128.png`

**Capturas de tela (1280×800):** `store/screenshots/1-lista.png` e `store/screenshots/2-deixar-de-seguir.png`. Para gerar de novo: `npm run store:screenshots`.

## Práticas de privacidade

**Finalidade única:**
Mostrar quem o usuário segue no Instagram e não o segue de volta, e permitir deixar de seguir essas contas.

**Justificativa da permissão `activeTab`:**
Quando o usuário clica no ícone, a extensão usa o acesso temporário à aba para conferir se o endereço é do Instagram e para injetar o painel nessa aba. Sem o clique, a extensão não acessa nenhuma aba.

**Justificativa da permissão `scripting`:**
Injeta o painel da extensão na aba do Instagram em que o usuário clicou no ícone.

**Código remoto:** Não. Todo o código está no pacote.

**Uso de dados (marcar):**
- Informações de identificação pessoal: nome de usuário, nome e foto de perfil das contas nas listas, mostrados só no painel.
- Informações de autenticação: os cookies `ds_user_id` e `csrftoken`, o token `www-claim-v2` do `sessionStorage` e os tokens de página `fb_dtsg` e `rollout_hash` do HTML do Instagram, lidos para identificar a conta e enviados só ao Instagram para autorizar as ações.
- Conteúdo do site: as listas de seguidores e de quem o usuário segue.

**Declarações (marcar as três):**
- Não vendo nem transfiro dados de usuários a terceiros, exceto nos casos de uso aprovados.
- Não uso nem transfiro dados de usuários para fins não relacionados à finalidade única do item.
- Não uso nem transfiro dados de usuários para determinar a capacidade de crédito ou para fins de empréstimo.

**E-mail de contato:** o e-mail cadastrado na conta de desenvolvedor da Chrome Web Store.

**URL da política de privacidade:**
https://github.com/me-lucas-al/non-followers-extension/blob/main/PRIVACIDADE.md
