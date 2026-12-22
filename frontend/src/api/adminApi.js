import API from "./api";

export const getUsers = (skip = 0, limit = 100) =>
  API.get("/admin/users", { params: { skip, limit } });

export const getAllAccounts = (skip = 0, limit = 100) =>
  API.get("/admin/accounts", { params: { skip, limit } });
