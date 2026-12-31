const fs = require("node:fs");
const records = JSON.parse(fs.readFileSync("data/seed/ratings.json", "utf8"));
if (records.length !== 1000) throw new Error("Expected 1000 ratings");
if (db.users.countDocuments() !== 500 || db.titles.countDocuments() !== 200 ||
    db.watch_history.countDocuments() !== 5000 || db.ratings.countDocuments() !== 0) {
    throw new Error("Import the three other collections first. Ratings must be empty.");
}

for (const rating of records) {
    rating.updatedAt = new Date(rating.updatedAt.$date);
    rating.score = NumberInt(rating.score);
}

const result = db.ratings.insertMany(records);
print("Ratings inserted: " + Object.keys(result.insertedIds).length);
