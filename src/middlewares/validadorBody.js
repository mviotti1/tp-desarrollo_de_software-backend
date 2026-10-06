import { BadRequestError } from "../errors/AppError.js"

export function validadorBody(schema) {
    return (req, res, next) => {
        const resultado = schema.safeParse(req.body)
        if (!resultado.success) {
            return next(new BadRequestError("Datos inválidos"))
        }
        req.body = resultado.data
        next()
    }
}
