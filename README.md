# APP-DESENHO

Aplicativo Android de desenho digital, com foco em funcionamento offline, interface responsiva e ferramentas de criação.

> Projeto em desenvolvimento. Os recursos são implementados e validados por etapas.

## Instalar no Android

**[🌐 Abrir página de instalação](https://lazaro3308.github.io/APP-DESENHO/)** — página simples, com botão para baixar o APK diretamente.


**[⬇️ Baixar o APK mais recente](https://github.com/lazaro3308/APP-DESENHO/actions/runs/52597809870)**

Na página da execução do GitHub Actions:

1. Desça até a seção **Artifacts**.
2. Baixe **APP-DESENHO-android-debug**.
3. Extraia o arquivo ZIP no celular.
4. Abra o arquivo APK extraído para instalar.

> Esta é uma versão **debug** para testes, não uma versão final de distribuição pela Play Store. O artefato deste build fica disponível até **12/01/2027**. Builds futuros terão links próprios.

## Estado atual

- [x] Estrutura inicial com Expo e TypeScript
- [x] Tela inicial de desenho
- [x] Desenho livre por toque
- [x] Paleta inicial de cores
- [x] Ajuste de espessura do traço
- [x] Modos de caneta, lápis e marcador
- [x] Suavização inicial dos traços com curvas quadráticas
- [x] Desfazer e refazer traços
- [x] Limpar a tela
- [x] Correção do tipo de caminho Skia e fallback para evitar caminho nulo
- [x] Verificação TypeScript no workflow de build
- [x] Geração automática de APK Android pelo GitHub Actions
- [ ] Borracha real (apagar conteúdo, inclusive em fundo transparente)
- [ ] Ferramenta dedicada para criar curvas
- [ ] Ferramentas geométricas
- [ ] Camadas
- [ ] Salvar e abrir projetos localmente
- [ ] Exportar desenhos
- [ ] Pincéis especializados
- [ ] Suporte avançado a stylus e pressão

## Último build validado

- **Resultado:** sucesso
- **Workflow:** Build Android APK
- **Commit:** `d249d647909ee692698bbd7418926e56a73ab2d1`
- **Verificações:** TypeScript, geração do projeto Android e compilação do APK concluídas.
- **[Ver logs e baixar o artefato](https://github.com/lazaro3308/APP-DESENHO/actions/runs/52597809870)**

## Tecnologias

- Expo SDK 58
- React Native 0.88
- TypeScript
- React Native Skia

## Requisitos para desenvolvimento

- Node.js 22.13 ou superior
- Android físico ou emulador
- npm

## Executar localmente

```bash
npm install
npx expo install --check
npx expo start
```

## Verificação de tipos

```bash
npm run typecheck
```

## Capturas de tela

As imagens reais da interface serão adicionadas depois de executar e validar o aplicativo em um dispositivo Android. Nenhuma imagem conceitual será apresentada como captura real.

## Princípios do projeto

- **Offline-first:** desenhar não depende de conta, API ou conexão com a internet.
- **Dados locais:** o objetivo é manter os projetos e as preferências no dispositivo.
- **Evolução incremental:** cada ferramenta deve ser testada antes de ampliar o escopo.
- **Código organizado:** TypeScript, verificações automatizadas e documentação.

## Licença

Consulte o arquivo [LICENSE](./LICENSE).
