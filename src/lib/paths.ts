/** 拼接静态资源 URL（尊重 Vite base） */
export function assetUrl(path: string): string {
  const base = import.meta.env.BASE_URL
  const p = path.startsWith('/') ? path.slice(1) : path
  return `${base}${p}`
}
