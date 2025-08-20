import axios from "axios";

const API_BASE = "https://soal.staging.id";

export const login = async (username, password) => {
  const params = new URLSearchParams();
  params.append("grant_type", "password");
  params.append("client_secret", "0a40f69db4e5fd2f4ac65a090f31b823");
  params.append("client_id", "e78869f77986684a");
  params.append("username", username);
  params.append("password", password);

  const res = await axios.post(`${API_BASE}/oauth/token`, params, {
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
  });

  return res.data;
};

export const getHome = async (token) => {
  const res = await axios.get(`${API_BASE}/api/home`, {
    headers: { Authorization: token },
  });
  return res.data;
};

export const getMenu = async (token) => {
  const res = await axios.post(
    `${API_BASE}/api/menu`,
    { show_all: 1 },
    { headers: { Authorization: token } }
  );
  return res.data;
};
