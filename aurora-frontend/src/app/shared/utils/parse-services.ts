// Utility: parse-services

export const parseServices = (input: unknown): string[] => {
  if (Array.isArray(input)) return input.map((item) => String(item));
  if (typeof input !== 'string') return [];
  const trimmed = input.trim();
  if (trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) return parsed.map((item) => String(item));
    } catch {
      // fall through to splitting
    }
  }
  return trimmed
    .split(/[,;]+/)
    .map((part) => part.trim())
    .filter(Boolean);
};
