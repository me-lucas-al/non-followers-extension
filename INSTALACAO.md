# Como instalar a extensão

Guia passo a passo para instalar a extensão **Quem não me segue de volta** no Google Chrome.

## Antes de começar

- Google Chrome instalado no computador (outros navegadores baseados no Chromium, como Edge e Brave, também funcionam, mas os nomes dos menus mudam um pouco).
- Uma conta do Instagram em que você consiga entrar pelo site `https://www.instagram.com`.

## 1. Baixar os arquivos

Escolha uma das opções.

**Com Git:**

```bash
git clone https://github.com/me-lucas-al/non-followers-extension.git
```

**Sem Git:**

1. Abra https://github.com/me-lucas-al/non-followers-extension.
2. Clique em **Code** e depois em **Download ZIP**.
3. Extraia o ZIP numa pasta que você não vá apagar (por exemplo, `Documentos\non-followers-extension`).

O repositório é público: não precisa de conta no GitHub para baixar.

## 2. Carregar a extensão no Chrome

1. Na barra de endereços do Chrome, digite `chrome://extensions` e aperte Enter.
2. No canto superior direito, ative o **Modo do desenvolvedor**.
3. Clique em **Carregar sem compactação**.
4. Escolha a pasta do projeto, a que tem o arquivo `manifest.json` dentro.
5. A extensão aparece na lista com o nome **Quem não me segue de volta**.

## 3. Fixar o ícone na barra

1. Clique no ícone de quebra-cabeça, ao lado da barra de endereços.
2. Clique no alfinete ao lado de **Quem não me segue de volta**.

O ícone colorido com uma pessoa e um sinal de menos fica visível na barra.

## 4. Usar

1. Abra `https://www.instagram.com` e entre na sua conta.
2. Clique no ícone da extensão. Um painel abre no canto superior direito da página.
3. Clique em **Analisar** e espere. Contas com muitos seguidores podem levar alguns minutos.
4. Em cada conta da lista, **Deixar de seguir** coloca o unfollow na fila.

Clicar no ícone de novo esconde ou mostra o painel. Se você clicar no ícone fora do Instagram, ele abre o Instagram numa nova aba.

## O que cada botão mostra

| Texto no botão | O que significa |
| --- | --- |
| Na fila… | O unfollow está esperando a vez (um a cada 12 segundos). |
| Deixou de seguir | Feito. |
| Te segue, mantido | A conta te segue, então nada foi feito. |
| Não confirmado, mantido | Não deu para confirmar se a conta te segue, então nada foi feito. |
| Limite atingido, espere | O Instagram limitou as ações. A fila pausa por 10 minutos. |
| Bloqueado, pausado 2h | O Instagram bloqueou a ação na conta. A fila pausa por 2 horas. |
| Sessão expirada | Entre de novo no Instagram. |
| Erro, tentar de novo | Falha pontual. Pode clicar de novo. |

## Atualizar para uma versão nova

1. Baixe a versão nova (`git pull` na pasta, ou baixe o ZIP de novo e substitua os arquivos).
2. Abra `chrome://extensions`.
3. No cartão da extensão, clique no ícone de recarregar (seta circular).
4. Recarregue a aba do Instagram.

## Desinstalar

1. Abra `chrome://extensions`.
2. No cartão da extensão, clique em **Remover**.

## Problemas comuns

- **Cliquei no ícone e nada aconteceu.** Recarregue a aba do Instagram (F5) e clique de novo. Se aparecer um **!** vermelho no ícone, abra `chrome://extensions`, clique em **Erros** no cartão da extensão e veja a mensagem.
- **"Faça login no Instagram antes de analisar."** Você não está logado em `www.instagram.com` nessa aba.
- **"O Instagram limitou as requisições."** Espere alguns minutos antes de analisar de novo.
- **"O Instagram respondeu num formato inesperado."** O Instagram pode ter mudado a API interna. Tente mais tarde e, se continuar, a extensão precisa de ajuste.

## Cuidados

- Ações automatizadas vão contra os Termos de Uso do Instagram e podem levar a bloqueio da conta. Use por sua conta e risco.
- A extensão usa a sua sessão logada no Instagram e não envia nada para outro lugar.
- O Instagram limita ações em massa. Mesmo com a fila, prefira poucas dezenas de unfollows por hora.
- Não apague nem mova a pasta da extensão depois de instalar: o Chrome carrega os arquivos direto dela.
