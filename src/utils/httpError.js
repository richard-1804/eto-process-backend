// Erro com status HTTP, usado nos models para os controllers responderem direito.
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Padroniza a resposta de erro de todos os controllers.
export function fail(res, error, fallbackMessage = 'Erro interno no servidor.') {
  if (error instanceof HttpError) {
    return res.status(error.status).json({ message: error.message });
  }
  // P2025 = registro não encontrado | P2003 = chave estrangeira inválida | P2002 = valor duplicado
  if (error?.code === 'P2025') {
    return res.status(404).json({ message: 'Registro não encontrado.' });
  }
  if (error?.code === 'P2003') {
    return res.status(400).json({ message: 'Referência inválida (área inexistente?).' });
  }
  if (error?.code === 'P2002') {
    return res.status(409).json({ message: 'Já existe um registro com esses dados.' });
  }
  console.error(error);
  return res.status(500).json({ message: fallbackMessage, error: error.message });
}
