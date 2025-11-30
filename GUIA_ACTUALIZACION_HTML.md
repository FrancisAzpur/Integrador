# 🔧 Guía de Actualización de Referencias HTML

## 📋 **Archivos a Actualizar**

Debido a la reorganización del frontend, los siguientes archivos HTML necesitan actualizarse:

---

## 🔄 **CAMBIOS EN LAS RUTAS DE SCRIPTS**

### **Antes (Estructura plana):**
```html
<script src="../js/loginAdministrador.js"></script>
<script src="../js/utils.js"></script>
<script src="../js/notificaciones.js"></script>
```

### **Después (Estructura modular):**
```html
<!-- Autenticación -->
<script src="../js/auth/loginAdministrador.js"></script>

<!-- Módulos -->
<script src="../js/modules/utils.js"></script>
<script src="../js/modules/notificaciones.js"></script>

<!-- Páginas -->
<script src="../js/pages/administrador.js"></script>

<!-- Componentes -->
<script src="../js/components/facturaCliente.js"></script>

<!-- Servicios -->
<script src="../js/services/app.js"></script>
```

---

## 📝 **MAPEO DE ARCHIVOS (Viejo → Nuevo)**

### **Carpeta /auth/**
- `loginAdministrador.js` → `auth/loginAdministrador.js`
- `loginOperador.js` → `auth/loginOperador.js`
- `validacionPassword.js` → `auth/validacionPassword.js`

### **Carpeta /modules/**
- `filtros-reportes.js` → `modules/filtros-reportes.js`
- `notificaciones.js` → `modules/notificaciones.js`
- `ui-helpers.js` → `modules/ui-helpers.js`
- `utils.js` → `modules/utils.js`

### **Carpeta /pages/**
- `administrador.js` → `pages/administrador.js`
- `operario.js` → `pages/operario.js`
- `gestionarEspacios.js` → `pages/gestionarEspacios.js`
- `gestionarOperario.js` → `pages/gestionarOperario.js`
- `historialClientes.js` → `pages/historialClientes.js`
- `mostrarBD.js` → `pages/mostrarBD.js`
- `reporteAdministrador.js` → `pages/reporteAdministrador.js`

### **Carpeta /components/**
- `espacioContextMenu.js` → `components/espacioContextMenu.js`
- `espacioModal.js` → `components/espacioModal.js`
- `facturaCliente.js` → `components/facturaCliente.js`
- `reporteSelector.js` → `components/reporteSelector.js`

### **Carpeta /services/**
- `registroEntrada.js` → `services/registroEntrada.js`
- `registroSalida.js` → `services/registroSalida.js`
- `reporteModulos.js` → `services/reporteModulos.js`
- `app.js` → `services/app.js`

### **❌ ELIMINADOS (archivos duplicados):**
- ~~`validacionPassword_backend.js`~~ → Usar `auth/validacionPassword.js`
- ~~`reporteModulos_backend.js`~~ → Usar `services/reporteModulos.js`

---

## 🔍 **ARCHIVOS HTML QUE DEBEN ACTUALIZARSE**

Busca y reemplaza en los siguientes archivos:

### **1. loginAdministrador.html**
```html
<!-- ANTES -->
<script src="../js/loginAdministrador.js"></script>

<!-- DESPUÉS -->
<script src="../js/auth/loginAdministrador.js"></script>
```

### **2. loginOperario.html**
```html
<!-- ANTES -->
<script src="../js/loginOperador.js"></script>

<!-- DESPUÉS -->
<script src="../js/auth/loginOperador.js"></script>
```

### **3. administrador.html**
```html
<!-- ANTES -->
<script src="../js/utils.js"></script>
<script src="../js/notificaciones.js"></script>
<script src="../js/administrador.js"></script>

<!-- DESPUÉS -->
<script src="../js/modules/utils.js"></script>
<script src="../js/modules/notificaciones.js"></script>
<script src="../js/pages/administrador.js"></script>
```

### **4. operario.html**
```html
<!-- ANTES -->
<script src="../js/utils.js"></script>
<script src="../js/operario.js"></script>

<!-- DESPUÉS -->
<script src="../js/modules/utils.js"></script>
<script src="../js/pages/operario.js"></script>
```

### **5. gestionarEspacios.html**
```html
<!-- ANTES -->
<script src="../js/utils.js"></script>
<script src="../js/notificaciones.js"></script>
<script src="../js/espacioContextMenu.js"></script>
<script src="../js/espacioModal.js"></script>
<script src="../js/gestionarEspacios.js"></script>

<!-- DESPUÉS -->
<script src="../js/modules/utils.js"></script>
<script src="../js/modules/notificaciones.js"></script>
<script src="../js/components/espacioContextMenu.js"></script>
<script src="../js/components/espacioModal.js"></script>
<script src="../js/pages/gestionarEspacios.js"></script>
```

