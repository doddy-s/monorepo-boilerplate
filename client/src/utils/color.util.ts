/**
 * Convert hex color to HSL
 */
export function hexToHsl(hex: string): { h: number; s: number; l: number } {
  // Remove # if present
  hex = hex.replace(/^#/, '')

  // Parse hex values
  const r = parseInt(hex.substring(0, 2), 16) / 255
  const g = parseInt(hex.substring(2, 4), 16) / 255
  const b = parseInt(hex.substring(4, 6), 16) / 255

  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  let h = 0
  let s = 0
  const l = (max + min) / 2

  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)

    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6
        break
      case g:
        h = ((b - r) / d + 2) / 6
        break
      case b:
        h = ((r - g) / d + 4) / 6
        break
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  }
}

/**
 * Convert HSL to hex color
 */
export function hslToHex(h: number, s: number, l: number): string {
  s /= 100
  l /= 100

  const c = (1 - Math.abs(2 * l - 1)) * s
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
  const m = l - c / 2

  let r = 0
  let g = 0
  let b = 0

  if (h >= 0 && h < 60) {
    r = c
    g = x
    b = 0
  } else if (h >= 60 && h < 120) {
    r = x
    g = c
    b = 0
  } else if (h >= 120 && h < 180) {
    r = 0
    g = c
    b = x
  } else if (h >= 180 && h < 240) {
    r = 0
    g = x
    b = c
  } else if (h >= 240 && h < 300) {
    r = x
    g = 0
    b = c
  } else if (h >= 300 && h < 360) {
    r = c
    g = 0
    b = x
  }

  const toHex = (n: number) => {
    const hex = Math.round((n + m) * 255).toString(16)
    return hex.length === 1 ? '0' + hex : hex
  }

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`
}

/**
 * Generate a deterministic color from a string
 */
export function stringToColor(str: string): string {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash)
  }

  // Generate HSL color with good saturation and lightness for backgrounds
  const hue = Math.abs(hash) % 360
  const saturation = 65 + (Math.abs(hash) % 15) // 65-80%
  const lightness = 70 + (Math.abs(hash) % 20) // 70-90% for lighter backgrounds

  return hslToHex(hue, saturation, lightness)
}

/**
 * Darken a color for text (adjust lightness down)
 */
export function darkenColor(color: string, amount: number = 50): string {
  const hsl = color.startsWith('#') ? hexToHsl(color) : parseHsl(color)
  if (!hsl) return color

  const newLightness = Math.max(0, hsl.l - amount)
  return hslToHex(hsl.h, hsl.s, newLightness)
}

/**
 * Soften a color for borders (reduce saturation and adjust lightness)
 */
export function softenColor(color: string): string {
  const hsl = color.startsWith('#') ? hexToHsl(color) : parseHsl(color)
  if (!hsl) return color

  const newSaturation = Math.max(20, hsl.s - 30)
  const newLightness = Math.min(100, hsl.l - 10)
  return hslToHex(hsl.h, newSaturation, newLightness)
}

/**
 * Parse HSL string to HSL object
 */
function parseHsl(
  hslColor: string,
): { h: number; s: number; l: number } | null {
  const match = hslColor.match(/hsl\((\d+),\s*(\d+)%,\s*(\d+)%\)/)
  if (!match) return null

  const [, hue, saturation, lightness] = match
  return {
    h: parseInt(hue),
    s: parseInt(saturation),
    l: parseInt(lightness),
  }
}
