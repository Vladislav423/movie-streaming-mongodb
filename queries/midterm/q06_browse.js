// A3 #7. Which dramas or thrillers released after 2015 run for at most two hours?
db.titles.find({$and: [
    {genres: {$in: ["Drama", "Thriller"]}},
    {durationSec: {$lte: 7200}}, {year: {$gt: 2015}}
]}).sort({year: -1, _id: 1}).limit(3)
  .forEach(m => print(m.name, m.year, m.durationSec / 60, "min"))
