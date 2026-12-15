// Imágenes que suben los organizadores. El front las recorta y comprime; aquí se vuelve a comprobar todo.
export const IMAGE_RULES = {
  avatars: { maxBytes: 300 * 1024, minWidth: 200, minHeight: 200, maxWidth: 512, maxHeight: 512 },
  posters: { maxBytes: 1024 * 1024, minWidth: 640, minHeight: 360, maxWidth: 1280, maxHeight: 720 }
}

// Lee ancho y alto de la cabecera de un JPEG; null si no lo es
export const jpegSize = (buffer) => {
  if (buffer.length < 4 || buffer[0] !== 0xff || buffer[1] !== 0xd8) return null
  let i = 2
  while (i + 9 < buffer.length) {
    if (buffer[i] !== 0xff) return null
    const marker = buffer[i + 1]
    if (marker === 0xff) { i += 1; continue }
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return { height: buffer.readUInt16BE(i + 5), width: buffer.readUInt16BE(i + 7) }
    }
    i += 2 + buffer.readUInt16BE(i + 2)
  }
  return null
}
