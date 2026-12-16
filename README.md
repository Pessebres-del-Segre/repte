# Refranys de Nadal · Artesa de Segre

Amb Node 20, executa `npm ci` i `npm start`. Arrenca FastAPI al port 8765
seguint el README de backend. El proxy d'Angular redirigeix /api/nadal al servidor.

- `/#/` obre el joc sense registre. Els encerts i les rondes es desen a localStorage
  per navegador i origen. Esborrar les dades del lloc esborra el recompte.
- `/#/admin` permet triar l'any i gestionar les botigues amb la clau del servidor.
  Copia l'enllaç de cada botiga des del domini públic per preparar els QR.
- `/#/juga/<id>` inicia una ronda. El nom es mostra si la botiga participa en la campanya activa.
  La llista de preguntes amb tres finals és a src/app/nadal/nadal.component.ts.
  Les propostes públiques entren a les votacions com a frases completes.

Proves del flux nou amb Chromium configurat com a CHROME_BIN:

```sh
npm test -- --watch=false --browsers=ChromeHeadless --include=src/app/app.component.spec.ts
```

Per servir el joc des de FastAPI, executa `npm run build` i configura NADAL_WEB
al servidor. Si el web es publica en un subdirectori, configura el base href
corresponent i redirigeix /api/nadal al backend a l'arrel del domini.
