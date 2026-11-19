# Usamos la imagen oficial y ligera de Node.js 18
FROM node:18-alpine

# Establecemos el directorio de trabajo dentro del contenedor
WORKDIR /app

# Copiamos primero los archivos de configuración de paquetes
COPY package*.json ./

# Instalamos solo dependencias de producción de forma determinista y rápida
RUN npm ci --omit=dev

# Copiamos el resto del código fuente (index.js, etc.)
COPY . .

# Exponemos el puerto que usa tu servidor Express
EXPOSE 3000

# Comando por defecto para iniciar la aplicación
CMD ["node", "index.js"]