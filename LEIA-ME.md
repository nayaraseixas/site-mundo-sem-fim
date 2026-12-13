# Um site novo para o Mundo Sem Fim 🎁

Oi, Renan, Michele e Mucuvinha!

Este é um presente de uma fã: um site novo para o canal, com o mascote, as cores de viagem
e **todos os vídeos de vocês atualizados sozinhos**. A cada vídeo novo no YouTube, o site
mostra ele em destaque em até uma hora, sem ninguém precisar mexer em nada.

O site é de vocês: podem usar, mudar ou não usar, como preferirem.

## O que tem no site

- **Acabou de sair**: o vídeo mais novo do canal, que toca ali mesmo na página.
- **Últimos vídeos**: grade com busca por país ou assunto.
- **Shorts da estrada**: os Shorts mais recentes.
- **Ache o Mucuvinha**: joguinho no estilo "onde está?", com o macaquinho perdido no meio dos turistas em 5 pontos turísticos ilustrados: Paris, Rio, Egito, China e Roma (com zoom e estrelas).
- **Sobre nós**, faixa "Vamos viajar juntos?" e links para o canal no YouTube e o Instagram.
- Funciona bem no celular.

## Como colocar no ar (grátis, ~10 minutos)

O site roda no **GitHub Pages**, que é gratuito.

1. Criem uma conta em <https://github.com> (se ainda não tiverem).
2. **New repository** → nome, por exemplo `site-mundo-sem-fim` → **Public** → **Create repository**.
3. Clique em **uploading an existing file** e arraste **o conteúdo** desta pasta → **Commit changes**.
   - A pasta `.github` começa com ponto e pode estar escondida. No Mac: `Cmd + Shift + .` no
     Finder. No Windows: Explorador → Exibir → **Itens ocultos**.
   - Se ela não subir: **Add file → Create new file**, nome `.github/workflows/atualizar-videos.yml`,
     cole o conteúdo do arquivo e salve.
4. **Settings → Pages → Source: GitHub Actions**.
5. Aba **Actions** → **Atualizar vídeos e publicar o site** → **Run workflow**.
6. Pronto: o site fica em `https://SEU-USUARIO.github.io/site-mundo-sem-fim/` e se atualiza toda hora.

**Quer usar o endereço mundosemfim.com?** Em **Settings → Pages → Custom domain**, digitem o
domínio e sigam as instruções do GitHub para apontar o DNS (isso troca o site atual pelo novo).

## Personalizar

No fim do `index.html`, no bloco `CONFIG`:

```js
const CONFIG = {
  nome: 'Mundo sem fim',
  youtube: 'https://www.youtube.com/@MundoSemFim',
  instagram: 'https://www.instagram.com/mundosf/',
  videosPorPagina: 9,
};
```

**Cores:** o site vem no tema claro (fundo creme). Para o tema azul-escuro, troquem
`data-tema="claro"` por `data-tema="escuro"` na segunda linha do `index.html`.

Os textos ("Sobre o Mundo Sem Fim", a frase da abertura etc.) estão no próprio `index.html`
e podem ser editados direto no GitHub (ícone de lápis → **Commit changes**).

| Arquivo | Para que serve |
|---|---|
| `index.html` | O site. |
| `jogo.js` | O jogo "Ache o Mucuvinha". As ilustrações ficam em `assets/jogo-*.webp`, e a posição do Mucuvinha em cada uma está no início do arquivo (campo `muc`). |
| `assets/` | Mascote, foto e ícone da aba. Para trocar, substituam mantendo o mesmo nome. |
| `data/videos.json` | Lista de vídeos — preenchida sozinha. |
| `scripts/update-videos.mjs` | O robô que busca os vídeos novos no canal. |
| `.github/workflows/atualizar-videos.yml` | Roda o robô toda hora e publica o site. |

## Se algo der errado

- **"Não consegui descobrir o canal"**: no YouTube Studio ou no canal → **Compartilhar canal**
  → **Copiar ID do canal** (começa com `UC`) e colem em `CHANNEL_ID` no arquivo
  `.github/workflows/atualizar-videos.yml`.
- **O GitHub pausou a tarefa agendada**: aba **Actions** → abram a tarefa → **Enable workflow**.
- O feed público do YouTube traz os ~15 vídeos mais recentes; os antigos ficam no botão
  "Todos os vídeos no YouTube".

Boa viagem — e obrigada por todos os vídeos! 🐒✈️
