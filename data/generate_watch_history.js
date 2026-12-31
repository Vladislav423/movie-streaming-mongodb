const fs = require("node:fs");
const path = require("node:path");

const users = JSON.parse(fs.readFileSync(path.join(__dirname, "users.json"), "utf8"));
const titles = JSON.parse(fs.readFileSync(path.join(__dirname, "titles.json"), "utf8"));
const output = path.join(__dirname, "seed");
const day = 24 * 60 * 60 * 1000;
const now = Date.now();
const target = 5000;

function randomInt(min, max) {
    return min + Math.floor(Math.random() * (max - min + 1));
}

function asDate(ms) {
    return { $date: new Date(ms).toISOString() };
}

const slots = [];
for (const user of users) {
    const plan = user.subscription;
    if (!plan) continue;

    const end = Date.parse(plan.endsAt.$date);
    const joined = Date.parse(user.joinedAt.$date);
    const days = [30, 90, 180][randomInt(0, 2)];
    const start = Math.max(joined, end - days * day);
    plan.startsAt = asDate(start);

    const cutoff = Math.min(end, now);
    for (let t = start; t + day <= cutoff; t += day) {
        const time = t + randomInt(0, 20 * 3600) * 1000;
        slots.push({ userId: user._id, time });
    }
}

if (slots.length < target) throw new Error("Too few available viewing days");

const selected = [];
while (selected.length < target) {
    const index = randomInt(0, slots.length - 1);
    selected.push(slots.splice(index, 1)[0]);
}
selected.sort((a, b) => a.time - b.time);

const history = [];
const lastPlay = new Map();
for (const slot of selected) {
    const poolSize = Math.random() < 0.45 ? 20 : titles.length;
    const movie = titles[randomInt(0, poolSize - 1)];
    const key = slot.userId + ":" + movie._id;
    const previous = lastPlay.get(key);

    if (previous && previous.state === "open") {
        previous.state = "replaced";
    }

    const finished = Math.random() < 0.7;
    const seconds = finished ? movie.durationSec : randomInt(1, movie.durationSec - 1);
    const play = {
        _id: "w" + (history.length + 1),
        userId: slot.userId,
        title: { id: movie._id, name: movie.name, durationSec: movie.durationSec },
        startedAt: asDate(slot.time),
        updatedAt: asDate(slot.time + seconds * 1000),
        positionSec: seconds,
        state: finished ? "completed" : "open"
    };

    history.push(play);
    lastPlay.set(key, play);
}

fs.mkdirSync(output, { recursive: true });
fs.writeFileSync(path.join(output, "users.json"), JSON.stringify(users, null, 2));
fs.writeFileSync(path.join(output, "watch_history.json"), JSON.stringify(history, null, 2));

console.log("Users:", users.length);
console.log("Viewings:", history.length);
for (const state of ["open", "completed", "replaced"]) {
    console.log(state, history.filter(play => play.state === state).length);
}
console.log("Run generate_ratings.js next, before importing any files.");
