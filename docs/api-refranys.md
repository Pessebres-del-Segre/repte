# API de refranys (pendent d'implementar al backend)

El frontend (edició 2026) funciona sense registre. El progrés de cada usuari
(refranys completats i vots) es guarda al navegador (`localStorage`):

- `repte.refranys.encerts`: llista d'ids de refranys completats
- `repte.refranys.vots`: `{ <id del QR>: <id del refrany votat> }`

Per tenir un **rànquing global** cal un backend. Quan existeixi, s'ha
d'informar la seva URL base a `proverbsApiUrl` (`src/environments/*.ts`).
Mentre estigui buida, els vots només es guarden en local i la pàgina
`/ranking` mostra només els vots de l'usuari.

## Endpoints esperats

| Mètode | Ruta | Cos / resposta |
|--------|------|----------------|
| `POST` | `{proverbsApiUrl}/votes/` | Cos: `{ "proverb_id": "3" }`. Suma un vot al refrany. |
| `GET`  | `{proverbsApiUrl}/ranking/` | `[ { "proverb_id": "3", "votes": 42 }, ... ]` |

Notes: sense autenticació, de manera que convé limitar-ne l'abús al servidor
(p. ex. per IP).

## QR

Cada QR ha d'apuntar a `https://pessebres-del-segre.github.io/repte/#/refrany/<id>`,
amb `<id>` igual a l'`id` de cada refrany a `src/app/data/proverbs.ts`.
