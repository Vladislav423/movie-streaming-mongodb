const { execFileSync } = require("node:child_process");
const path = require("node:path");
const dbName = process.argv[2] || "movie_midterm";
if (!/^[A-Za-z][A-Za-z0-9_]{0,50}$/.test(dbName) || ["admin", "local", "config"].includes(dbName)) {
    throw new Error("Choose a project database name");
}

function run(tool, ...args) {
    execFileSync(tool, args, { cwd: path.resolve(__dirname, ".."), stdio: "inherit" });
}

function shell(...args) {
    run("mongosh", dbName, "--quiet", "--norc", ...args);
}

shell("--eval", "if (db.getCollectionNames().length) { print('Use a fresh database name.'); quit(2) }");
shell("--file", "schema/create_collections.js");
shell("--file", "schema/check_validation.js");
for (const name of ["users", "titles", "watch_history"]) {
    run("mongoimport", "--db", dbName, "--collection", name,
        "--file", "data/seed/" + name + ".json", "--jsonArray", "--stopOnError");
}
shell("--file", "data/insert_ratings.js");
shell("--file", "data/check_integrity.js");
console.log("Ready:", dbName);
