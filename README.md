# Movie streaming service

Vladislav Astashov, SE-2537. Advanced Databases (NoSQL), midterm, topic 6.

The home page shows the five most recent unfinished movies. Starting over creates a separate viewing. A user can have one open viewing and one rating per movie.

[Report](docs/midterm/Midterm_Astashov_SE-2537.pdf) · [Slides](docs/midterm/Midterm_Defense.pptx) · [Use cases](docs/midterm/UseCase.png) · [Sequence](docs/midterm/Sequence.png) · [CRD](docs/midterm/CRD.png) · [Run results](docs/midterm/results)

The WebStorm screenshots show a test run on a temporary MongoDB instance at `127.0.0.1:64074/movies`. The commands below use the default local port `27017` and a fresh database.

## 1. Start with a clean database

The project runs on Windows with PowerShell 7.6.9, MongoDB Community Server 9.0.8, mongosh 2.14.3, MongoDB Database Tools 100.20.1, Node.js 24.21.0, npm 11.19.0 and the MongoDB Node.js driver 6.21.0. Start the local server on port 27017. The local demo uses the default development setup without authentication. Open PowerShell at the repository root.

```powershell
node --version
mongosh --version
mongoimport --version
npm.cmd ci --prefix app --ignore-scripts --no-audit --no-fund
```

Use the files in `data/seed` to get the same results as the report. Pick an unused database name and keep this PowerShell window open.

```powershell
$database = "movie_midterm_demo"
node data/load.js $database
```

The script stops if the database already has collections. Error 121 is expected when the test tries to give a movie six stars. The last check should print `PASS: seed data checked`. Expect 500 users, 200 titles, 5,000 viewings and 1,000 ratings.

### Equivalent manual rebuild

The loader runs these commands. For a manual run use a separate empty database instead of reloading the previous one. Stop on any unexpected error.

```powershell
$database = "movie_midterm_manual"
mongosh $database --file schema/create_collections.js
mongosh $database --file schema/check_validation.js
mongoimport --db $database --collection users --file data/seed/users.json --jsonArray --stopOnError
mongoimport --db $database --collection titles --file data/seed/titles.json --jsonArray --stopOnError
mongoimport --db $database --collection watch_history --file data/seed/watch_history.json --jsonArray --stopOnError
mongosh $database --file data/insert_ratings.js
mongosh $database --file data/check_integrity.js
```

The first three collections use Extended JSON. `insert_ratings.js` converts the dates and scores before calling `insertMany`. Four `$lookup` checks find references to missing users or movies. The last script also checks the dates, movie copies, replays and rating totals.

## 2. Live demo

These two reads can be repeated. For the original output run them before the write queries and driver. Q01 returns w4482 first, while Q04 shows w41 as replaced and w1611 as open.

```powershell
mongosh $database --file queries/midterm/q01_resume.js
mongosh $database --file queries/midterm/q04_replays.js
```

## 3. Run the 15 queries in order

```powershell
$files = Get-ChildItem -LiteralPath queries/midterm -Filter 'q*.js' | Sort-Object Name
foreach ($file in $files) {
    Write-Host $file.Name
    mongosh $database --quiet --file $file.FullName
    if ($LASTEXITCODE -ne 0) { throw $file.Name }
}
mongosh $database --file data/check_integrity.js
```

| Query | A3 operation | Business question |
| --- | --- | --- |
| [Q01](queries/midterm/q01_resume.js) | 1 | Which five movies can Artem continue watching? |
| [Q02](queries/midterm/q02_plan.js) | 2 | Could Artem start a movie at 04:00 UTC on 31 December 2026? |
| [Q03](queries/midterm/q03_history.js) | 6 | What are the last 20 entries in Artem's watch history? |
| [Q04](queries/midterm/q04_replays.js) | 6 | Where did Artem stop each time he watched The Empty Island? |
| [Q05](queries/midterm/q05_details.js) | 4 | What is the average rating for The Empty Island? |
| [Q06](queries/midterm/q06_browse.js) | 7 | Which dramas or thrillers released after 2015 run for at most two hours? |
| [Q07](queries/midterm/q07_alternatives.js) | 7 | Which comedies or adventure movies are neither thrillers nor action movies? |
| [Q08](queries/midterm/q08_shortlist.js) | 7 | What else can I watch in under 100 minutes if I skip animation? |
| [Q09](queries/midterm/q09_my_ratings.js) | 8 | Which three movies did user u409 rate most recently? |
| [Q10](queries/midterm/q10_start.js) | 5 | How do I record Artem starting The Silent Lake? |
| [Q11](queries/midterm/q11_save.js) | 3 | Can I save another minute without overwriting newer progress? |
| [Q12](queries/midterm/q12_batch.js) | 5 | How do I save two movies that Artem started offline? |
| [Q13](queries/midterm/q13_remove.js) | 6 | How do I remove just the three test entries from Artem's history? |
| [Q14](queries/midterm/q14_edit_rating.js) | 8 | What happens to the average if a viewer changes 4 stars to 5? |
| [Q15](queries/midterm/q15_rename.js) | 4 | How do I correct a movie name everywhere it appears? |

Q02 uses an explicit playback time so the test remains repeatable after the saved membership expires. Q10 to Q13 form one test. Run them together. Q11 uses the old timestamp to reject a stale update. Q13 removes only the three temporary viewings for u374. Q14 changes one vote, then recalculates the movie's totals. Q15 updates a movie and the copies in its viewing history. These writes are separate on a standalone server. If a second write fails, rerun the corresponding script and the checks. Both repairs use fixed values or recomputation. A transaction on a replica set would give atomicity.

## 4. Run the driver

Set the environment variable only in the terminal. The example below builds a local URI from the selected database name. Keep credentials out of Git. The root `.env.example` is a placeholder.

```powershell
$env:MONGODB_URI = "mongodb://127.0.0.1:27017/$database"
node app/index.js
mongosh $database --file data/check_integrity.js
```

The app runs the Q01 read and Q11 progress update on a real open viewing. The first run advances w4482 from 5,073 to 5,133 seconds. It simulates a minute of playback at the recorded time. Each further run can advance the saved position again.

## Optional fresh random data

Run these only on a separate working copy. They replace the corresponding local JSON files. Random data changes the sample IDs, dates and relationships, so the fixed demonstration queries may need different filters. For the report and defense use the original committed snapshot.

```powershell
node data/generate.js
node data/generate_titles.js
node data/generate_watch_history.js
node data/generate_ratings.js
```

The first two scripts write the base users and titles under `data`. The next two write the import set under `data/seed`. The history generator varies plan lengths between 30, 90 and 180 days, bounded by registration. It favours the first 20 movies. In the snapshot, viewings span July to December 2026. Ratings sample 1,000 distinct completed user and movie pairs. This deliberately provides more votes for testing than the A3 forecast of one new vote per 20 plays. Rebuild a fresh database from the chosen snapshot.

For the comparison in the report I used [Netflix Help Center, How to hide titles from watch history](https://help.netflix.com/en/node/22205).
