# Full Stack Open - Part 4

Exercises **4.1 to 4.23**: structuring the backend, testing it, and token
authentication.

- `server/` - Express application: blog list, users, login and JWT tokens.
- `apps/bloglist/` - React frontend that reads the list of blogs.
- `verify.mjs` - the local verification of the delivery (see below).

## What is inside

| Exercise | What it delivers |
|---|---|
| 4.1 - 4.2 | The Express application and the npm scripts (`start`, `dev`) |
| 4.3 - 4.7 | The list helpers (`createBlog`, `findBlogById`, `updateBlog`, `removeBlog`, `addBlogToUser`) with their unit tests |
| 4.8 - 4.12 | The CRUD routes of the blog list and their integration tests |
| 4.13 - 4.14 | The blogs of one author, the pagination, and the error middleware |
| 4.15 - 4.16 | The user model, the users routes and the command line tool `mongo.js` |
| 4.17 - 4.20 | Listing, reading, updating and deleting users |
| 4.21 - 4.23 | The login, the token, the authentication middleware and the expiry |

## How to run it

```bash
npm install
npm test          # with a real MongoDB in a container
npm run lint      # ESLint without warnings
npm run build     # production build of the frontend
npm start         # the server on http://127.0.0.1:3001
```

The server needs a MongoDB. The quickest way is the compose file:

```bash
docker compose up
```

## How it is verified

`node verify.mjs` runs, in order and stopping at the first failure:

1. `npm test` (with a real MongoDB in a container)
2. `npm run lint`
3. `npm run build`
4. `docker build`
5. `docker compose up`
6. HTTP probes of `/healthz`, `/api/blogs` and the served frontend

It exits with code 0 only if everything passes. It is the same check the CI
workflow runs, executable on any machine with Node and Docker.

## Design system

All the applications of parts 1, 2, 3 and 4 share **one stylesheet**,
`src/styles.css`, copied byte for byte into every app. That file is the whole
system: plain CSS, because the course does not introduce a CSS framework.

- **Tokens, not magic numbers.** One accent, one danger and one success
  colour; a fluid type scale (`clamp`) and a spacing scale.
- **Light and dark** come from the same tokens through `prefers-color-scheme`.
- **Responsive by construction.** The container is fluid and capped at `60rem`,
  rows wrap instead of overflowing, and every interactive target is at least
  `44px` tall. Measured at 375, 768, 1024 and 1440 px: no horizontal overflow.
- **Three building blocks.** `.card` (a raised group), `.row` (a label/value
  line) and `.alert` (one shape, two colours) are the only components, so the
  parts look like one product.
- **Accessible by default.** Visible focus rings, labels bound to their inputs
  and `prefers-reduced-motion` support.

## Who did what

- **Randolf Joan** - owner, architect and supervisor: takes the decisions,
  reviews the diff and is the one who submits the delivery to the course.
- **ATLAS** - AI engineer: reads the literal statement of each exercise,
  implements it, writes the tests that prove it, packs it in Docker and
  verifies the result by running it.

The reasoning behind each decision is in the commit history and in the
comments of the source files.

## Notes and limits

- The passwords are stored hashed with bcrypt, and the user objects returned
  by the API never carry the hash.
- The token is signed with `SECRET` and expires after `TOKEN_TIME` (one hour
  by default). Both come from the environment.
- The command line tool `server/mongo.js` reads the password from its first
  argument: it is never committed.
- The CI workflow of GitHub could not be executed while the account was
  locked by a billing issue, so the local verifier is the published proof.

## License and credits

Course material: Full Stack Open, University of Helsinki (Creative Commons
licensed). The solution code in this repository is original work.
