const fs = require("node:fs");
const path = require("node:path");

function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function takeRandom(items) {
    if (items.length === 0) {
        throw new Error("No items left to choose from");
    }
    const index = randomInt(0, items.length - 1);
    return items.splice(index, 1)[0];
}

function randomGenres(allGenres) {
    const available = [...allGenres];
    const genres = [];
    const count = randomInt(1, 3);

    for (let i = 0; i < count; i++) {
        genres.push(takeRandom(available));
    }
    return genres;
}

const titleCount = 200;
const titles = [];
const allGenres = [
    "Drama", "Comedy", "Thriller", "Action", "Adventure",
    "Romance", "Mystery", "Sci-Fi", "Fantasy", "Animation"
];

const adjectives = [
    "Quiet", "Last", "Hidden", "Silent", "Golden", "Distant", "Lost", "Blue",
    "Frozen", "Empty", "Broken", "Secret", "Red", "Silver", "Forgotten", "Northern"
];
const nouns = [
    "Steppe", "River", "City", "Road", "Island", "Bridge", "Train", "Garden",
    "Valley", "Harbor", "Mountain", "Station", "Forest", "Lake", "Tower", "Sky"
];

const movieNames = [];
for (const adjective of adjectives) {
    for (const noun of nouns) {
        movieNames.push("The " + adjective + " " + noun);
    }
}

for (let i = 1; i <= titleCount; i++) {
    const title = {
        _id: "m" + i,
        name: takeRandom(movieNames),
        year: randomInt(1990, 2025),
        durationSec: randomInt(75, 180) * 60,
        genres: randomGenres(allGenres),
        ratingStats: { sum: 0, count: 0 }
    };
    titles.push(title);
}

const file = path.join(__dirname, "titles.json");
fs.writeFileSync(file, JSON.stringify(titles, null, 2), "utf8");
console.log("Total movies:", titles.length);
console.log("First movie:", titles[0]);
console.log("Saved:", file);

function countLongMovies(titles) {
    let count = 0;
    for (const title of titles) {
        if (title.durationSec > 7200) count++;
    }
    return count;
}

console.log("Long movies:", countLongMovies(titles));
