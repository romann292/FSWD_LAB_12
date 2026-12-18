# NovaStore E-Commerce (Lab 12 - React + Axios + NestJS + PostgreSQL)

**Student:** Roman Fatima (241878)

## 1. Create the PostgreSQL Database in pgAdmin 4

1. Open **pgAdmin 4** and enter your master password if prompted.
2. In the left **Browser** panel, expand **Servers** -> **PostgreSQL** (enter password `admin123` for user `postgres` if prompted).
3. Right-click **Databases** -> **Create** -> **Database...**
4. In the **Database** field, type `nest_ecommerce`.
5. Make sure **Owner** is `postgres`.
6. Click **Save**.

## 2. Setup & Run

```bash
npm install
npm run setup:env
npm run start:dev
```

The server runs on `http://localhost:3000/api` and automatically creates tables (`users`, `products`, `cart_items`, `orders`, `reviews`, `refresh_sessions`) via TypeORM `synchronize: true` and seeds initial demo accounts, products, and reviews on startup.

## 3. Seeded Demo Accounts

- Customer: `roman.fatima@students.au.edu.pk` / `student2026`
- Admin: `admin@novastore.edu.pk` / `admin123`

## 4. API Endpoints

- `GET /api/health` - Check PostgreSQL connection and table counts
- `POST /api/auth/signup` (or `/api/auth/register`) - Create account & issue JWT + refresh session
- `POST /api/auth/login` - Authenticate & store refresh session in `refresh_sessions`
- `POST /api/auth/refresh` - Rotate refresh token
- `POST /api/auth/logout` - Revoke active refresh session (Bearer token)
- `GET /api/auth/me` - Get authenticated profile (Bearer token)
- `GET /api/products` & `GET /api/products/:id` - List / view seeded products
- `POST /api/products`, `PATCH /api/products/:id`, `DELETE /api/products/:id` - Product CRUD
- `GET /api/store/cart`, `POST /api/store/cart/items`, `PATCH /api/store/cart/items/:productId`, `DELETE /api/store/cart/items/:productId`, `DELETE /api/store/cart` - Persistent PostgreSQL cart (Bearer token)
- `POST /api/store/orders`, `GET /api/store/orders`, `GET /api/store/orders/:orderNumber` - Persistent PostgreSQL orders (Bearer token)
- `GET /api/store/reviews`, `POST /api/store/reviews` - Persistent PostgreSQL reviews

## 5. Lab 12 - Connecting the React Frontend to the Backend with Axios

The React client (`client/`) now talks to the NestJS API using **Axios** instead of `fetch`.

### Files

| File | Purpose |
| --- | --- |
| `client/src/api/axiosClient.ts` | Shared Axios instance (`baseURL`, `timeout`, JSON headers), request & response interceptors, token storage |
| `client/src/api/storeApi.ts` | Service layer: every backend endpoint as an Axios call (`get`, `post`, `patch`, `delete`) |
| `client/src/App.tsx` | Uses `storeApi` for products, reviews, auth, cart and orders |
| `client/.env.example` | Optional `VITE_API_URL` to point Axios at a different backend |

### What the Axios client does

- **`axios.create()`** with `baseURL` = `VITE_API_URL` or `/api` (Vite proxies `/api` to `http://localhost:3000`).
- **Request interceptor** adds `Authorization: Bearer <accessToken>` automatically.
- **Response interceptor** unwraps the NestJS `{ success, data }` envelope and turns backend errors
  (e.g. validation messages, `Invalid email or password`) into readable messages shown in the UI.
- **Automatic token refresh**: on a `401` it calls `POST /api/auth/refresh` with the stored refresh token,
  saves the new tokens and retries the original request once. If refresh fails, the user is signed out.
- **Logout** calls `POST /api/auth/logout` so the refresh session is revoked in PostgreSQL.
- Backend responses are mapped to the frontend types (reviews list, cart rows, orders with totals).
- Items added to the cart before signing in are saved to the user's PostgreSQL cart after login.

### Endpoints used from the frontend via Axios

| Feature | Method & endpoint |
| --- | --- |
| API status badge | `GET /api/health` |
| Product catalogue | `GET /api/products`, `GET /api/products/:id` |
| Reviews | `GET /api/store/reviews`, `POST /api/store/reviews` |
| Sign up / Sign in / Profile | `POST /api/auth/signup`, `POST /api/auth/login`, `GET /api/auth/me` |
| Token refresh / Logout | `POST /api/auth/refresh`, `POST /api/auth/logout` |
| Cart | `GET /api/store/cart`, `POST /api/store/cart/items`, `PATCH /api/store/cart/items/:productId`, `DELETE /api/store/cart/items/:productId`, `DELETE /api/store/cart` |
| Orders | `POST /api/store/orders`, `GET /api/store/orders`, `GET /api/store/orders/:orderNumber` |

### Run the full stack

```bash
# Terminal 1 - backend (http://localhost:3000/api)
npm install
npm run setup:env
npm run start:dev

# Terminal 2 - frontend (http://localhost:5173)
cd client
npm install
npm run dev
```

Open `http://localhost:5173`. The navbar shows **API Connected** when Axios reaches the backend.
Sign in with the demo customer account above, add products to the cart, check out, and open **Orders**
to see the order saved in PostgreSQL.
