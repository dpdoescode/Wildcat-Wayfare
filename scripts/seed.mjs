// Used by `npm run dev:local`: fills the local emulators with sample plans, people and rides.
import { people, seedSampleData } from './sample-data.mjs';

await seedSampleData();
console.log(`\nSample data loaded. In the sign-in popup, choose "Add new account" and use any
@u.northwestern.edu email. Sample plans and rides are a couple of weeks out.\nNew accounts are asked for a short profile first.\n`);
