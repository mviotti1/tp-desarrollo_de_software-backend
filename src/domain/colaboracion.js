export class Colaboracion {
    id_proyecto;
    id_colaboradora;
    anonima;

    constructor(id_proyecto, id_colaboradora, anonima){
        this.id_proyecto=id_proyecto;
        this.id_colaboradora=id_colaboradora;
        this.anonima=anonima;
    }

    vistaPublica(){
        const vista = {
            _id: this._id,
            id_proyecto: this.id_proyecto,
            anonima: this.anonima,
        }
        if(!this.anonima){
            vista.id_colaboradora = this.id_colaboradora
        }
        return vista
    }
}
