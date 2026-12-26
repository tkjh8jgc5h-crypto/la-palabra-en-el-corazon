# La Palabra en el corazón · Trigales
La raíz conserva la versión local de GitHub Pages. La carpeta public contiene la versión sincronizada mediante Cloudflare Workers.

## Activación de Cloudflare Workers
1. Workers & Pages → Create application → Import a Git repository → selecciona este repositorio.
2. Nombre: la-palabra-en-el-corazon. Rama de producción: main. Comando de compilación vacío. Comando de implementación: npx wrangler deploy.
3. Usa una base D1 nueva y binding DB (Wrangler puede aprovisionarla mediante la configuración). No reutilices el binding de otra aplicación.
4. Settings → Variables and Secrets → Secret PALABRA_PASSWORD, contraseña aleatoria privada de al menos 20 caracteres, preferentemente 24 o más. No la escribas en GitHub. Despliega la configuración.
5. Accede a la URL workers.dev desde cada dispositivo y usa la misma contraseña. El progreso, historial, fecha de inicio y meta se sincronizan. Los textos de Logos se importan localmente en cada navegador, y no se transfieren al servidor.
6. Para migrar el progreso anterior, exporta una copia desde la versión GitHub Pages e impórtala en la versión Cloudflare desde Ajustes, antes de practicar. En los demás dispositivos usa Ajustes → Cargar archivo de textos RVR1960 para importar únicamente los textos del JSON privado, sin alterar el progreso sincronizado. No importes una copia antigua después de comenzar a practicar.
7. La versión sincronizada usa una sola cuenta privada. No hay contraseñas ni textos bíblicos en el repositorio.

Las pruebas unitarias de sincronización se ejecutan con npm test. La configuración requiere desplegar el Worker y su base de datos en la cuenta Cloudflare del usuario.
