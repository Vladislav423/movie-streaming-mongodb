// A3 #8. Which three movies did user u409 rate most recently?
db.ratings.aggregate([
    {$match: {userId: "u409"}}, {$sort: {updatedAt: -1, _id: -1}}, {$limit: 3},
    {$lookup: {from: "titles", localField: "titleId", foreignField: "_id", as: "movie"}},
    {$unwind: "$movie"}
]).forEach(r => print(r._id, r.movie.name, r.score, "/ 5"))
