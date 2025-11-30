# CONFIGURACIÓN DE VS CODE - Sistema de Estacionamiento

## ✅ VERIFICACIÓN COMPLETADA

### Estado Actual del Sistema

**Backend (Node.js)**
- ✅ Node.js: v22.20.0
- ✅ npm: 10.9.3
- ✅ Todas las dependencias instaladas correctamente
- ✅ Servidor funcionando en http://localhost:3000
- ✅ Conexión a base de datos: OK

**Dependencias Instaladas**
```
├── bcrypt@5.1.1           (Encriptación de contraseñas)
├── cookie-parser@1.4.7    (Manejo de cookies)
├── cors@2.8.5             (Permitir peticiones cross-origin)
├── dotenv@16.6.1          (Variables de entorno)
├── express@4.21.2         (Framework web)
├── express-validator@7.3.1 (Validación de datos)
├── jsonwebtoken@9.0.2     (Autenticación JWT)
├── mysql2@3.15.3          (Conexión a MySQL)
├── nodemon@3.1.10         (Auto-restart en desarrollo)
└── winston@3.18.3         (Sistema de logs)
```

---

## 🔌 EXTENSIONES RECOMENDADAS PARA VS CODE

### Extensiones Esenciales

#### 1. **ESLint** 
- ID: `dbaeumer.vscode-eslint`
- Para: Análisis de código JavaScript
- Comando: `ext install dbaeumer.vscode-eslint`

#### 2. **Prettier - Code formatter**
- ID: `esbenp.prettier-vscode`
- Para: Formateo automático de código
- Comando: `ext install esbenp.prettier-vscode`

#### 3. **MySQL** (Weijan Chen)
- ID: `cweijan.vscode-mysql-client2`
- Para: Gestión de base de datos MySQL directamente desde VS Code
- Comando: `ext install cweijan.vscode-mysql-client2`

#### 4. **Thunder Client**
- ID: `rangav.vscode-thunder-client`
- Para: Probar APIs REST (alternativa a Postman)
- Comando: `ext install rangav.vscode-thunder-client`

#### 5. **Live Server**
- ID: `ritwickdey.liveserver`
- Para: Servidor local con auto-recarga para frontend
- Comando: `ext install ritwickdey.liveserver`

### Extensiones Adicionales (Útiles)

#### 6. **JavaScript (ES6) code snippets**
- ID: `xabikos.javascriptsnippets`
- Para: Snippets de código JavaScript
- Comando: `ext install xabikos.javascriptsnippets`

#### 7. **Path Intellisense**
- ID: `christian-kohler.path-intellisense`
- Para: Autocompletado de rutas de archivos
- Comando: `ext install christian-kohler.path-intellisense`

#### 8. **Auto Rename Tag**
- ID: `formulahendry.auto-rename-tag`
- Para: Renombrar etiquetas HTML automáticamente
- Comando: `ext install formulahendry.auto-rename-tag`

#### 9. **Git History**
- ID: `donjayamanne.githistory`
- Para: Ver historial de Git
- Comando: `ext install donjayamanne.githistory`

#### 10. **Better Comments**
- ID: `aaron-bond.better-comments`
- Para: Mejorar visualización de comentarios
- Comando: `ext install aaron-bond.better-comments`

---

## 🚀 INSTALACIÓN RÁPIDA DE EXTENSIONES

### Opción 1: Instalación Automática por ID

Abre la **paleta de comandos** (`Ctrl+Shift+P`) y ejecuta:
```
Extensions: Install Extensions
```

Luego busca cada extensión por su ID.

### Opción 2: Comando desde Terminal Integrada

Pega estos comandos en la terminal de VS Code:

```bash
code --install-extension dbaeumer.vscode-eslint
code --install-extension esbenp.prettier-vscode
code --install-extension cweijan.vscode-mysql-client2
code --install-extension rangav.vscode-thunder-client
code --install-extension ritwickdey.liveserver
code --install-extension xabikos.javascriptsnippets
code --install-extension christian-kohler.path-intellisense
code --install-extension formulahendry.auto-rename-tag
code --install-extension donjayamanne.githistory
code --install-extension aaron-bond.better-comments
```

