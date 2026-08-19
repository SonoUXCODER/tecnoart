# Tecno Art — site novo

Página única para a **Tecno Art Instalações Comerciais**, fábrica de
expositores de madeira sob medida para lojas, em Santo André, SP.
Substitui o site atual em WordPress/Elementor (`tecnoartbalcoes.com.br`).

**No ar para aprovação:** <https://sonouxcoder.github.io/tecnoart/>

**Status: proposta, ainda não aprovada.** A página está com
`noindex, nofollow` de propósito, para não concorrer no Google com o site
que está no ar. Remover as duas metas no `<head>` quando o cliente aprovar
e o site for para o domínio definitivo.

O endereço acima é público (qualquer um com o link abre), mas invisível para
buscadores por causa do `noindex`. Serve para mandar ao cliente, não para
ficar como site definitivo.

## Como rodar localmente

```bash
node serve.js
```

Sobe em `http://localhost:4178`. O `serve.js` existe só para desenvolvimento:
serve os MIME types certos e suporta `Range`, que o `<video>` precisa para
buscar. Em produção é um site estático — sobe em qualquer hospedagem, sem
servidor e sem build.

## Estrutura

Tudo em um arquivo só, `index.html`: CSS e JS inline, sem build, sem
dependência. As fontes vêm do Google Fonts e o mapa é um iframe do Google.

```
index.html            página inteira (design system + conteúdo + comportamento)
privacidade.html      política de privacidade (LGPD)
serve.js              servidor de desenvolvimento
assets/img/           16 fotos tratadas + logo + posters dos vídeos
assets/video/         2 tours de loja
assets/fontes/        Archivo e IBM Plex Mono + licenças SIL OFL
```

## De onde veio o conteúdo

| O quê | Origem |
| --- | --- |
| Fotos das obras | Baixadas do site atual (56 imagens), curadas para 16 e reconvertidas |
| Vídeos | Dois reels enviados pelo cliente (Armazém Dona Idalina e Hortifruti Inamar) |
| Depoimentos | Avaliações reais que já estavam no site antigo, em captura de tela. Texto transcrito, nada inventado |
| Endereço, telefone, horário | Ficha do Google da empresa |
| WhatsApp | `5511972606312`, o mesmo que o site atual já usa |
| CNPJ | Rodapé do site atual |

As 40 fotos que ficaram de fora e os originais em tamanho cheio não estão
no repositório. Se precisar de alguma, ela continua no site antigo em
`/wp-content/uploads/2024/06/`.

## Imagens

Os originais somavam **66 MB** (várias em 4032×3024, algumas com 14 MB).
Ficaram **3,6 MB** no total, em WebP: hero com 2000 px de largura, cards de
segmento com 1200, fotos de obra com 1000–1600. Todas com `width`/`height`
no HTML para não haver salto de layout, e `loading="lazy"` fora do hero.

Os dois vídeos têm ~15 MB cada, são 9:16 e duram 60 segundos. A página abre
com `preload="metadata"`, poucos KB; os 30 MB só começam a baixar quando a
seção chega a 400 px da tela, então já estão prontos quando a pessoa rola até
lá, e quem nunca chega ali não paga por eles.

## Design system

Está todo no topo do `<style>`, em `:root`. Nenhum valor solto no arquivo:
cor, tipo, espaço, forma, sombra e tempo saem de variável.

- **Cor** — grafite (o aço preto dos móveis), carvalho (a chapa), serragem
  (o fundo claro), granito (o piso das lojas) e o vermelho do logotipo,
  reservado para ação. Todas as combinações de texto passam em WCAG AA.
- **Tipo** — uma família só, **Archivo** variável, em dois registros: 116%
  de largura e peso 700 em caixa alta para título (placa industrial), 100%
  e 400 para texto. **IBM Plex Mono** só onde há medida, número ou etiqueta.
- **Espaço** — escala de 4 px (`--e1` a `--e10`) e um respiro de seção
  fluido (`--secao-y`, de 72 a 152 px).
