export class Colaboracion {
    id_proyecto;
    id_perfil;//por que perfil del proyecto entro: lo define la postulacion aceptada
    id_colaboradora;
    anonima;

    constructor(id_proyecto, id_perfil, id_colaboradora, anonima = false){
        this.id_proyecto=id_proyecto;
        this.id_perfil=id_perfil;
        this.id_colaboradora=id_colaboradora;
        this.anonima=anonima;
    }
}