### **6. reporteAdministrador.html**
```html
<!-- ANTES -->
<script src="../js/utils.js"></script>
<script src="../js/filtros-reportes.js"></script>
<script src="../js/reporteSelector.js"></script>
<script src="../js/reporteModulos.js"></script>
<script src="../js/reporteAdministrador.js"></script>

<!-- DESPUÉS -->
<script src="../js/modules/utils.js"></script>
<script src="../js/modules/filtros-reportes.js"></script>
<script src="../js/components/reporteSelector.js"></script>
<script src="../js/services/reporteModulos.js"></script>
<script src="../js/pages/reporteAdministrador.js"></script>
```

### **7. RegistrarEntradaVehiculo.html**
```html
<!-- ANTES -->
<script src="../js/app.js"></script>
<script src="../js/registroEntrada.js"></script>

<!-- DESPUÉS -->
<script src="../js/services/app.js"></script>
<script src="../js/services/registroEntrada.js"></script>
```

### **8. RegistrarSalidaVehiculo.html**
```html
<!-- ANTES -->
<script src="../js/app.js"></script>
<script src="../js/registroSalida.js"></script>

<!-- DESPUÉS -->
<script src="../js/services/app.js"></script>
<script src="../js/services/registroSalida.js"></script>
```

### **9. facturaCliente.html**
```html
<!-- ANTES -->
<script src="../js/utils.js"></script>
<script src="../js/facturaCliente.js"></script>

<!-- DESPUÉS -->
<script src="../js/modules/utils.js"></script>
<script src="../js/components/facturaCliente.js"></script>
```

### **10. historialClientes.html**
```html
<!-- ANTES -->
<script src="../js/utils.js"></script>
<script src="../js/historialClientes.js"></script>

<!-- DESPUÉS -->
<script src="../js/modules/utils.js"></script>
<script src="../js/pages/historialClientes.js"></script>
```

### **11. gestionarOperario.html**
```html
<!-- ANTES -->
<script src="../js/utils.js"></script>
<script src="../js/validacionPassword.js"></script>
<script src="../js/gestionarOperario.js"></script>

<!-- DESPUÉS -->
<script src="../js/modules/utils.js"></script>
<script src="../js/auth/validacionPassword.js"></script>
<script src="../js/pages/gestionarOperario.js"></script>
```

### **12. mostrarBD.html**
```html
<!-- ANTES -->
<script src="../js/mostrarBD.js"></script>

<!-- DESPUÉS -->
<script src="../js/pages/mostrarBD.js"></script>
```

---

## 🛠️ **COMANDO PARA BUSCAR REFERENCIAS**

Usa este comando PowerShell para encontrar todos los archivos HTML que referencian los JS movidos:

```powershell
# Buscar referencias a archivos JS
Get-ChildItem -Path "d:\Francis Miles\UTP\CURSOS\INTEGRADOR SISTEMAS SOFTWARE\CodigoPortales\Estacionamiento_Los_Portales\code\int\frontend\pages" -Filter "*.html" | Select-String -Pattern '<script src="\.\./js/[^/]+\.js"'
```

---

## ✅ **VERIFICACIÓN POST-ACTUALIZACIÓN**

Después de actualizar los HTML, verifica:

1. ✅ Abre cada página HTML en el navegador
2. ✅ Revisa la consola (F12) para errores 404
3. ✅ Verifica que todos los scripts se carguen correctamente
4. ✅ Prueba la funcionalidad de cada página

---

## 📌 **NOTA IMPORTANTE**

Si encuentras errores del tipo:
```
GET http://localhost:3000/js/utils.js net::ERR_ABORTED 404 (Not Found)
```

Significa que el HTML no se actualizó correctamente. Verifica que la ruta apunte a:
```html
<script src="../js/modules/utils.js"></script>
```

---

## 🎯 **PATRÓN DE ACTUALIZACIÓN RÁPIDA**

Usa este patrón de búsqueda y reemplazo en VSCode:

**Buscar:** `src="../js/([^/"]+)\.js"`  
**Reemplazar según carpeta:**
- Auth: `src="../js/auth/$1.js"`
- Módulos: `src="../js/modules/$1.js"`
- Páginas: `src="../js/pages/$1.js"`
- Componentes: `src="../js/components/$1.js"`
- Servicios: `src="../js/services/$1.js"`

---

¡Con esto todos los archivos HTML estarán actualizados! 🚀
