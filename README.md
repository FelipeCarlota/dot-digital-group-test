# DOT Digital Group — página de demonstração

Página estática de apresentação com vídeo (YouTube), áudio, galeria, cartões interativos, duas atividades (discursiva e objetiva) e FAQ.

## Como rodar

Baixe ou clone o repositório para algum diretório local.

O projeto não usa Node nem build: é **HTML, CSS e JavaScript** servidos como ficheiros estáticos.

### Recomendado: servidor HTTP local

Abrir `index.html` diretamente no navegador (`file://`) pode limitar o comportamento de iframes (vídeo), pedidos a CDNs ou políticas de conteúdo misto. Use um servidor local na pasta do projeto:

```bash
cd "/caminho/para/dot-digital-group-test"
python3 -m http.server 8080
```

Depois abra [http://localhost:8080](http://localhost:8080).

Alternativas equivalentes:

- `npx --yes serve .` (porta indicada no terminal)
- extensão **Live Server** no VS Code / Cursor, com raiz na pasta do projeto

### Requisitos

- Navegador moderno (suporte a `sessionStorage`, CSS `:focus-visible`, `:has()`, etc.).
- Ligação à internet para **Google Fonts**, **Plyr**, **Swiper**, **YouTube**, imagens remotas do slider e ficheiro de áudio de exemplo.

## Decisões técnicas

| Área | Decisão |
|------|---------|
| **Stack** | Sem framework nem bundler: carregamento direto de scripts com `defer`, estilos com `@import` a partir de `styles/index.css`. |
| **Mídia** | **Plyr** para o vídeo embebido (YouTube) e para o leitor de áudio da secção de perguntas. **Swiper** para o carrossel de imagens, com módulo **a11y** e mensagens em português. |
| **Estado** | **sessionStorage** para persistir respostas e feedback das atividades durante a sessão do separador (chaves em `services/question-*` e `questionary-objective.js`). |
| **Atividade objetiva** | Controlo visual de **checkbox** (fidelidade ao layout de referência), com lógica em JavaScript para permitir **só uma opção selecionada** de cada vez. Agrupamento semântico com `fieldset` / `legend` (legenda só para leitores de ecrã). |
| **Acessibilidade** | Link “ir para o conteúdo”, cabeçalhos e secções com `aria-labelledby` onde faz sentido, `label` associado ao textarea discursivo, regiões `role="status"` com `aria-live` para mensagens de feedback, estilos de foco em `styles/accessibility.css`, ícones decorativos com `aria-hidden`. |
| **CSS** | Variáveis em `:root` para cores; ficheiros por secção importados em `index.css`; `responsive.css` para breakpoints. |
| **Tipografia** | **Inter** (400, 700, 900) via Google Fonts. |

## Estrutura do projeto

```
DOT Digital Group/
├── index.html                 # Página única: marcação e ordem das secções
├── README.md
├── assets/                    # Imagens e ícones referenciados no HTML/CSS (ex.: img/)
├── services/
│   ├── init-media.js          # Inicialização Plyr (vídeo + áudio) e Swiper
│   ├── card.js                # Render e toggle dos cartões
│   ├── question-feedback-shared.js   # sessionStorage + visibilidade das mensagens de feedback
│   ├── question-discursive.js # Atividade discursiva (textarea, validação demo)
│   └── questionary-objective.js      # Atividade objetiva (checkboxes, escolha única)
└── styles/
    ├── index.css              # Variáveis globais, tipografia base, imports
    ├── accessibility.css      # .sr-only, skip-link, foco visível
    ├── header.css, footer.css
    ├── presentation.css       # Bloco do vídeo
    ├── wave-breaking.css,  
    ├── description.css,
    ├── cards.css,
    ├── slider.css,
    ├── audio.css,
    ├── questionary.css,
    ├── discursive-question.css,
    ├── faq.css,
    └── responsive.css         # Media queries
```

Os scripts em `services/` são **IIFEs** que dependem da ordem em `index.html`: `question-feedback-shared.js` deve carregar antes dos módulos que usam `window.questionFeedbackShared`.
