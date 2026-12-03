# Authentication Flow and Folder Structure

## Flowchart

```mermaid
flowchart TD
    A[Register: name, email, password] --> B[Validate input]
    B --> C{Email already registered?}
    C -- Yes --> D[Return conflict]
    C -- No --> E[Hash password with bcrypt]
    E --> F[Create user in MongoDB with passwordHash]
    F --> G[Return success without password fields]

    H[Login: email, password] --> I[Find user by email]
    I --> J{User found?}
    J -- No --> K[Return generic unauthorized response]
    J -- Yes --> L[Compare password with bcrypt]
    L --> M{Password matches?}
    M -- No --> K
    M -- Yes --> N[Sign JWT with user ID and role]
    N --> O[Set JWT in HttpOnly cookie]
    O --> P[Return login success]

    Q[Request to protected route] --> R[Read JWT from cookie]
    R --> S{JWT valid and not expired?}
    S -- No --> T[Return unauthorized]
    S -- Yes --> U[Identify user from token and load current user]
    U --> V{User still exists and is active?}
    V -- No --> T
    V -- Yes --> W{Required role allowed?}
    W -- No --> X[Return forbidden]
    W -- Yes --> Y[Run route handler]

    Z[Logout] --> AA[Clear cookie with matching cookie options]
    AA --> AB[Return logout success]
```

## Suggested backend structure

This keeps the current Express/Mongoose layout and adds focused authentication modules:

```text
backend/
├── config/
│   └── cloudinary.js             # Existing
├── controllers/
│   └── authController.js         # Register, login, logout handlers
├── middleware/
│   ├── authenticate.js           # Verify cookie JWT; set req.user
│   ├── authorizeRole.js          # Restrict routes by req.user.role
│   ├── checkRole.js              # Existing; replace with authorizeRole.js
│   ├── logger.js                 # Existing
│   └── upload.js                 # Existing
├── models/
│   └── userModel.js              # Add required passwordHash field
├── routes/
│   ├── authRoutes.js             # POST /register, /login, /logout
│   └── userRoutes.js             # Existing user routes; protect as needed
├── .env                          # MONGO_URI, JWT_SECRET, COOKIE settings
├── server.js                     # Connect DB, enable cookie-parser, mount routes
└── package.json                  # Existing bcrypt, jsonwebtoken,
                                  # cookie-parser dependencies
```

## Implementation notes

- Store only a bcrypt hash (for example, `passwordHash`); never return it in API responses.
- Do not accept `role` from public registration input. Assign the default role on the server; grant elevated roles only through a trusted administrative process.
- Configure the JWT cookie as `httpOnly`, `secure` in production, and with an appropriate `sameSite` policy and expiry. Use the same path/domain options when clearing it at logout.
- Put the authenticated user identity on `req.user` after JWT verification. Role checks should use this verified identity, not request-body fields.
- Apply authentication before role authorization on protected routes. Return `401` for missing/invalid authentication and `403` for an authenticated user without the required role.
- If the frontend is cross-origin, configure credentialed CORS and send requests with credentials so the browser includes the cookie.
