export function formatPrice(amount: number, currency: string = 'NGN'): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const code = (currency || 'NGN').toUpperCase();

  try {
    return new Intl.NumberFormat(code === 'NGN' ? 'en-NG' : 'en-US', {
      style: 'currency',
      currency: code,
      maximumFractionDigits: code === 'NGN' ? 0 : 2,
      minimumFractionDigits: code === 'NGN' ? 0 : 2,
    }).format(safeAmount);
  } catch {
    return `${code} ${safeAmount.toLocaleString()}`;
  }
}

export function generatePaystackReference(): string {
  const randomBytes = new Uint8Array(6);
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(randomBytes);
  } else {
    for (let i = 0; i < randomBytes.length; i += 1) {
      randomBytes[i] = Math.floor(Math.random() * 256);
    }
  }
  const suffix = Array.from(randomBytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
  return `MB-${Date.now()}-${suffix}`;
}

export function generateAccessKey(): string {
  const randomBytes = new Uint8Array(16);
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(randomBytes);
  } else {
    for (let i = 0; i < randomBytes.length; i += 1) {
      randomBytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(randomBytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}
