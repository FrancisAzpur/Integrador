// Launcher secundario para permitir `node app.js` dentro de la carpeta code.
try {
  require('./int/backend/app.js');
} catch (e) {
  console.error('Error iniciando backend desde launcher code/app.js');
  console.error('Ejecute desde code/int/backend o verifique ruta relativa.');
  console.error(e && e.stack ? e.stack : e);
  process.exit(1);
}
