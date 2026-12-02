# Clínica InnovaSalud — Guía de ejecución

Sistema web de reserva de citas médicas. Frontend en Angular, backend en Spring Boot (Java 17) y base de datos MySQL.

Hay dos formas de probarlo: en línea (sin instalar nada) o en el computador.

---

## Opción A: versión en línea

Abrir en el navegador:

**https://proyecto-clinica-dwi.vercel.app/**

Iniciar sesión con alguna de las [cuentas de prueba](#cuentas-de-prueba).

---

## Opción B: ejecutar en el computador

### 1. Requisitos

| Herramienta | Versión |
|---|---|
| Java (JDK) | 17 o superior |
| MySQL Server | 8.x, encendido en el puerto 3306 |
| Node.js | Versión LTS reciente |

### 2. Descomprimir el proyecto

Descomprimir el archivo `.zip` en una carpeta. Dentro deben verse las carpetas `clinica-angular` y `clinica-backend` y el archivo `TrabajoDWI-BD.sql`.

### 3. Crear la base de datos

Ejecutar el script `TrabajoDWI-BD.sql` (crea la base `trabajoDWI_clinicacitas`). Desde la carpeta donde se descomprimió el proyecto:

```bash
mysql -u root -p < TrabajoDWI-BD.sql
```

También puede abrirse y ejecutarse desde MySQL Workbench.

Luego, en `clinica-backend/src/main/resources/application.properties`, escribir el usuario y la contraseña de MySQL del equipo:

```properties
spring.datasource.username=TU_USUARIO
spring.datasource.password=TU_CONTRASEÑA
```

Las tablas y los datos de demostración se crean solos al iniciar el backend.

### 4. Iniciar el backend

Requiere la variable `JWT_SECRET` (mínimo 32 caracteres).

**Windows (PowerShell):**

```powershell
cd clinica-backend
$env:JWT_SECRET = "ClinicaDWI-2026-clave-super-segura-xyz"
.\mvnw.cmd spring-boot:run
```

**macOS / Linux:**

```bash
cd clinica-backend
export JWT_SECRET="ClinicaDWI-2026-clave-super-segura-xyz"
./mvnw spring-boot:run
```

Está listo cuando aparece `Started ClinicaBackendApplication`. Queda en `http://localhost:8080`. Dejar esa terminal abierta.

### 5. Iniciar el frontend

En otra terminal, desde la carpeta principal del proyecto:

```bash
cd clinica-angular
npm install
npm start
```

### 6. Abrir la aplicación

Entrar a **http://localhost:4200** e iniciar sesión.

---

## Cuentas de prueba

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | `admin@clinica.com` | `sallo123` |
| Paciente | `mlopez@gmail.com` | `lopez123` |
| Paciente | `carlos@gmail.com` | `carlos123` |

También se puede crear una cuenta de paciente desde **«¿No tienes cuenta? Crea una aquí»**.
