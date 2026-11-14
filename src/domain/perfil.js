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
