import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const loadRoutes = (app) => {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  const routesDir = path.join(__dirname, 'routes');

  // eslint-disable-next-line node/no-unsupported-features/node-builtins
  fs.promises
    .readdir(routesDir)
    // eslint-disable-next-line promise/always-return
    .then((files) => {
      files.forEach(async (file) => {
        if (file.endsWith('.js')) {
          process.env.DEVELOP === 'dev' ? console.log('🚀 --> ', file) : '';
          const routePath = pathToFileURL(path.join(routesDir, file)).href;
          try {
            const routeModule = await import(routePath);
            if (routeModule.default) {
              routeModule.default(app);
            }
          } catch (err) {
            console.error(`Erro ao importar o módulo ${routePath}:`, err);
          }
        }
      });
    })
    .catch((err) => {
      console.error(`Erro ao ler o diretório ${routesDir}:`, err);
    });
};

export default loadRoutes;