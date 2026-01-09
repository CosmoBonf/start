import { AuthService } from '../services/index.js';
// use este exemplo para criar o restante do sistema
class AuthController {
  async login(req, res) {
    console.log('Login attempt', req.body);
  } 
}

export default new AuthController();
