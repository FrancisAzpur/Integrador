// Launcher secundario para permitir `node app.js` dentro de la carpeta hija.
try {
  require('./int_vr1/int/backend/app.js');
} catch (e) {
  console.error('Error iniciando backend desde launcher hijo.');
  console.error('Ejecute desde int_vr1/int/backend o verifique ruta relativa.');
  console.error(e && e.stack ? e.stack : e);
  process.exit(1);
}
