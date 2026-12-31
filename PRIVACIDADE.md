# Política de privacidade

Última atualização: 30 de dezembro de 2026.

Esta política vale para a extensão do Chrome **Quem não me segue de volta**.

## Resumo

A extensão não coleta, não guarda e não envia seus dados para o desenvolvedor nem para terceiros. Tudo acontece no seu navegador, entre você e o Instagram.

## O que a extensão acessa

Só quando você clica no ícone numa aba de `www.instagram.com`:

- **Dados de sessão do Instagram**: os cookies `ds_user_id` e `csrftoken`, o token `www-claim-v2` do `sessionStorage` da aba e os tokens de página `fb_dtsg` e `rollout_hash` presentes no HTML do Instagram. Servem para saber qual conta está logada e para autorizar as ações que você pede. São lidos na própria página e enviados só ao Instagram, junto com as requisições.
- **Listas de quem você segue e de quem te segue**: nome de usuário, nome e foto de perfil de cada conta. Esses dados pessoais de outras contas vêm do próprio Instagram e servem só para montar a lista de quem não te segue de volta.

## O que a extensão faz com esses dados

- Mostra a lista no painel, dentro da página do Instagram.
- Quando você clica em "Deixar de seguir", envia esse pedido ao Instagram em seu nome.

As listas ficam só na memória da aba e somem quando você fecha ou recarrega a página.

## O que a extensão não faz

- Não envia dados para servidores do desenvolvedor ou de terceiros. A única comunicação externa é com servidores do Instagram/Meta: a API do site e as imagens de perfil, que o navegador baixa dos servidores de imagem da Meta.
- Não guarda dados no computador (nada de `localStorage`, `chrome.storage` ou banco de dados).
- Não usa os dados para publicidade, análise, perfil de usuário ou qualquer outro fim além de mostrar a lista e deixar de seguir quando você pede.
- Não vende nem compartilha dados.
- Não carrega código de fora da extensão.

## Permissões do Chrome

- `activeTab`: dá acesso só à aba em que você clicou no ícone, e só naquele momento. Serve para confirmar que a aba é do Instagram e para abrir o painel nela.
- `scripting`: injeta o painel nessa aba.

## Contato

Responsável: me-lucas-al (https://github.com/me-lucas-al).

Dúvidas ou pedidos: abra uma issue em https://github.com/me-lucas-al/non-followers-extension/issues.
