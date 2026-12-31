// A3 #5. How do I record Artem starting The Silent Lake?
const m = db.titles.findOne({_id: "m99"})
const at = ISODate("2026-12-31T04:00:00Z")
const result = db.watch_history.insertOne({
    _id: "w9001", userId: "u374", state: "open", positionSec: NumberInt(0),
    startedAt: at, updatedAt: at,
    title: {id: m._id, name: m.name, durationSec: m.durationSec}
})
print("Started:", result.insertedId, m.name)
