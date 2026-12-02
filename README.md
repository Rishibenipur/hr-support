# Morrow Chat

A React, TypeScript, and Vite chat interface that streams assistant responses from the chat API.

## Getting started

1. Copy `.env.example` to `.env` and set `VITE_API_BASE_URL` to the API server's base URL. The default is `http://localhost:9834`.
2. Install dependencies with `npm install`.
3. Start the development server with `npm run dev`.

The chat page sends `POST /api/chat-response` with a JSON `question` and reads the server-sent event stream as it arrives.

## Project structure

- `src/pages` contains route-level page components.
- `src/components/chat` contains reusable chat UI components.
- `src/services` contains API integration.
- `src/types` contains shared TypeScript types.
