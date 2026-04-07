const API_BASE_URL = (process.env.REACT_APP_API_URL || 'http://localhost:3000').replace(/\/$/, '');

export default function api(link = '') {
    const path = String(link).replace(/^\//, '');
    return `${API_BASE_URL}/${path}`;
}