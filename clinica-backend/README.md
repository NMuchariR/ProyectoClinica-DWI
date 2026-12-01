# Clinica Backend

## Configuración local

El backend requiere la variable de entorno `JWT_SECRET`. Debe tener al menos 32 caracteres y no debe escribirse en el código fuente.

La conexión local de MySQL se mantiene así:

- Base de datos: `trabajoDWI_clinicacitas`
- Usuario: `root`
- Contraseña: `123456`

## Ejecutar en Windows PowerShell

Desde esta carpeta:

```powershell
$env:JWT_SECRET = "pon-aqui-una-clave-segura-de-al-menos-32-caracteres"
.\mvnw.cmd spring-boot:run
```

También puedes generar y ejecutar el JAR:

```powershell
$env:JWT_SECRET = "pon-aqui-una-clave-segura-de-al-menos-32-caracteres"
.\mvnw.cmd clean package
java -jar target\clinica-backend-0.0.1-SNAPSHOT.jar
```

Antes de iniciar, asegúrate de que MySQL esté activo y que exista la base de datos configurada.
