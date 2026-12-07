# URL Shortener

A simple URL shortener built with Node.js and Express. It includes a small Persian RTL interface and stores links in a local JSON file.

## Features

- Create short links
- Redirect short links to their original URLs
- Count clicks
- List all created links
- Validate URLs (only HTTP and HTTPS)
- Reuse an existing short link when the same URL is submitted
- Persist data in `data/urls.json`

## Requirements

- Node.js 16 or newer
- npm

## Installation

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

For production-style start:

```bash
npm start
```

## API

### `GET /api/health`
Health check.

### `GET /api/urls`
Returns all shortened URLs.

### `POST /api/urls`
Create a short URL.

Request body:

```json
{
  "originalUrl": "https://example.com/a/long/path"
}
```

### `GET /:id`
Redirects to the original URL and increments its click count.

## Project structure

```text
url-shortener/
├── data/
│   └── urls.json
├── public/
│   ├── 404.html
│   ├── app.js
│   ├── index.html
│   └── styles.css
├── utils/
│   ├── storage.js
│   └── validateUrl.js
├── .gitignore
├── package.json
├── README.md
└── server.js
```

## Notes

This project uses a JSON file for learning purposes. For a deployed, multi-user service, replace file storage with a database such as MongoDB or PostgreSQL. JSON-file storage is not designed for concurrent writes or multiple server instances.

## Suggested next improvements

- Add delete and edit endpoints
- Add custom aliases
- Add expiration dates
- Add rate limiting
- Add automated tests
- Add MongoDB persistence
