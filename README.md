# Geração.IA — Landing Page

Landing page oficial da **Geração.IA** (*"O futuro é de quem cria."*), construída com HTML5 semântico, CSS3 moderno e JavaScript puro (60 fps, sem dependências de build).

## Destaques

- **Design System Geração.IA:** Paleta `#F4D647` (Geração Yellow) + superfícies escuras `#111111` / `#141414` / `#1C1C1C`, tipografia *Space Grotesk* + *Inter* + *JetBrains Mono* e acessibilidade WCAG 2.2 AA (`#141414` sobre amarelo).
- **Anel Eclipse Solar 3D Animado (60 fps):** Luz orbital em dupla camada, corona solar pulsante, canvas Retina com micro-partículas douradas e *lens flare* anamórfico, paralaxe reativa ao mouse e *scroll-scrub* reversível.
- **Plataforma Interativa Embarcada:** Showcase navegável com 6 abas funcionais (*Visão Geral*, *Academy*, *Solutions* com busca em tempo real, *Advisor* com chat demonstrativo, *AI Scan* com gerador de roadmap de 90 dias e *Performance*).
- **Arquitetura Completa:** Navbar fixa *glassmorphism*, Hero em 5 ondas coreografadas, Marquee infinito dos 9 módulos, Bento Grid assimétrico `3×2`, seções zig-zag de recursos, Planos comerciais (*Starter*, *Pro* elevado em destaque e *Enterprise*), Trilhas da *AI Academy* com duplo hover (`lift` + gaveta deslizante) e Banner CTA com base solar luminosa.

## Estrutura

```text
├── index.html
├── css/
│   └── styles.css
├── js/
│   └── main.js
├── assets/
│   ├── trilha-fundamentos.jpg
│   ├── trilha-vendas.jpg
│   └── trilha-automacao.jpg
├── .gitignore
├── .nojekyll
└── README.md
```

## Execução Local

```bash
python -m http.server 8095
```

Acesse `http://localhost:8095`.
