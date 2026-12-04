export const number = (value, digits = 2) => new Intl.NumberFormat('zh-CN', { maximumFractionDigits: digits }).format(Math.abs(value) < 1e-9 ? 0 : value)
export const signed = value => `${value > 1e-9 ? '+' : value < -1e-9 ? '−' : ''}${number(Math.abs(value))}`
