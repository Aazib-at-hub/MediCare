export function formatDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatMonthYear(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleDateString('en-IN', {
    month: 'short',
    year: 'numeric',
  });
}

export function formatCurrencyInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function sanitizePhoneForLink(phone: string): string {
  return phone.replace(/[^\d+]/g, '');
}

export function sanitizeWhatsAppNumber(phone: string): string {
  return phone.replace(/\D/g, '');
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const digits = sanitizeWhatsAppNumber(phone);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/**
 * Checks whether the pharmacy is currently open based on standard IST schedule:
 * Mon–Sat: 8:00 AM – 10:30 PM | Sunday: 9:30 AM – 9:00 PM
 */
export function getPharmacyOpenStatus(now = new Date()): {
  isOpen: boolean;
  label: string;
  subLabel: string;
} {
  const istTime = new Date(
    now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' })
  );
  const day = istTime.getDay(); // 0 = Sunday
  const minutes = istTime.getHours() * 60 + istTime.getMinutes();

  if (day === 0) {
    const open = 9 * 60 + 30;
    const close = 21 * 60;
    const isOpen = minutes >= open && minutes < close;
    return {
      isOpen,
      label: isOpen ? 'Open Now' : 'Closed',
      subLabel: isOpen ? 'Closes at 9:00 PM' : 'Opens 9:30 AM Sun / 8:00 AM Mon',
    };
  }

  const open = 8 * 60;
  const close = 22 * 60 + 30;
  const isOpen = minutes >= open && minutes < close;
  return {
    isOpen,
    label: isOpen ? 'Open Now' : 'Closed',
    subLabel: isOpen ? 'Closes at 10:30 PM' : 'Opens at 8:00 AM',
  };
}
