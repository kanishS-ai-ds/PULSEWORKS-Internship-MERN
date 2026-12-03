# Student Management frontend

## Run locally

```powershell
cd frontend
npm install
npm run dev
```

The Vite development server runs at `http://127.0.0.1:5176`. Start the backend
on port 5001 to avoid conflicts with another local project:

```powershell
$env:PORT = "5001"
node server.js
```

To use another API URL, set `VITE_API_BASE_URL` to the users endpoint (for
example, `http://localhost:5001/api/users`) before starting Vite.

The client uses Axios and the backend's `/api/users` endpoints. Profile images
are sent as multipart form data in the `image` field. The current backend
delete middleware requires `role: "admin"` in the DELETE request body; the
client sends that payload and displays any API error response.
