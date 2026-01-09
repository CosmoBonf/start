import { AuthController } from '../controllers/index.js';
import { authenticate, validate } from '../middlewares/index.js';
import { validateLogin } from '../utils/validators.js';

export default (app) => {
  app.post('/auth/login', validate(validateLogin), AuthController.login);
  app.get('/auth/me', authenticate, AuthController.me);
  app.post('/auth/logout', AuthController.logout); // Não requer autenticação para limpar cookie
};