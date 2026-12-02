// Used by `npm run dev:local`: fills the local emulators with sample trips and events.
import { people, seedSampleData } from './sample-data.mjs';

await seedSampleData();
console.log(`\nSample data loaded. In the sign-in popup, choose "Add new account" and use any
@u.northwestern.edu email. Sample trips use dates a couple of weeks out.\n`);
