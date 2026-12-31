// A3 #4. How do I correct a movie name everywhere it appears?
const name = "The Empty Island (2007)"
db.titles.updateOne({_id: "m14"}, {$set: {name}})
const result = db.watch_history.updateMany(
    {"title.id": "m14"}, {$set: {"title.name": name}})
print("Matched:", result.matchedCount, "Changed:", result.modifiedCount)
print("Stale copies:", db.watch_history.countDocuments({
    "title.id": "m14", "title.name": {$ne: name}}))
