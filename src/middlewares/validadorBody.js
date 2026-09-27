export function validadorBody (req, res, next) {
    




    const resultado = schema.safeParse(req.body)
    if(resultado.error){
        throw new BadRequestError("Datos inválidos", resultado.error.issues)
    }
    return resultado.data
}