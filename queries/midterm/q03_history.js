// A3 #6. What are the last 20 entries in Artem's watch history?
const page = db.watch_history.find({userId: "u374"},
    {"title.name": 1, state: 1, updatedAt: 1})
  .sort({updatedAt: -1, _id: -1}).limit(20).toArray()
print("Viewings:", page.length)
for (let i = 0; i < page.length; i += 5)
    print(page.slice(i, i + 5).map(p => p._id).join("  "))
