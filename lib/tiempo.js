// Cosas de tiempo que usan el servidor y el navegador.

// 65 → "1 h 5 min"
export function duracionBonita(minutos) {
  if (minutos < 60) return `${minutos} min`;
  const resto = minutos % 60;
  return `${Math.floor(minutos / 60)} h${resto ? ` ${resto} min` : ""}`;
}
