// 后端 API 地址：.env.development 里配 VITE_API_BASE，生产环境改为公网 IP 或域名
const envBase = typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_BASE
  ? import.meta.env.VITE_API_BASE
  : ''
// 开发环境下未配置时默认请求本机 8080，避免请求到前端同源导致 404
export const API_BASE = envBase || (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.DEV ? 'http://localhost:8080' : '')