---

## ⚙️ CONFIGURACIÓN RECOMENDADA DE VS CODE

Crea/edita el archivo `.vscode/settings.json` en la raíz del proyecto:

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.tabSize": 2,
  "editor.detectIndentation": true,
  "files.autoSave": "afterDelay",
  "files.autoSaveDelay": 1000,
  "javascript.updateImportsOnFileMove.enabled": "always",
  "liveServer.settings.port": 5500,
  "liveServer.settings.root": "/code/int/frontend",
  "mysql.mysqlPath": "mysql",
  "[javascript]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "[json]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "[html]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  }
}
```

---

## 🔧 COMANDOS ÚTILES PARA EL PROYECTO

### Servidor Backend

```bash
# Iniciar servidor (modo normal)
cd code/int/backend
node app.js

# Iniciar servidor (modo desarrollo con auto-restart)
npm run dev

# Instalar/reinstalar dependencias
npm install

# Verificar dependencias instaladas
npm list --depth=0
```

### Scripts de Utilidad

```bash
# Verificar estado de la base de datos
node verificar-estados.js

# Ver estructura de tablas
node verificar-estructura.js

# Exportar base de datos completa
node exportar-base-datos.js

# Actualizar ENUM de estados (si es necesario)
node actualizar-enum.js
```

### Frontend

1. Abre `code/int/frontend/index.html` con Live Server
2. O simplemente abre en el navegador: `http://localhost:5500/index.html`

---

## 📦 SI NECESITAS REINSTALAR DEPENDENCIAS

Si en algún momento las dependencias se corrompen o necesitas reinstalarlas:

```bash
cd code/int/backend

# Eliminar node_modules y package-lock.json
Remove-Item -Recurse -Force node_modules
Remove-Item -Force package-lock.json

# Reinstalar todo
npm install
```

---

## 🗄️ CONFIGURACIÓN DE MYSQL EN VS CODE

Después de instalar la extensión MySQL:

1. Click en el ícono de MySQL en la barra lateral
2. Click en "+" para agregar conexión
3. Configurar:
   - **Host**: localhost
   - **Port**: 3306
   - **User**: root
   - **Password**: (tu contraseña de MySQL)
   - **Database**: ParkingDB

---

## 🌐 PUERTOS UTILIZADOS

- **Backend**: http://localhost:3000
- **Frontend (Live Server)**: http://localhost:5500
- **MySQL**: localhost:3306

---

## ✅ TODO ESTÁ LISTO PARA TRABAJAR

### Estado actual:
- ✅ VS Code instalado
- ✅ Node.js y npm funcionando
- ✅ Dependencias del proyecto instaladas
- ✅ Servidor backend corriendo
- ✅ Base de datos conectada

### Lo que necesitas hacer:
1. Instalar las extensiones recomendadas (opcional pero muy útil)
2. Configurar la conexión a MySQL en VS Code (si instalas la extensión)
3. ¡Ya puedes trabajar en el proyecto!

---

## 🆘 SOLUCIÓN DE PROBLEMAS

### Si el servidor no inicia:
```bash
# Verificar que no hay otro proceso usando el puerto 3000
netstat -ano | findstr :3000

# Si hay uno, terminarlo (reemplaza PID con el número del proceso)
taskkill /PID <PID> /F

# Reiniciar servidor
node app.js
```

### Si hay errores de MySQL:
```bash
# Verificar que MySQL está corriendo
mysql -u root -p

# Si no puede conectar, iniciar servicio MySQL
net start MySQL80
```

### Si faltan módulos:
```bash
npm install
```

---

**Fecha**: 29 de Noviembre de 2025
**Estado**: ✅ Sistema verificado y funcionando correctamente
