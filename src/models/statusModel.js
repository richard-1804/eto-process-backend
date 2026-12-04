// Lista de status editável ("✏️ Editar status").
import prisma from '../../db.js';

export async function replaceAll(lista) {
  const unicos = [...new Set(lista)];
  await prisma.$transaction(async (tx) => {
    await tx.statuses.deleteMany();
    await tx.statuses.createMany({
      data: unicos.map((name, position) => ({ name, position })),
    });
  });
}
