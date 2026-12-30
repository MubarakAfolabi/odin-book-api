const { validationResult, matchedData } = require("express-validator");
const {
  getPeople,
  sendFollowRequest,
  removeFollow,
  getFollowRequests,
  acceptRequest,
  declineRequest,
} = require("../prisma/queries/peopleQueries.js");
const { filterRule, userIdRule } = require("../validators/peopleValidators.js");
const {
  notifyFollowAccepted,
} = require("../prisma/queries/notificationQueries.js");

const peopleList = [
  filterRule,
  async (req, res) => {
    try {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        return res
          .status(400)
          .json({ success: false, message: errors.array()[0].msg });
      }

      const { filter } = matchedData(req);

      const rows = await getPeople(req.user.id, filter);

      const people = rows.map((u) => {
        const mine = u.followers[0];
        const theirs = u.following[0];

        return {
          id: u.id,
          firstname: u.firstname,
          lastname: u.lastname,
          username: u.username,
          color: u.color,
          avatar: u.avatar, // add this
          status: !mine
            ? "none"
            : mine.status === "ACCEPTED"
              ? "following"
              : "requested",
          followsYou: !theirs
            ? "none"
            : theirs.status === "ACCEPTED"
              ? "following"
              : "requested",
        };
      });

      return res.status(200).json({ success: true, people });
    } catch (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
  },
];

const follow = [
  userIdRule,
  async (req, res) => {
    try {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        return res
          .status(400)
          .json({ success: false, message: errors.array()[0].msg });
      }

      const { id } = matchedData(req);

      if (id === req.user.id) {
        return res
          .status(400)
          .json({ success: false, message: "You can't follow yourself" });
      }

      await sendFollowRequest(req.user.id, id);
      return res.status(200).json({ success: true });
    } catch (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
  },
];

const unfollow = [
  userIdRule,
  async (req, res) => {
    try {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        return res
          .status(400)
          .json({ success: false, message: errors.array()[0].msg });
      }

      const { id } = matchedData(req);

      await removeFollow(req.user.id, id);
      return res.status(204).end();
    } catch (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
  },
];

const requests = async (req, res) => {
  try {
    const rows = await getFollowRequests(req.user.id);

    return res.status(200).json({
      success: true,
      requests: rows.map((r) => {
        const mine = r.follower.followers[0];
        return {
          id: r.follower.id,
          firstname: r.follower.firstname,
          lastname: r.follower.lastname,
          username: r.follower.username,
          color: r.follower.color,
          avatar: r.follower.avatar,
          createdAt: r.createdAt,
          youFollow: !mine
            ? "none"
            : mine.status === "ACCEPTED"
              ? "following"
              : "requested",
        };
      }),
    });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
};

const accept = [
  userIdRule,
  async (req, res) => {
    try {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        return res
          .status(400)
          .json({ success: false, message: errors.array()[0].msg });
      }

      const { id } = matchedData(req);

      const { count } = await acceptRequest(req.user.id, id);
      if (count === 0) {
        return res
          .status(404)
          .json({ success: false, message: "Request not found" });
      }
      await notifyFollowAccepted(req.user.id, id);
      return res.status(204).end();
    } catch (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
  },
];

const decline = [
  userIdRule,
  async (req, res) => {
    try {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        return res
          .status(400)
          .json({ success: false, message: errors.array()[0].msg });
      }
      const { id } = matchedData(req);

      const { count } = await declineRequest(req.user.id, id);
      if (count === 0) {
        return res
          .status(404)
          .json({ success: false, message: "Request not found" });
      }
      return res.status(204).end();
    } catch (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
  },
];

module.exports = { peopleList, follow, unfollow, requests, accept, decline };
