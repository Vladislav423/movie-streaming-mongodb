const fs = require("node:fs");
const path = require("node:path");
const output = path.join(__dirname, "seed");
const titles = JSON.parse(fs.readFileSync(path.join(__dirname, "titles.json"), "utf8"));
const history = JSON.parse(fs.readFileSync(path.join(output, "watch_history.json"), "utf8"));

const byId = new Map();
for (const title of titles) {
    title.ratingStats = { sum: 0, count: 0 };
    byId.set(title._id, title);
}

const candidates = new Map();
for (const play of history) {
    if (play.state !== "completed") continue;
    const key = play.userId + ":" + play.title.id;
    candidates.set(key, play);
}

const pool = Array.from(candidates.values());
const ratings = [];
const target = 1000;
if (pool.length < target) throw new Error("Too few distinct completed movies per user");

const scores = [1, 2, 3, 3, 4, 4, 4, 5, 5, 5];
while (ratings.length < target) {
    const index = Math.floor(Math.random() * pool.length);
    const play = pool.splice(index, 1)[0];
    const score = scores[Math.floor(Math.random() * scores.length)];

    ratings.push({
        _id: "r" + (ratings.length + 1),
        userId: play.userId,
        titleId: play.title.id,
        score,
        updatedAt: play.updatedAt
    });

    const movie = byId.get(play.title.id);
    movie.ratingStats.sum += score;
    movie.ratingStats.count++;
}

fs.writeFileSync(path.join(output, "ratings.json"), JSON.stringify(ratings, null, 2));
fs.writeFileSync(path.join(output, "titles.json"), JSON.stringify(titles, null, 2));
console.log("Ratings:", ratings.length);
console.log("Movies with updated statistics:", titles.length);
