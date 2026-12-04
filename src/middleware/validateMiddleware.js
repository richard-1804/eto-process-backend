// Valida o corpo da requisição com um schema zod e troca req.body pelos dados já validados.
export const validate = (schema) => (req, res, next) => {
  try {
    req.body = schema.parse(req.body ?? {});
    next();
  } catch (error) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ message: 'Dados inválidos.', errors: error.issues });
    }
    return res.status(500).json({ message: 'Erro na validação' });
  }
};

// Valida os parâmetros da URL (ex.: /cards/:id). No Express 5 o req.params não deve ser sobrescrito,
// por isso só validamos e o controller converte com Number().
export const validateParams = (schema) => (req, res, next) => {
  try {
    schema.parse(req.params);
    next();
  } catch (error) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ message: 'Parâmetro da URL inválido.', errors: error.issues });
    }
    return res.status(500).json({ message: 'Erro na validação' });
  }
};
