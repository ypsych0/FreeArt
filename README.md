# FreeArt

> **Descubra talentos, não popularidade.**

O **FreeArt** é um museu virtual combinado com uma rede social para **artistas independentes**. Em vez de premiar quem já tem muitos seguidores, a plataforma organiza a descoberta por **categorias, galerias e exposições**, para que novos talentos sejam encontrados pela qualidade do trabalho.

Projeto acadêmico desenvolvido no **SENAC Rio** (análise de requisitos, UX/UI e programação).

---

## Sumário

- [Visão geral](#visão-geral)
- [Funcionalidades](#funcionalidades)
- [Tecnologias](#tecnologias)
- [Como executar](#como-executar)
- [Contas prontas para apresentação](#contas-prontas-para-apresentação)
- [Roteiro de demonstração](#roteiro-de-demonstração)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Como os dados são guardados](#como-os-dados-são-guardados)
- [Limitações conhecidas](#limitações-conhecidas)
- [Acessibilidade e design](#acessibilidade-e-design)
- [Equipe](#equipe)

---

## Visão geral

O site é uma **SPA estática** (página única, sem servidor): um único `index.html` com rotas por hash (`#/`, `#/perfil/...`, `#/categorias`, `#/servicos`, `#/notificacoes`, `#/ajuda`). Layout em três colunas:

| Coluna | Conteúdo |
|---|---|
| Esquerda | Mini perfil e atalhos (Perfil, Itens Salvos, Comunidades, Sair) |
| Centro | Feed, perfil, categorias, serviços, notificações ou ajuda |
| Direita | Mensagens (chat entre artistas) |

## Funcionalidades

**Conta e acesso**
- Tela de login e cadastro (preto e branco, com a logo "F"), antes de entrar no site.
- Senha guardada apenas como *hash* (PBKDF2-SHA256, 100 mil iterações, quando o navegador permite).
- Sessão com opção "manter conectado" e botão **Sair**.

**Feed e obras**
- Publicar obra com imagem, título, descrição e categoria (botão flutuante **+** e botão "Publicar sua arte" no menu).
- Curtir e repostar; as ações ficam salvas por conta.
- Mini perfil flutuante ao passar o mouse na foto ou no nome de um artista.

**Perfil**
- Página de perfil no estilo de rede social: capa, foto, bio, localização, seguidores e abas (Obras, Mídia, Curtidas).
- Edição de foto e capa com **editor de recorte** (arrastar, zoom, girar).
- Campo **Especialidade**: Pintura, Design, Música, Vídeo, Comédia, Literatura, Entusiasta e Contratante.

**Categorias**
- Menu gaveta com 12 categorias: Comédia, Pintura, Música, Dança, Teatro, Literatura, Cinema, Fotografia, Escultura, Arquitetura, Arte digital e Caligrafia.
- Cada categoria abre um feed só com as obras daquela tag, com indicação clara de que o usuário está na aba Categorias.

**Serviços, propostas e chat**
- Artistas publicam pedidos de serviço; outros enviam **propostas** (título, valor, prazo e mensagem).
- O dono do serviço recebe uma **notificação**, pode **aceitar ou recusar** e, depois do aceite, abrir a **conversa** com quem enviou a proposta.
- Status da proposta visível para quem enviou (pendente, aceita, recusada).

**Outros**
- Notificações com contador, central de ajuda e tema **claro/escuro** (o escuro é preto e branco puro).

## Tecnologias

- **HTML5**, **CSS3** (variáveis/tokens de cor) e **JavaScript puro** (sem frameworks)
- [Bootstrap 5.3.3](https://getbootstrap.com/) via CDN
- [Bootstrap Icons 1.11.3](https://icons.getbootstrap.com/) via CDN
- `localStorage` para persistência no navegador
- Web Crypto API (`crypto.subtle`) para o hash das senhas

> O projeto foi feito de propósito sem React/Next: tudo roda abrindo o HTML.

## Como executar

Não há instalação nem build.

1. Baixe ou clone o repositório.
2. Abra o arquivo `index.html` no navegador (Chrome, Edge ou Firefox atualizados).
3. Para um comportamento mais próximo do real (principalmente a criptografia da senha), sirva a pasta com um servidor local:

```bash
# na pasta do projeto
python -m http.server 8000
# depois abra http://localhost:8000
```

É preciso ter internet na primeira abertura para carregar o Bootstrap e os ícones pelo CDN.

## Contas prontas para apresentação

Duas contas de exemplo são criadas automaticamente no primeiro acesso:

| Pessoa | Usuário | E-mail | Senha | Perfil |
|---|---|---|---|---|
| Otto Barbosa | `@ottobarbosa` | otto@freeart.com | `Otto@2026` | Artista |
| Mariana Tavares | `@marianatavares` | mariana@freeart.com | `Mariana@2026` | Contratante |

Também é possível criar novas contas pela tela de cadastro. Tudo que uma conta faz **continua salvo depois de sair**.

> Contas de demonstração: troque ou remova antes de publicar o site de verdade (as senhas estão no código).

## Roteiro de demonstração

1. Entre como **Otto**, publique uma obra e crie um serviço na aba **Serviços**.
2. Saia e entre como **Mariana** (Contratante); abra **Serviços** e envie uma **proposta** ao serviço do Otto.
3. Saia e entre de novo como **Otto**: a **notificação** da proposta aparece; **aceite** a proposta.
4. Abra a **conversa** direto da notificação e troque mensagens com a Mariana.
5. Volte como **Mariana** para ver a proposta aceita e a conversa.

> Use o **mesmo navegador** em todos os passos, porque os dados ficam no navegador (veja abaixo).

## Estrutura do projeto

```
FreeArt/
├── index.html        # página única: telas de login, layout e modais
├── css/
│   └── sytle.css     # estilos e variáveis de tema (claro/escuro)
├── js/
│   ├── auth.js       # login, cadastro, sessão e contas de exemplo
│   └── script.js     # rotas, feed, perfil, serviços, propostas, chat e notificações
└── img/              # logo (logo.svg) e fotos dos artistas de exemplo
```

## Como os dados são guardados

Não existe servidor nem banco de dados real: tudo fica no `localStorage` do navegador.

| Chave | O que guarda |
|---|---|
| `freeart-accounts-v1` | contas (senha em *hash*) |
| `freeart-session-v1` | usuário conectado |
| `freeart-posts-v1` | obras publicadas (imagem reduzida para até 1280 px) |
| `freeart-acts-v1` | curtidas e reposts |
| `freeart-chat-v1` | conversas entre artistas |
| `freeart-props-v1` | propostas de serviço |
| `freeart-me-v2-<usuário>`, `freeart-svc-v1-<usuário>`, `freeart-notif-v1-<usuário>`, `freeart-follow-v1-<usuário>` | perfil, serviços, notificações e quem a pessoa segue (por conta) |

Para zerar o site: limpe os dados do site no navegador.

## Limitações conhecidas

- Os dados existem **só no navegador onde foram criados**; outro computador começa do zero.
- Ainda **não funcionam**: comentários, busca, Itens Salvos, Comunidades, Salvar e Denunciar.
- Segurança de protótipo: sem servidor, qualquer pessoa com acesso ao navegador pode ler os dados locais.
- Ver a seção "Próximos passos" abaixo.

### Próximos passos

- [ ] Comentários e busca por artista e categoria
- [ ] Itens Salvos e Comunidades
- [ ] Galerias e exposições (a parte "museu" do briefing)
- [ ] Back-end e banco de dados reais (usuários, obras, propostas e mensagens)
- [ ] Perguntar a especialidade já no cadastro

## Acessibilidade e design

- Meta: **WCAG 2.1 AA** (contraste, foco visível, rótulos nos controles).
- Tipografia: **Arial Black** nos títulos e **Arial** no corpo.
- Tema claro (rosa claro `#F8ECF4` e roxo escuro `#341539`) e tema escuro em preto e branco, inspirado no X.
- Interface compacta, com os pesos visuais concentrados nas obras.

## Equipe

Projeto de **Pedro Guimarães Loureiro Ortiz** e **colegas**, SENAC Rio.


