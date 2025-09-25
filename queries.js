//1. Find all the topics and tasks which are taught in the month of October.
db.topics.aggregate([
  {
    $match: {
      $expr: {
        $eq: [{ $month: "$taught_date" }, 10]
      }
    }
  },
  {
    $unwind: "$tasks"
  },
  {
    $project: {
      _id: 0,
      topic_name: 1,
      taught_date: 1,
      task_name: "$tasks.task_name"
    }
  }
]);

// 2. Find all the company drives which appeared between 15 Oct 2020 and 31 Oct 2020.
db.company_drives.find({
  "drive_date": {
    $gte: ISODate("2020-10-15T00:00:00Z"),
    $lte: ISODate("2020-10-31T23:59:59Z")
  }
}, {
  _id: 0,
  company_name: 1,
  drive_date: 1
});

// 3. Find all the company drives and students who appeared for the placement.
db.users.aggregate([
  {
    $match: { "drive_appearances": { $exists: true, $ne: [] } }
  },
  {
    $unwind: "$drive_appearances"
  },
  {
    $project: {
      _id: 0,
      user_name: 1,
      company_name: "$drive_appearances.company_name",
      drive_date: "$drive_appearances.drive_date"
    }
  },
  {
    $sort: { company_name: 1, user_name: 1 }
  }
]);

// 4. Find the number of problems solved by the user in codekata.
db.users.find({}, {
  _id: 0,
  user_name: 1,
  problems_solved: "$codekata.problems_solved"
}).sort({
  problems_solved: -1
});

// 5. Find all the mentors with who has the mentee's count more than 15.
db.users.aggregate([
  {
    $group: {
      _id: "$mentor_id",
      mentee_count: { $sum: 1 }
    }
  },
  {
    $match: {
      mentee_count: { $gt: 15 }
    }
  },
  {
    $lookup: {
      from: "mentors",
      localField: "_id",
      foreignField: "_id",
      as: "mentor_info"
    }
  },
  {
    $project: {
      _id: 0,
      mentor_name: { $arrayElemAt: ["$mentor_info.mentor_name", 0] },
      mentee_count: 1
    }
  }
]);

// 6. Find the number of users who are absent and task is not submitted between 15 Oct 2020 and 31 Oct 2020.
db.users.aggregate([
  {
    $match: {
      $and: [
        {
          "attendance": {
            $elemMatch: {
              status: "absent",
              session_date: {
                $gte: ISODate("2020-10-15T00:00:00Z"),
                $lte: ISODate("2020-10-31T23:59:59Z")
              }
            }
          }
        },
        {
          "task_submissions": {
            $not: {
              $elemMatch: {
                submission_date: {
                  $gte: ISODate("2020-10-15T00:00:00Z"),
                  $lte: ISODate("2020-10-31T23:59:59Z")
                }
              }
            }
          }
        }
      ]
    }
  },
  {
    $count: "absent_and_no_submission_count"
  }
]);