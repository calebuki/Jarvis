import { initDatabase } from '../db/schema.js';
import { createCompetitor, listCompetitors } from '../db/repository.js';
import { syncAllCompetitors } from '../services/syncService.js';

const starterCompetitors = [
  { name: 'Nimbus Growth', facebookPageId: '', industry: 'SaaS' },
  { name: 'Peak Analytics', facebookPageId: '', industry: 'Marketing Tech' },
  { name: 'Atlas Commerce', facebookPageId: '', industry: 'Ecommerce' },
  { name: 'Vanta Labs', facebookPageId: '', industry: 'B2B Services' },
];

initDatabase();

for (const competitor of starterCompetitors) {
  const exists = listCompetitors().find((item) => item.name.toLowerCase() === competitor.name.toLowerCase());
  if (!exists) {
    createCompetitor(competitor);
  }
}

const result = await syncAllCompetitors({ forceMock: true });
console.log(`Seed complete: ${result.syncedAds} ads synced across ${result.syncedCompetitors} competitors.`);
