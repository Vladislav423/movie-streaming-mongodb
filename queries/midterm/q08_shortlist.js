// A3 #7. What else can I watch in under 100 minutes if I skip animation?
db.titles.find({_id: {$ne: "m14"}, genres: {$not: {$in: ["Animation"]}},
    durationSec: {$lt: 6000}})
  .sort({durationSec: 1, _id: 1}).limit(3)
  .forEach(m => print(m._id, m.name, m.durationSec / 60, "min"))
