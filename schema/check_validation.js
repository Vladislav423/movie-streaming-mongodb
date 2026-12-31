const options = db.getCollectionInfos({ name: "ratings" })[0]?.options
if (options?.validator?.$jsonSchema?.properties?.score?.maximum !== 5 ||
    options.validationLevel !== "strict" || options.validationAction !== "error") {
  throw new Error("Run schema/create_collections.js in this database first.")
}

try {
  db.ratings.insertOne({
    _id: "r999999999999999999",
    userId: "u374",
    titleId: "m99",
    score: NumberInt(6),
    updatedAt: new Date()
  })
  throw new Error("Unexpected result: the invalid rating was accepted.")
} catch (error) {
  if (error.code !== 121) throw error
  print("MongoDB error " + error.code + ": " + error.message)
  printjson(error.errInfo.details)
  print("PASS: MongoDB rejected score 6. Allowed range: 1 to 5.")
}
