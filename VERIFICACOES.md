# Verificações da versão fullstack — 03/12/2026

## Backend

- Verificação de sintaxe: aprovada.
- 13 testes aprovados, incluindo CRUD HTTP com Express, Mongoose e MongoDB real.
- Cadastro, consulta individual, listagem, edição por PUT/PATCH e exclusão.
- Validação de campos, IDs inválidos, duplicidade, registro inexistente e indisponibilidade do banco.
- Persistência no disco confirmada após encerrar e reiniciar o MongoDB.
- Consulta, edição e exclusão de favoritos sem TheCatAPI disponível.
- Testes de autenticação e cache do serviço TheCatAPI sem divulgar chave.

## Frontend

- TypeScript: aprovado.
- 3 testes de contrato HTTP, tratamento de erros e URLs de fotos: aprovados.
- Expo Doctor: 20/20 verificações aprovadas.
- Exportação Android e iOS: pacotes gerados com sucesso.
- Prévia web testada com backend, MongoDB e TheCatAPI reais: catálogo carregado;
  cadastro, listagem, edição, recarga e exclusão pela interface confirmados.
- Registro de teste removido; recarga posterior confirmou a lista vazia.

## Limites

As exportações não são APK/IPA e não substituem a conferência no Expo Go do celular.
Não foi testado um aparelho físico nesta atualização. O banco é real; nos testes
automatizados apenas o serviço externo TheCatAPI é simulado. A conferência pela
interface usou também a TheCatAPI real, com a chave somente no backend local.
A API é para execução local e avaliação, com coleção compartilhada e sem login.
Não foi contratada nem configurada hospedagem pública.
