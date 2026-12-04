// Servidor da API do ETO (Express 5 + Prisma 7 + Postgres)
import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import { ensureSeed } from './src/models/bootstrapModel.js';

// Importação das Rotas
import stateRoutes from './src/routes/stateRoutes.js';
import shiftRoutes from './src/routes/shiftRoutes.js';
import areaRoutes from './src/routes/areaRoutes.js';
import cardRoutes from './src/routes/cardRoutes.js';
import attachmentRoutes from './src/routes/attachmentRoutes.js';
import generalRoutes from './src/routes/generalRoutes.js';
import { historyRouter, statusRouter, reportRouter } from './src/routes/miscRoutes.js';

const app = express();
const PORT = process.env.PORT || 3000;

// CORS: em produção, liste o endereço do front em CORS_ORIGIN (separado por vírgula)
const origens = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

// Middlewares Globais
app.use(cors(origens.length ? { origin: origens } : {}));
app.use(express.json({ limit: '8mb' })); // anexos chegam em base64

// Verificação do funcionamento da API (também serve de "ping" para o Render)
app.get('/', (req, res) => {
  return res.status(200).json({ message: 'API ETO rodando com sucesso' });
});
app.get('/health', (req, res) => res.status(200).json({ status: 'ok' }));

// Utilização das Rotas
app.use('/state', stateRoutes);
app.use('/shift', shiftRoutes);
app.use('/areas', areaRoutes);
app.use('/cards', cardRoutes);
app.use('/attachments', attachmentRoutes);
app.use('/general', generalRoutes);
app.use('/history', historyRouter);
app.use('/statuses', statusRouter);
app.use('/reports', reportRouter);

// Rota inexistente
app.use((req, res) => res.status(404).json({ message: 'Rota não encontrada.' }));

// JSON malformado / corpo grande demais
app.use((err, req, res, next) => {
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ message: 'Arquivo grande demais (limite de 4 MB por anexo).' });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'JSON inválido.' });
  }
  console.error(err);
  return res.status(500).json({ message: 'Erro interno no servidor.' });
});

// Servidor Iniciado (cria os dados iniciais antes de aceitar requisições)
async function start() {
  try {
    await ensureSeed();
  } catch (error) {
    console.error('Falha ao criar os dados iniciais. As tabelas foram criadas (npm run build)?', error);
    process.exit(1);
  }
  app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}/`);
  });
}

start();
