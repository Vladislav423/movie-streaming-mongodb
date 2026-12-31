// A3 #3. Can I save another minute without overwriting newer progress?
const at = ISODate("2026-12-31T04:00:00Z")
const saved = db.watch_history.updateOne({
    _id: "w9001", userId: "u374", state: "open", updatedAt: at,
    positionSec: 0, "title.durationSec": {$gt: 60}
}, {$inc: {positionSec: NumberInt(60)},
    $set: {updatedAt: new Date(at.getTime() + 60000)}})
print("Saved:", saved.modifiedCount, "Position:",
    db.watch_history.findOne({_id: "w9001"})?.positionSec)
