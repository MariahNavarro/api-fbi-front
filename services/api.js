import axios from 'axios';

// Configure EXPO_PUBLIC_API_URL com a origem do backend, sem /api no final.
// Expo Web/iOS podem usar localhost; Android e dispositivos físicos precisam
// do endereço alcançável do computador que executa o backend.
const API_ORIGIN = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8080';
export const API_BASE_URL = `${API_ORIGIN.replace(/\/+$/, '')}/api`;

const http = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

export function getErrorMessage(error) {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }

  if (error.response?.status === 404) {
    return 'O registro solicitado não foi encontrado.';
  }

  if (error.code === 'ECONNABORTED') {
    return 'A conexão demorou demais. Verifique a rede e tente novamente.';
  }

  if (error.response) {
    return `Não foi possível concluir a solicitação (HTTP ${error.response.status}).`;
  }

  return 'Não foi possível conectar à API. Verifique EXPO_PUBLIC_API_URL, a rede e se o backend está ativo.';
}

export const api = {
  async listWanted() {
    const { data } = await http.get('/procurados');
    return data;
  },

  async getWanted(id) {
    const { data } = await http.get(`/procurados/${encodeURIComponent(id)}`);
    return data;
  },

  async createWanted(wanted) {
    const { data } = await http.post('/procurados', wanted);
    return data;
  },

  async updateWanted(id, wanted) {
    const { data } = await http.put(`/procurados/${encodeURIComponent(id)}`, wanted);
    return data;
  },

  async deleteWanted(id) {
    await http.delete(`/procurados/${encodeURIComponent(id)}`);
  },

  async listFbiWanted() {
    const { data } = await http.get('/fbi/externo');
    return data;
  },
};
