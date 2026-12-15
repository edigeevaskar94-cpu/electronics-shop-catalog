# Electronics Shop Catalog

Assignment 1 — Server-Side Programming Fundamentals with Node.js.
A small web server built only with Node.js built-in modules (no Express).
Resource: **products**. Filter field: **category**.

## Run

```bash
npm start        # http://localhost:3000
npm run dev      # restart on file changes
```

## Project structure

```
server.js            creates the server, connects modules
modules/storage.js   async read/write of data/products.json
modules/router.js    manual routing, static files, error handling
modules/validator.js validation of the POST body
modules/logger.js    request log to terminal and logs/requests.log
data/products.json   10 products
public/              frontend (index.html, style.css, app.js)
logs/requests.log    created automatically
```

## API

| Method | Path | Result |
|--------|------|--------|
| GET | `/` | HTML page |
| GET | `/style.css`, `/app.js` | static files |
| GET | `/api/products` | all products |
| GET | `/api/products?category=Laptops` | filtered products |
| GET | `/api/products/:id` | one product, 404 if not found |
| POST | `/api/products` | creates a product: 201, or 400 if invalid |

Errors are always JSON: `{ "error": "message" }`.
Wrong method on a known path returns 405 with an `Allow` header.
Unexpected errors return 500 `Internal Server Error`.