import { initDatabase } from '../db/schema.js';
import { syncAllCompetitors } from '../services/syncService.js';

initDatabase();
const result = await syncAllCompetitors();
console.log(JSON.stringify(result, null, 2));
