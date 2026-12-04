# Gatálogo — Frontend fullstack

Aplicativo React Native + Expo SDK 58 + TypeScript + React Native Paper.
Backend separado: [andrezal1ra/gatalogo-backend](https://github.com/andrezal1ra/gatalogo-backend).

## Como rodar no Windows

1. Inicie o backend seguindo o README dele. Ele precisa continuar aberto.
2. Use Node.js 22.13+, 24.3+ ou 26+ e Expo Go compatível com SDK 58.
3. Abra `CONFIGURAR-BACKEND.bat` e configure o endereço exibido pelo backend:

   ```env
   EXPO_PUBLIC_API_URL=http://192.168.1.10:3000
   ```

   Troque o IP de exemplo pelo IP do seu computador. Não coloque `/api` no final.
4. Abra `INICIAR-GATALOGo.bat` e escaneie o QR Code no Expo Go.
5. Mantenha o celular e o computador na mesma rede Wi-Fi.

No celular, `localhost` aponta para o próprio celular, não para o computador.
Para testar a conexão, abra `http://IP_DO_COMPUTADOR:3000/health` no navegador do
celular. Se não abrir, confira se o backend está ativo, o IP está correto e a rede
permite a conexão. O túnel do Expo (`INICIAR-TUNEL.bat`) expõe o servidor do Expo,
mas não expõe automaticamente a API: o endereço do backend ainda precisa estar acessível.
Se mudar o `.env`, reinicie o Expo com o cache limpo (o atalho já faz isso).

## Pelo terminal

```sh
npm ci
```

Copie `.env.example` para `.env` e ajuste `EXPO_PUBLIC_API_URL`. Em seguida:

```sh
npm start
```

Para navegador no próprio computador, use `EXPO_PUBLIC_API_URL=http://localhost:3000`
e `npm run web`. No emulador Android padrão, use `http://10.0.2.2:3000`.

## CRUD completo pelo aplicativo

| Requisito | Como usar | Requisição ao backend |
| --- | --- | --- |
| Cadastrar | Toque no coração de uma raça, preencha apelido/observações e Salvar | `POST /api/favorites` |
| Listar | Abra a tela Favoritos; puxe para atualizar | `GET /api/favorites` |
| Editar | Toque em Editar no cartão ou nos detalhes, altere e Salvar | `PUT /api/favorites/:id` |
| Excluir | Toque no coração preenchido e confirme Excluir | `DELETE /api/favorites/:id` |

Os registros ficam no **MongoDB do backend** e permanecem após reiniciar o app e
o backend. O formulário exige apelido (1–60 caracteres), com observações opcionais
de até 1000 caracteres. A raça permanece a mesma na edição.

Fotos, filtros por origem, busca por nome/origem/temperamento, descrições, detalhes
e a paleta rosa/creme foram preservados. Navegação entre catálogo, detalhes e favoritos
usa estado React e controles Paper, incluindo tratamento do Voltar no Android.

## Arquitetura

`Aplicativo Expo → API Express → MongoDB`

`API Express → TheCatAPI` para consultar as raças e autenticar a integração externa.
O frontend não recebe nem guarda a chave TheCatAPI. Ela fica apenas no `.env` do backend.

- `src/http.ts`: URL configurável, timeout e mensagens de erro.
- `src/api.ts`: catálogo consultado no backend e URLs de imagens.
- `src/favorites-api.ts`: contrato REST do CRUD.
- `src/useFavorites.ts`: estado da tela, chamadas ao backend e cache AsyncStorage.
- `App.tsx`: catálogo, detalhes, favoritos e formulários Paper.

AsyncStorage é apenas um cache de leitura dos registros retornados pelo backend.
Sem conexão, o app mostra o cache disponível, avisa a falha e bloqueia gravações.
Não há fila de mudanças offline. Favoritos locais da versão antiga não são enviados
automaticamente para o banco; cadastre-os novamente na versão fullstack.
A coleção é compartilhada, sem contas/login, conforme o escopo local da atividade.

## Testes e conferência

```sh
npm run typecheck
npm test
npx expo-doctor
npx expo export --platform android
```

Para conferir o requisito: cadastre um favorito, confira a lista, edite o apelido,
feche e reabra, confirme a edição e depois exclua. O backend possui testes de CRUD
HTTP com MongoDB real, inclusive persistência após reiniciar o banco.
Veja `VERIFICACOES.md` para as verificações desta versão e seus limites.

## Repositórios da entrega

1. Frontend: https://github.com/andrezal1ra/gatalogo
2. Backend: https://github.com/andrezal1ra/gatalogo-backend

## Autor

Andreza Lira
