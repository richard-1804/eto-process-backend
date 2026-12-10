# Atualização do backend (copiar cards, arquivamento na virada, áreas flexíveis)

Copie estes arquivos para o `eto-backend`, **substituindo os de mesmo caminho**.
Não há mudança no schema do Prisma nem migração nova.

| Arquivo | O que mudou |
|---|---|
| `src/utils/format.js` | nova função `weekFromIso` |
| `src/models/areaModel.js` | qualquer área pode ser excluída (resta ao menos 1); cards vão para a 1ª área restante |
| `src/models/bootstrapModel.js` | áreas padrão só são criadas se não existir nenhuma |
| `src/models/cardModel.js` | "Restaurar" e novos cards usam as duas primeiras áreas |
| `src/models/reportModel.js` | novo `copyFilled` (Copiar p/ data); snapshot sem anexos opcional |
| `src/models/shiftModel.js` | na virada, arquiva o turno anterior por data (sem anexos) |
| `src/controllers/miscController.js` | novo `copyCards` (junto com `listReports`) |
| `src/routes/miscRoutes.js` | nova rota `POST /reports/copy` |
| `src/schemas/miscSchema.js` | novo `copyCardsSchema` |

Depois: `git add . && git commit -m "Copiar p/ data e arquivamento na virada" && git push` (o Render publica sozinho).
