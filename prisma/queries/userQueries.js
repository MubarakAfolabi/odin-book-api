const prisma = require("../prisma.js");

async function findUserByEmail(email) {
  return prisma.user.findUnique({ where: { email } });
}

async function findUserById(id) {
  return prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      username: true,
      firstname: true,
      lastname: true,
      email: true,
      bio: true,
      color: true,
      accent: true,
      avatar: true,
      createdAt: true,
    },
  });
}

async function createUser(firstname, lastname, username, email, password) {
  return prisma.user.create({
    data: { firstname, lastname, username, email, password },
    select: {
      id: true,
      firstname: true,
      lastname: true,
      username: true,
      email: true,
    },
  });
}

async function getProfile(username) {
  return prisma.user.findUnique({
    where: { username },
    select: {
      id: true,
      username: true,
      firstname: true,
      lastname: true,
      bio: true,
      color: true,
      accent: true,
      avatar: true,
      createdAt: true,
      _count: {
        select: {
          posts: true,
          followers: { where: { status: "ACCEPTED" } },
          following: { where: { status: "ACCEPTED" } },
        },
      },
    },
  });
}

async function updateUser(id, { firstname, lastname, bio, accent, avatar }) {
  return prisma.user.update({
    where: { id },
    data: { firstname, lastname, bio, accent, avatar },
    select: {
      id: true,
      firstname: true,
      lastname: true,
      username: true,
      email: true,
      bio: true,
      color: true,
      accent: true,
      createdAt: true,
    },
  });
}

module.exports = {
  findUserByEmail,
  findUserById,
  createUser,
  getProfile,
  updateUser,
};
