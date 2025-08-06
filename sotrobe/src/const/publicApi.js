import axios from 'axios';
import { serverUrl } from './base';

const publicApi = axios.create({ baseURL: serverUrl });

export default publicApi;
