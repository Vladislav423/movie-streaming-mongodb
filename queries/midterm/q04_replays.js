// A3 #6. Where did Artem stop each time he watched The Empty Island?
db.watch_history.find({userId: "u374", "title.id": "m14"})
  .sort({startedAt: 1})
  .forEach(p => print(p._id, p.state, p.positionSec, p.startedAt.toISOString()))
