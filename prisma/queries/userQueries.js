const prisma = require("../prisma.js");

async function findUserByEmail(email) {
  return prisma.user.findUnique({ where: { email } });
}

async function findUserById(id) {
  return prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      firstname: true,
      lastname: true,
      username: true,
      email: true,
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

module.exports = { findUserByEmail, findUserById, createUser };
