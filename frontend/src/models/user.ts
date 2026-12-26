import { z } from 'zod';

const USERNAME_MIN_LENGTH = 3;
const USERNAME_MAX_LENGTH = 30;
const EMAIL_MAX_LENGTH = 120;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const storedUserSchema = z.object({
  username: z
    .string()
    .trim()
    .min(USERNAME_MIN_LENGTH, `El usuario debe tener al menos ${USERNAME_MIN_LENGTH} caracteres.`)
    .max(USERNAME_MAX_LENGTH, `El usuario admite como máximo ${USERNAME_MAX_LENGTH} caracteres.`)
    .regex(/^[\w.-]+$/, 'Usa solo letras, números, punto, guion y guion bajo.'),
  email: z
    .string()
    .trim()
    .max(EMAIL_MAX_LENGTH, 'El correo es demasiado largo.')
    .refine((value) => value === '' || EMAIL_PATTERN.test(value), 'El correo no es válido.'),
});

export type StoredUser = z.infer<typeof storedUserSchema>;
