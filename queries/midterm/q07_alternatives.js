// A3 #7. Which comedies or adventure movies are neither thrillers nor action movies?
db.titles.find({
    $or: [{genres: "Comedy"}, {genres: "Adventure"}],
    $nor: [{genres: "Thriller"}, {genres: "Action"}]
}).sort({year: -1, _id: 1}).limit(3)
  .forEach(m => print(m.name, m.genres.join(", ")))
