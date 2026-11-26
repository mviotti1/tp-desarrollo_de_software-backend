export class Perfil {
    descripcion;
    habilidadesRequeridas;
    habilidadesOpcionales;
    tipoCompromiso;
    modalidadColaboracion;
    estadoPostulaciones;
    fechaFinPostulaciones;
    cantidadColaboradoras;

    constructor(descripcion, habilidadesRequeridas, habilidadesOpcionales, tipoCompromiso, modalidadColaboracion, estadoPostulaciones = "abiertas", fechaFinPostulaciones, cantidadColaboradoras){
        this.descripcion=descripcion;
        this.habilidadesRequeridas=habilidadesRequeridas;//asumimos que ya recibimos los codigos normalizados
        this.habilidadesOpcionales=habilidadesOpcionales;
        this.tipoCompromiso=tipoCompromiso;
        this.modalidadColaboracion=modalidadColaboracion;
        this.estadoPostulaciones=estadoPostulaciones;
        this.fechaFinPostulaciones=fechaFinPostulaciones;
        this.cantidadColaboradoras=cantidadColaboradoras;
    }
}

/*
por que un perfil no recibe postulaciones: "cerradas" si el colectivo cerro la busqueda,
"vencida" si paso la fecha de cierre, o null si esta abierta. la fecha final incluye todo
ese dia. es una funcion y no un metodo de la clase porque los perfiles llegan de mongo o de
un populate como objetos, no como instancias de Perfil.
la usan la postulacion (que distingue los dos motivos en su error) y la busqueda de
colaboradoras compatibles de un colectivo
*/
export function motivoCierre(perfil, ahora = new Date()){
    if(perfil.estadoPostulaciones === 'cerradas'){
        return 'cerradas'
    }
    if(perfil.fechaFinPostulaciones){
        const fechaFin = new Date(perfil.fechaFinPostulaciones)
        fechaFin.setHours(23, 59, 59, 999)
        if(ahora > fechaFin){
            return 'vencida'
        }
    }
    return null
}
