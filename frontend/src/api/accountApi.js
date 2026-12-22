import API from "./api";

export const createAccount = (data) => API.post("/accounts", data);

export const getAccounts = () => API.get("/accounts");

export const depositMoney = (id, amount) =>
  API.post(`/accounts/${id}/deposit`, { amount });

export const withdrawMoney = (id, amount) =>
  API.post(`/accounts/${id}/withdraw`, { amount });

export const transferMoney = (data) => API.post("/transfer", data);

export const getTransactions = (id, skip = 0, limit = 20) =>
  API.get(`/transactions/${id}`, { params: { skip, limit } });

// Looked up by account number (not id); the backend takes the PIN as a query param.
export const checkBalance = (accountNumber, pin) =>
  API.post(`/accounts/${accountNumber}`, null, { params: { pin } });

export const closeAccount = (id) => API.delete(`/accounts/${id}`);
