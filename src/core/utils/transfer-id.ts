/** Identificador único de sesión de transferencia (sin dependencias externas). */
export function createTransferId(): string {
  const t = Date.now().toString(36);
  const r = Math.random().toString(36).slice(2, 12);
  return `tx-${t}-${r}`;
}
