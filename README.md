# APP-DESENHO

Aplicativo Android de desenho digital, com foco em funcionamento offline, interface responsiva e ferramentas de criação.

> Projeto em desenvolvimento. Esta é a fundação inicial do aplicativo; os recursos serão adicionados e testados por etapas.

## Estado atual

- [x] Estrutura inicial com Expo e TypeScript
- [x] Tela inicial de desenho
- [x] Desenho livre por toque
- [x] Paleta inicial de cores
- [x] Ajuste de espessura do traço
- [x] Caneta, lápis, marcador e borracha
- [x] Suavização inicial de traços por curvas quadráticas
- [x] Desfazer e refazer traços
- [x] Limpar a tela
- [ ] Salvar e abrir projetos localmente
- [ ] Exportar desenhos
- [ ] Borracha
- [ ] Pincéis especializados
- [ ] Curvas e ferramentas geométricas
- [ ] Camadas
- [ ] Suporte avançado a stylus e pressão

## Tecnologias

- Expo SDK 58
- React Native 0.88
- TypeScript
- React Native Skia

## Requisitos

- Node.js compatível com Expo SDK 58 (22.13 ou superior)
- Android físico ou emulador
- npm

## Executar localmente

```bash
npm install
npx expo install --check
npx expo start
```

Use o aplicativo Expo Go compatível com o SDK do projeto ou um development build quando necessário.

## Verificação de tipos

```bash
npm run typecheck
```

## Capturas de tela

As imagens reais da interface serão adicionadas aqui depois de executar e validar o aplicativo em um dispositivo Android. Nenhuma imagem conceitual será apresentada como captura real.

## Princípios do projeto

- Offline-first: desenhar não depende de conta, API ou conexão com a internet.
- Dados locais: projetos e preferências ficam no dispositivo.
- Evolução incremental: cada ferramenta deve ser testada antes de ampliar o escopo.
- Código organizado, tipado e documentado.

## Licença

Consulte o arquivo [LICENSE](./LICENSE).
