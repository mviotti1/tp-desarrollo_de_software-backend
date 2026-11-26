/*
un mensaje relaciona al colectivo que lo envia con la colaboradora que lo recibe, y nada
mas: no esta atado a un proyecto ni a un perfil.
tampoco guarda si fue leido: eso es de la notificacion que se genera al crearlo
*/
export class Mensaje {
    id_colectivo;
    id_colaboradora;
    contenido;

    constructor(id_colectivo, id_colaboradora, contenido){
        this.id_colectivo=id_colectivo;
        this.id_colaboradora=id_colaboradora;
        this.contenido=contenido;
    }
}
