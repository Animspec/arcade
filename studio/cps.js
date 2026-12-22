// Educational CPS-1 palette study. One brightness setting is shared by all entries.
// See MAME's CPS-1 video notes on 12-bit RGB plus 4 bits of brightness.
export function cpsPalette(data, level) {
  const strength = (15 + 2 * level) / 45;
  const levels = Uint8Array.from({ length: 256 }, (_, v) =>
    Math.floor(Math.round(v / 17) * 17 * strength),
  );
  for (let i = 0; i < data.length; i += 4)
    for (let j = 0; j < 3; j++) data[i + j] = levels[data[i + j]];
  return data;
}
