
export class Perfil {
    id;
    descripcion;
    habilidadesRequeridas;
    habilidadesOpcionales;
    tipoCompromiso;
    modalidadColaboracion;

    constructor(descripcion, habilidadesRequeridas, habilidadesOpcionales, tipoCompromiso, modalidadColaboracion){
        this.descripcion=descripcion;
        this.habilidadesRequeridas=habilidadesRequeridas;//asumimos que ya recibimos los codigos normalizados
        this.habilidadesOpcionales=habilidadesOpcionales;
        this.tipoCompromiso=tipoCompromiso;
        this.modalidadColaboracion=modalidadColaboracion;
    }

}