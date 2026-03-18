import axios from 'axios';

const api = axios.create({
  withCredentials: true,
  timeout: 10000,
  headers: {
    'Accept': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
});

export default api;
