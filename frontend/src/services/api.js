import axios from 'axios';

const API_URL = 'http://127.0.0.1:8000'; // Adjust if your backend runs on a different port

const api = axios.create({
    baseURL: API_URL,
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 429) {
            window.dispatchEvent(new Event('quota-exceeded'));
        }
        return Promise.reject(error);
    }
);

export const uploadFile = async (file) => {
    const formData = new FormData();
    formData.append('file', file);

    try {
        const response = await api.post('/upload', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    } catch (error) {
        console.error('Error uploading file:', error);
        throw error;
    }
};

export const fetchChartData = async (fileId, parameters) => {
    try {
        const response = await api.post('/chart-data', {
            file_id: fileId,
            parameters: parameters,
        });
        return response.data;
    } catch (error) {
        console.error('Error fetching chart data:', error);
        throw error;
    }
};
