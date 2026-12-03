# Gatálogo

Aplicativo React Native + Expo que consulta a TheCatAPI e apresenta raças, fotos,
descrições, temperamento, origem, expectativa de vida e características.
Mantém a paleta rosa/creme e os filtros do projeto original.

## Testar no Windows

1. Extraia o ZIP inteiro e entre em `gatalogo-main`.
2. Tenha Node.js 22.13+, 24.3+ ou 26+ e Expo Go compatível com SDK 58.
3. Abra `CONFIGURAR-CHAVE.bat`, cole sua chave após `EXPO_PUBLIC_CAT_API_KEY=` e salve.
4. Abra `INICIAR-GATALOGo.bat`. A primeira instalação exige internet.
5. Escaneie o QR Code no Expo Go, com celular e computador na mesma rede.

Se a rede bloquear a conexão, use `INICIAR-TUNEL.bat`. O Expo pode solicitar a
instalação do suporte a túnel. Se aparecer incompatibilidade de SDK no Expo Go,
use uma versão compatível com SDK 58 ou uma development build; não altere versões
isoladas no package.json. Não é necessário publicar no GitHub para testar.

## Requisitos implementados

- React Native e Expo SDK 58, com versões compatíveis e package-lock atualizado.
- API externa: `src/api.ts`, autenticação por cabeçalho `x-api-key`, timeout e
  mensagens específicas para chave recusada, limite de consultas e falhas de rede.
- Pesquisa por nome, origem ou temperamento; filtro por país; atualização ao puxar.
- React Native Paper: Provider, tema, textos, pesquisa, filtros, botões,
  seleção de telas, superfícies e indicadores.
- AsyncStorage: favoritos locais persistentes, com dados suficientes para detalhes.
- Catálogo → detalhes → voltar; Favoritos → detalhes → voltar. A seleção de telas
  usa estado React e controles Paper. O botão físico Voltar do Android fecha os
  detalhes, depois retorna dos favoritos ao catálogo. A atividade não exige uma
  biblioteca específica de navegação; React Navigation não é dependência.
- Adicionar/remover nos cartões e nos detalhes. A gravação é confirmada antes de
  atualizar a interface. Ações ficam bloqueadas durante leitura/gravação.
- Falha de leitura não sobrescreve dados antigos. Falha de gravação mantém a
  seleção anterior e informa como tentar novamente.

Favoritos ficam no dispositivo, não em uma conta. Reinstalar o aplicativo ou limpar
seus dados pode apagá-los. Detalhes salvos abrem sem consultar a API; fotos remotas
podem depender de internet e exibem um gatinho como alternativa em caso de falha.
As descrições continuam no idioma fornecido pela TheCatAPI.

## Versões e instalação reproduzível

O ZIP original declarava Expo 58, mas continha um lockfile antigo com SDK 54.
A cópia extraída no computador tinha Expo 58.1.0 instalado. Esta edição mantém
SDK 58 e alinha React Native, safe-area, fontes e AsyncStorage à tabela
`bundledNativeModules.json` do Expo instalado, regenerando o lockfile.
Os atalhos usam `npm ci` e não executam `expo install --fix` automaticamente.

## Chave

O ZIP contém apenas a variável vazia. `.env` e variações estão no `.gitignore`;
`.env.example` é o modelo compartilhável. Não cole a chave no código, nos testes,
em prints ou no GitHub. AsyncStorage guarda somente dados das raças.
Variáveis `EXPO_PUBLIC_*` entram no aplicativo e não são segredo de produção.
Para distribuição pública com credencial privada, a autenticação deve passar por
um backend. A configuração atual é para desenvolvimento e avaliação local.

## Comandos opcionais

```sh
npm ci
npm run typecheck
npm test
npx expo install --check
npx expo-doctor
npm start
```

## Checklist final no celular

- [ ] Configurar a própria chave localmente.
- [ ] Conferir fotos, pesquisa, filtros, descrições e detalhes.
- [ ] Favoritar pelo cartão e pelos detalhes; conferir a tela Favoritos.
- [ ] Fechar e reabrir: favoritos devem continuar salvos.
- [ ] Remover um favorito e reiniciar: ele deve continuar removido.
- [ ] Conferir Voltar nos detalhes e no Android.
- [ ] Abrir Favoritos sem internet; conferir detalhes e alternativa para fotos.
- [ ] Capturar as telas exigidas pela atividade e entregar os arquivos.

Ao enviar ao GitHub, mantenha `.env` e sua chave fora do histórico.
Veja `VERIFICACOES.md` para os resultados e limites das verificações executadas.

## Autor

Andreza Lira
