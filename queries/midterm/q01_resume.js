// A3 #1. Which five movies can Artem continue watching?
db.watch_history.find({userId: "u374", state: "open"},
    {title: 1, positionSec: 1, updatedAt: 1})
  .sort({updatedAt: -1, _id: -1}).limit(5)
  .forEach(p => print(p._id, p.title.name, p.positionSec, "/", p.title.durationSec))
