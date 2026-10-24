
export class Perfil {
    id;
    descripcion;
    habilidadesRequeridas;
    habilidadesOpcionales;
    tipoCompromiso;
    modalidadColaboracion;
    idProyecto;
    eliminado;

    constructor(descripcion, habilidadesRequeridas, habilidadesOpcionales, tipoCompromiso, modalidadColaboracion, idProyecto, eliminado,id){
        this.descripcion=descripcion;
        this.habilidadesRequeridas=habilidadesRequeridas;//asumimos que ya recibimos los codigos normalizados
        this.habilidadesOpcionales=habilidadesOpcionales;
        this.tipoCompromiso=tipoCompromiso;
        this.modalidadColaboracion=modalidadColaboracion;
        this.idProyecto =idProyecto;
        this.eliminado=eliminado;
        this.id = id;
    }

}