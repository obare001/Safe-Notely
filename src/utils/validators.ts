export function isEmail(str: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str);
}

export function nonEmpty(str?: string) {
  return !!str && str.trim().length > 0;
}
