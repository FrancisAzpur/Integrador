// Launcher para backend
// Permite ejecutar `node app.js` desde el directorio raiz del repositorio.
require('path');
require('module');
require('fs');
 // Intentar cargar el backend desde la ruta relativa correcta
try {
  require('./code/int/backend/app.js'); // Ruta corregida
} catch (e) {
  console.error('No se pudo iniciar el backend desde el lanzador raíz.');
  console.error('Asegúrate de que la ruta relativa es correcta o ejecuta desde: code/int/backend');
  console.error(e && e.stack ? e.stack : e);
  process.exit(1);
}
