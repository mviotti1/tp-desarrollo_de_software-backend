import { z } from 'zod'

export const LoginSchema = z.object({
    usuario: z.string().trim().min(1),
    password: z.string().min(1),
}).strict()
