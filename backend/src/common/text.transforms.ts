import type { TransformFnParams } from 'class-transformer';

function cleanText(value: unknown): unknown {
  if (value === undefined || value === null) return '';
  return typeof value === 'string' ? value.trim() : value;
}

export function toCleanText({ value }: TransformFnParams): unknown {
  return cleanText(value);
}

export function toLowerText({ value }: TransformFnParams): unknown {
  const text = cleanText(value);
  return typeof text === 'string' ? text.toLowerCase() : text;
}

function emptyToNull(value: unknown): unknown {
  return value === '' ? null : value;
}

export function toOptionalText(params: TransformFnParams): unknown {
  return emptyToNull(toCleanText(params));
}

export function toOptionalLowerText(params: TransformFnParams): unknown {
  return emptyToNull(toLowerText(params));
}

export function firstValue(value: unknown): unknown {
  return Array.isArray(value) ? value[0] : value;
}
