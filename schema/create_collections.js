if (["admin", "config", "local"].includes(db.getName())) {
  throw new Error("Please select a project database.")
}

function createValidatedCollection(name, validator) {
  const existing = db.getCollectionInfos({ name: name })[0]
  if (!existing) {
    db.createCollection(name, {
      validator: validator,
      validationLevel: "strict",
      validationAction: "error"
    })
    print("Created " + name)
    return
  }

  const options = existing.options
  if (options.validationLevel !== "strict" || options.validationAction !== "error" ||
      EJSON.stringify(options.validator) !== EJSON.stringify(validator)) {
    throw new Error(name + " already exists with different settings. Check its validator.")
  }
  print("Already configured: " + name)
}

const userId = { bsonType: "string", pattern: "^u[0-9]{1,18}$" }
const movieId = { bsonType: "string", pattern: "^m[0-9]{1,18}$" }

createValidatedCollection("ratings", {
  $jsonSchema: {
    bsonType: "object",
    required: ["_id", "userId", "titleId", "score", "updatedAt"],
    additionalProperties: false,
    properties: {
      _id: { bsonType: "string", pattern: "^r[0-9]{1,18}$" },
      userId: userId,
      titleId: movieId,
      score: { bsonType: "int", minimum: 1, maximum: 5 },
      updatedAt: { bsonType: "date" }
    }
  }
})

db.ratings.createIndex({ userId: 1, titleId: 1 }, { unique: true })

createValidatedCollection("users", {
  $jsonSchema: {
    bsonType: "object",
    required: ["_id", "displayName", "email", "joinedAt"],
    additionalProperties: false,
    properties: {
      _id: userId,
      displayName: { bsonType: "string", minLength: 1, maxLength: 60 },
      email: {
        bsonType: "string", minLength: 3, maxLength: 254,
        pattern: "^[a-z0-9_%+-]+(\\.[a-z0-9_%+-]+)*@[a-z0-9-]+(\\.[a-z0-9-]+)*\\.[a-z]{2,}$"
      },
      joinedAt: { bsonType: "date" },
      subscription: {
        bsonType: "object",
        required: ["plan", "startsAt", "endsAt"],
        additionalProperties: false,
        properties: {
          plan: { bsonType: "string", enum: ["basic", "standard", "premium"] },
          startsAt: { bsonType: "date" },
          endsAt: { bsonType: "date" }
        }
      }
    }
  },
  $expr: {
    $or: [
      { $eq: [{ $type: "$subscription" }, "missing"] },
      { $and: [
        { $lte: ["$joinedAt", "$subscription.startsAt"] },
        { $lt: ["$subscription.startsAt", "$subscription.endsAt"] }
      ] }
    ]
  }
})

const movieName = { bsonType: "string", minLength: 1, maxLength: 180 }
const duration = { bsonType: "int", minimum: 60, maximum: 36000 }

createValidatedCollection("titles", {
  $jsonSchema: {
    bsonType: "object",
    required: ["_id", "name", "year", "durationSec", "genres", "ratingStats"],
    additionalProperties: false,
    properties: {
      _id: movieId,
      name: movieName,
      year: { bsonType: "int", minimum: 1888, maximum: new Date().getUTCFullYear() },
      durationSec: duration,
      genres: {
        bsonType: "array", minItems: 1, maxItems: 5, uniqueItems: true,
        items: { bsonType: "string", minLength: 1, maxLength: 30 }
      },
      ratingStats: {
        bsonType: "object",
        required: ["sum", "count"],
        additionalProperties: false,
        properties: {
          sum: { bsonType: "int", minimum: 0, maximum: 500000000 },
          count: { bsonType: "int", minimum: 0, maximum: 100000000 }
        }
      }
    }
  },
  $expr: {
    $and: [
      { $gte: ["$ratingStats.sum", "$ratingStats.count"] },
      { $lte: ["$ratingStats.sum", { $multiply: [5, "$ratingStats.count"] }] }
    ]
  }
})

createValidatedCollection("watch_history", {
  $jsonSchema: {
    bsonType: "object",
    required: ["_id", "userId", "title", "startedAt", "updatedAt", "positionSec", "state"],
    additionalProperties: false,
    properties: {
      _id: { bsonType: "string", pattern: "^w[0-9]{1,18}$" },
      userId: userId,
      title: {
        bsonType: "object",
        required: ["id", "name", "durationSec"],
        additionalProperties: false,
        properties: { id: movieId, name: movieName, durationSec: duration }
      },
      startedAt: { bsonType: "date" },
      updatedAt: { bsonType: "date" },
      positionSec: { bsonType: "int", minimum: 0, maximum: 36000 },
      state: { bsonType: "string", enum: ["open", "completed", "replaced"] }
    }
  },
  $expr: {
    $and: [
      { $gte: ["$updatedAt", "$startedAt"] },
      { $lte: ["$positionSec", "$title.durationSec"] },
      { $or: [
        { $eq: ["$state", "replaced"] },
        { $and: [
          { $eq: ["$state", "open"] },
          { $lt: ["$positionSec", "$title.durationSec"] }
        ] },
        { $and: [
          { $eq: ["$state", "completed"] },
          { $eq: ["$positionSec", "$title.durationSec"] }
        ] }
      ] }
    ]
  }
})

db.watch_history.createIndex(
  { userId: 1, "title.id": 1 },
  { unique: true, partialFilterExpression: { state: "open" } }
)

print("Schema ready in " + db.getName())
