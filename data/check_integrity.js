function check(label, actual, expected = 0) {
    print(label + ": " + actual + " (expected " + expected + ")");
    if (actual !== expected) throw new Error("Failed: " + label);
}

check("Users", db.users.countDocuments({}), 500);
check("Titles", db.titles.countDocuments({}), 200);
check("Viewings", db.watch_history.countDocuments({}), 5000);
check("Ratings", db.ratings.countDocuments({}), 1000);

function orphans(collection, field, target) {
    const rows = collection.aggregate([
        { $lookup: { from: target, localField: field, foreignField: "_id", as: "matches" } },
        { $match: { matches: { $size: 0 } } },
        { $count: "total" }
    ]).toArray();
    return rows.length ? rows[0].total : 0;
}

check("Missing viewers", orphans(db.watch_history, "userId", "users"));
check("Missing watched movies", orphans(db.watch_history, "title.id", "titles"));
check("Missing voters", orphans(db.ratings, "userId", "users"));
check("Missing rated movies", orphans(db.ratings, "titleId", "titles"));

const users = new Map();
for (const user of db.users.find()) users.set(user._id, user);
const movies = new Map();
const totals = new Map();
for (const movie of db.titles.find()) {
    movies.set(movie._id, movie);
    totals.set(movie._id, { sum: 0, count: 0 });
}

const now = new Date();
const previous = new Map();
const lastEnd = new Map();
const completed = new Map();
const months = new Set();
let badCopy = 0, badTime = 0, badReplay = 0;
for (const play of db.watch_history.find().sort({ startedAt: 1, _id: 1 })) {
    const user = users.get(play.userId);
    const plan = user.subscription;
    const movie = movies.get(play.title.id);
    const key = play.userId + ":" + movie._id;
    months.add(play.startedAt.toISOString().slice(0, 7));

    if (play.title.name !== movie.name || play.title.durationSec !== movie.durationSec) badCopy++;
    if (!plan || play.startedAt < user.joinedAt || play.startedAt < plan.startsAt ||
        play.startedAt >= plan.endsAt || play.updatedAt > plan.endsAt || play.updatedAt > now ||
        play.startedAt < lastEnd.get(user._id) ||
        play.updatedAt - play.startedAt !== play.positionSec * 1000) badTime++;
    lastEnd.set(user._id, play.updatedAt);

    if (previous.get(key) === "open") badReplay++;
    previous.set(key, play.state);
    if (play.state === "completed" && !completed.has(key)) completed.set(key, play.updatedAt);
}
for (const state of previous.values()) {
    if (state === "replaced") badReplay++;
}
check("Incorrect title copies", badCopy);
check("Invalid viewing times", badTime);
check("Incorrect replay states", badReplay);
print("Viewing months: " + Array.from(months).join(", "));
if (months.size < 2) throw new Error("Expected activity over several months");

let badVotes = 0;
const voted = new Set();
for (const rating of db.ratings.find()) {
    const key = rating.userId + ":" + rating.titleId;
    if (voted.has(key) || !completed.has(key) ||
        rating.updatedAt < completed.get(key) || rating.updatedAt > now) badVotes++;
    voted.add(key);
    const stats = totals.get(rating.titleId);
    stats.sum += rating.score;
    stats.count++;
}
check("Invalid or duplicate votes", badVotes);

let badStats = 0;
for (const movie of movies.values()) {
    const expected = totals.get(movie._id);
    if (movie.ratingStats.sum !== expected.sum || movie.ratingStats.count !== expected.count) badStats++;
}
check("Incorrect ratingStats", badStats);
print("PASS: seed data checked");
