
export class Perfil {
    descripcion;
    habilidadesRequeridas;
    habilidadesOpcionales;
    tipoCompromiso;
    modalidadColaboracion;
    eliminado;

    constructor(descripcion, habilidadesRequeridas, habilidadesOpcionales, tipoCompromiso, modalidadColaboracion, eliminado,id){
        this.descripcion=descripcion;
        this.habilidadesRequeridas=habilidadesRequeridas;//asumimos que ya recibimos los codigos normalizados
        this.habilidadesOpcionales=habilidadesOpcionales;
        this.tipoCompromiso=tipoCompromiso;
        this.modalidadColaboracion=modalidadColaboracion;
        this.eliminado=eliminado;
        this.id = id;
    }

}