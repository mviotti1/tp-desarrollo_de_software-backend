/*
el sort es obligatorio al paginar: cada pagina es una consulta distinta y sin un orden
explicito Mongo no garantiza el orden entre una y otra, asi que un documento puede salir
repetido en dos paginas o no aparecer en ninguna.
el _id va como desempate porque createdAt no alcanza: el seed inserta con insertMany y
varios documentos comparten el milisegundo. el _id es unico, y como arranca con un
timestamp desempata en la misma direccion (mas nuevo primero).
populate es opcional: se aplica solo a los documentos de la pagina, no al conteo
*/
export function paginar(model, filtro, page = 1, limit = 10, sort = { createdAt: -1, _id: -1 }, populate) {
    const skip = (page - 1) * limit //pagina 3 de a 5 -> saltear 10
    const consulta = model.find(filtro).sort(sort).skip(skip).limit(limit)
    //los documentos de la pagina y el total del filtro, en paralelo y con el mismo filtro
    return Promise.all([
        populate ? consulta.populate(populate) : consulta,
        model.countDocuments(filtro)
    ])
        .then(([documentos, total]) => ({
            documentos,
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit) //23 documentos de a 5 -> 4.6 -> 5 paginas
        }))
}
