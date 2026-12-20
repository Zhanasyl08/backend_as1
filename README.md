# Movies API
Zhanassyl Omar · SE-2538 · Student ID last digit 2 · Variant 2 (Movies)

## Run
Use Node.js 22 LTS or newer. From the project directory run

```sh
npm install
npm start
```

For automatic restarts use `npm run dev`. The default port is 3000.
Set `PORT` to change it. There are no external dependencies.

## Requests
Run the examples in Bash. After POST, copy the returned UUID into
`export ID='your-uuid'` before running the individual movie requests.
The list accepts an optional exact, case-insensitive genre filter.
Remove the query string to list all movies.

| Endpoint | Example | Status |
|---|---|---|
| `GET /` | `curl -i -X GET "http://localhost:3000/"` | 200 |
| `GET /api/movies` | `curl -i -X GET "http://localhost:3000/api/movies?genre=sci-fi"` | 200 |
| `POST /api/movies` | `curl -i -X POST "http://localhost:3000/api/movies" -H 'Content-Type: application/json' -d '{"title":"Solaris","genre":"Sci-Fi","year":1972,"rating":8}'` | 201 |
| `GET /api/movies/:id` | `curl -i -X GET "http://localhost:3000/api/movies/$ID"` | 200 |
| `PUT /api/movies/:id` | `curl -i -X PUT "http://localhost:3000/api/movies/$ID" -H 'Content-Type: application/json' -d '{"title":"Solaris","genre":"Drama"}'` | 200 |
| `PATCH /api/movies/:id` | `curl -i -X PATCH "http://localhost:3000/api/movies/$ID" -H 'Content-Type: application/json' -d '{"rating":8.3}'` | 200 |
| `DELETE /api/movies/:id` | `curl -i -X DELETE "http://localhost:3000/api/movies/$ID"` | 204 |

POST and PUT require non-empty strings for title and genre. Optional fields are
year (integer from 1888 through the current year) and rating (number from 0 through 10).
PUT drops omitted optional fields. PATCH keeps them. The server controls id,
createdAt and updatedAt. It ignores extra fields.

## Testing and storage
Import the JSON file from postman/ as a Postman v2.1 collection.
Run the requests in order. POST saves a new id for the following requests,
including DELETE. The last four requests check error responses.

The server reads data/movies.json on demand and creates an empty array if missing.
Run one server process per file. Writes are queued within that process.
