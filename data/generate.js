const fs = require("node:fs");
const path = require("node:path");

const users = [];
const userCount = 500;
const names = [
    "Amina", "Arman", "Dana", "Timur", "Alina", "Ayan", "Kamila", "Ali",
    "Diana", "Daniyar", "Sofia", "Ilya", "Arina", "Miras", "Daria", "Amir",
    "Madina", "Artem", "Malika", "Nikita", "Zarina", "Dias", "Elena", "Olzhas",
    "Aisha", "Karim", "Anna", "Roman", "Aruzhan", "Maksim", "Yasmin", "Adil"
];
const plans = ["basic", "standard", "premium"];
const dayMs = 24 * 60 * 60 * 1000;
const now = Date.now();

for (let i = 0; i < userCount; i++) {
    const id = i + 1;
    const name = names[Math.floor(Math.random() * names.length)];
    const joinedAt = new Date(now - Math.floor(Math.random() * 365 * dayMs));

    const user = {
        _id: "u" + id,
        displayName: name,
        email: name.toLowerCase() + id + "@example.com",
        joinedAt: { $date: joinedAt.toISOString() }
    };

    if (Math.random() < 0.5) {
        const index = Math.floor(Math.random() * plans.length);
        const daysAgo = Math.floor(Math.random() * 30);
        const startMs = Math.max(joinedAt.getTime(), now - daysAgo * dayMs);

        user.subscription = {
            plan: plans[index],
            startsAt: { $date: new Date(startMs).toISOString() },
            endsAt: { $date: new Date(startMs + 30 * dayMs).toISOString() }
        };
    }

    users.push(user);
}

let count = 0;
for (const user of users) {
    if (user.subscription != null) {
        count++;
    }
}

const file = path.join(__dirname, "users.json");
fs.writeFileSync(file, JSON.stringify(users, null, 2), "utf8");

console.log("Total users:", users.length);
console.log("Users with a subscription:", count);
console.log("Saved:", file);