- **Componentes** — `.bt` (4 variantes, com hover, active, disabled e foco),
  `.cartao`, `.topo`/`.menu`, `.campo`, `.regua`, `.olho`.

### O elemento-assinatura

A **régua de cota** (`.regua`) é a linha de cotagem do desenho de marcenaria:
fio fino, tick nas pontas, medida em monoespaçada no meio. Aparece 2 vezes na
página. Não é enfeite — é o argumento "sob medida" desenhado.

## Animação de scroll

Sem biblioteca. São ~130 linhas contra os ~70 KB do GSAP, e o que a página
precisa é observar entrada em tela e escrever uma variável CSS — quem anima é
o CSS, no compositor.

| Efeito | O que faz | Como |
| --- | --- | --- |
| `.rev` | Sobe 20 px e aparece, escalonado entre irmãos (`--i`) | IntersectionObserver, entra uma vez e para de observar |
| `.regua` | O fio de cota é desenhado da esquerda em 0,9 s | Mesma classe `.dentro`, `scaleX` no `::before` |
| `.paralaxe` | A foto anda 9% dentro do quadro | Um `rAF` só, agendado no scroll; o JS escreve `--y`, o CSS move |
| Contadores | Números sobem em 1,1 s com desaceleração | `easeOutCubic` |
| Cabeçalho | Condensa depois de 80 px, com folga de 20 px para não piscar | listener passivo + `rAF` |

`prefers-reduced-motion: reduce` desliga tudo: sem revelação, sem paralaxe,
sem zoom no hero, sem transição de componente.

## Responsivo

Testado em 320, 375, 768, 1024 e 1440: sem estouro horizontal, sem texto
saindo da caixa e sem alvo de toque abaixo de 24 px em nenhuma delas.

Os cortes principais:

| Largura | O que muda |
| --- | --- |
| 940 px | Menu vira gaveta com hambúrguer |
| 900 px | Processo cai para 2 colunas, depoimentos para 1 |
| 820 px | Os dois vídeos passam a empilhar |
| 700 px | O mosaico de obras vira carrossel |
| 600 px | Segmentos caem para 1 coluna |

### As obras no celular

Empilhadas, as nove fotos viravam três telas de rolagem para atravessar uma
seção só, e a pessoa desistia no meio. No celular o mosaico vira uma faixa
horizontal com `scroll-snap` nativo: passa com o polegar e a seção ocupa uma
tela. Quem rola é o navegador, então tem inércia e freio de verdade em vez de
imitação em JavaScript; o script só lê a posição e pinta a barra de progresso
e o contador. Cada cartão ocupa 82% da largura de propósito, para o próximo
espiar na borda e denunciar que dá para arrastar.

A legenda de cada foto, que no desktop aparece no hover, fica sempre visível
no toque, onde hover não existe.

## Formulário

O site é estático, então o formulário **monta a mensagem e abre o WhatsApp**
já com os dados preenchidos. Não existe "enviado com sucesso" falso. Se um
dia entrar backend, basta trocar o `submit` por um `fetch()` e manter os
mesmos campos.

O envio só acontece com a caixa de consentimento marcada. Ela vem desmarcada,
como a LGPD exige.

## Proteção de dados e LGPD

A decisão de fundo foi eliminar o tratamento em vez de pedir consentimento
para ele. **A página não faz nenhuma requisição para fora do domínio** e não
grava nenhum cookie, então não existe banner de cookies: não há o que
consentir.

| O que era | O que virou | Por quê |
| --- | --- | --- |
| Fontes do `fonts.googleapis.com` | 6 arquivos WOFF2 no `assets/fontes/` (244 KB) | Carregar do Google entregava o IP de todo visitante sem que ele pedisse |
| Mapa do Google | Carrega junto com a página, por decisão do cliente | Ver a ressalva abaixo |
| Formulário sem consentimento | Caixa desmarcada, obrigatória, com link para a política | Art. 7º, I e art. 8º |
| Sem política | `privacidade.html`, 13 seções | Art. 9º |

