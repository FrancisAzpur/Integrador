// Launcher para backend
// Permite ejecutar `node app.js` desde el directorio raiz del repositorio.
require('path');
require('module');
require('fs');

try {
  require('./Integrador_Estacionamiento_LosPortales/int_vr1/int/backend/app.js');
} catch (e) {
  console.error('No se pudo iniciar el backend desde el lanzador raíz.');
  console.error('Asegúrate de que la ruta relativa es correcta o ejecuta desde: int_vr1/int/backend');
  console.error(e && e.stack ? e.stack : e);
  process.exit(1);
}
