// A3 #5. How do I save two movies that Artem started offline?
const batch = ["m100", "m101"].map((id, i) => {
    const m = db.titles.findOne({_id: id})
    const at = new Date(Date.UTC(2026, 11, 31, 5 + i))
    return {_id: "w" + (9002 + i), userId: "u374", state: "open",
        positionSec: NumberInt(0), startedAt: at, updatedAt: at,
        title: {id, name: m.name, durationSec: m.durationSec}}
})
const saved = db.watch_history.insertMany(batch)
print("Started:", Object.values(saved.insertedIds).join(", "))