O que ficou coberto: controlador identificado, dados coletados e finalidade,
base legal (consentimento e procedimentos preliminares de contrato),
compartilhamento (WhatsApp e Google Maps, os dois dependentes de ação do
visitante), prazos de retenção, os nove direitos do art. 18, canais para
exercê-los com prazo de 15 dias, segurança e notificação de incidente,
menores, e a ANPD como instância de reclamação.

### A ressalva do mapa

A primeira versão deixava o mapa como um cartão inerte, e o iframe do Google
só nascia se a pessoa clicasse. Isso zerava o tratamento: a página inteira não
falava com servidor nenhum de fora.

**Por decisão do cliente, o mapa voltou a carregar junto com a página.** Ou
seja, o Google recebe o IP de todo visitante e grava cookie no navegador dele
sem que ninguém tenha escolhido nada. Sob a LGPD isso é tratamento de dado
pessoal por terceiro sem consentimento prévio, e é o único ponto do site em
que a régua foi afrouxada.

O que foi feito para reduzir o dano, já que o mapa fica:

- `loading="lazy"`, então o pedido só sai quando o mapa se aproxima da tela,
  e quem não rola até o fim da página não é exposto;
- `referrerpolicy="no-referrer"`, então o Google não recebe de que página veio;
- a política **declara o fato** nos itens 5 e 6, em vez de afirmar o contrário.

Esse último ponto é o que importa de verdade. Uma política que diz "não
carregamos nada de terceiros" enquanto a página carrega é pior do que não ter
política nenhuma, porque vira declaração falsa. Se um dia quiserem voltar ao
carregamento sob clique, o commit inicial tem a versão com botão pronta.

**Não sou advogado.** O texto está fundamentado na Lei 13.709/2018 e cobre o
que a lei pede, mas convém o cliente passar os olhos ou submeter ao jurídico
dele antes de publicar.

### Falta preencher antes de publicar

O art. 41 exige um **encarregado** (DPO) com contato divulgado. Não tenho esse
dado, então há um bloco amarelo marcado na `privacidade.html` pedindo nome e
e-mail. **Esse bloco precisa sair antes de o site ir ao ar**, com a informação
no lugar. Enquanto não houver e-mail, os pedidos chegam só por telefone e
WhatsApp, o que atende a lei mas é mais difícil de comprovar depois.

## Analytics

Há um slot comentado no `<head>` para o GA4. Enquanto ele não existir, a
função `registra()` não faz nada e não quebra. Assim que o GA4 for colado,
passa a registrar sozinho de qual botão veio cada conversa — os links já
têm `data-origem` (`hero`, `menu`, `ficha`, `flutuante`, `formulario`).

## Confirmar com o cliente antes de publicar

- **Nota do Google.** Ainda falta. Não consegui ler a ficha do Google daqui
  (muro de consentimento), e não invento nota de empresa. Passe a nota e eu
  coloco junto do contador de avaliações.
- **"4.410 avaliações no Google"** veio da ficha. É um número alto para o
  segmento; vale conferir se é da ficha certa.
- **"+100 projetos entregues"** é o número que o site antigo usava. Se o real
  for maior, trocar: hoje isso está subestimando a empresa.
- **"28+ anos de mercado"** sai de 1997, que é o que o site antigo afirma.
  Atenção: o CNPJ 04.802.423/0001-86 está registrado com abertura em
  **30/08/2001**. Os dois podem conviver (operação informal antes de abrir a
  empresa, ou troca de CNPJ), mas se alguém questionar, é bom saber a resposta.
- **Encarregado de dados (DPO)**, nome e e-mail. Ver a seção de LGPD acima.
- **Nomes nos depoimentos** são avaliações públicas, mas convém avisar os
  clientes citados que vão aparecer no site novo.
- **Os dois vídeos**: confirmar se as duas lojas autorizam aparecer nomeadas
  (Armazém Dona Idalina e Hortifruti Inamar).
