import { AuthService } from "../services/authService.js";

export class AuthController {
    constructor({
        authService = new AuthService()
    } = {}) {
        this.authService = authService;
    }

    login = (req,res,next) => {
        return this.authService.login(req.body)
            .then(sesion =>
                res.status(200).json({ status: "success", data: sesion })
            )
    }
}
