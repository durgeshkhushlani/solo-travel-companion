// Fills an empty database with demo data: `npm run seed`.
// Safe to re-run: it does nothing if the demo accounts already exist. Never runs by itself;
// on Render open the service Shell and run `npm run seed`. All demo accounts share one
// password (see PASSWORD below). Plan dates are relative to today so the feed is never stale.
// AI embeddings are not created here; features that rely on them work once the AI layer
// has embedded a profile or plan through normal use.
import 'dotenv/config';
import bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';

const PASSWORD = 'Demo@1234';
const prisma = new PrismaClient();

const daysFromNow = (n) => {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + n);
  return d;
};

const users = [
  { key: 'aarav', name: 'Aarav Mehta', email: 'aarav@demo.stc', travelStyle: 'Adventurous', interests: ['trekking', 'camping', 'photography'], bio: 'Weekend trekker and sunrise chaser. Always carrying too many camera lenses.' },
  { key: 'diya', name: 'Diya Sharma', email: 'diya@demo.stc', travelStyle: 'Relaxed', interests: ['beaches', 'food', 'wellness'], bio: 'Slow travel, good coffee, and a beach with no agenda.' },
  { key: 'kabir', name: 'Kabir Singh', email: 'kabir@demo.stc', travelStyle: 'Budget backpacker', interests: ['backpacking', 'culture', 'history'], bio: 'Hostels, local trains and street food. Ask me about my 40 litre pack.' },
  { key: 'meera', name: 'Meera Iyer', email: 'meera@demo.stc', travelStyle: 'Cultural explorer', interests: ['culture', 'food', 'spirituality'], bio: 'Temples, markets and long conversations with strangers.' },
  { key: 'rohan', name: 'Rohan Das', email: 'rohan@demo.stc', travelStyle: 'Road tripper', interests: ['road-trips', 'adventure', 'wildlife'], bio: 'If there is a highway, I want to drive it.' },
  { key: 'admin', name: 'Admin Demo', email: 'admin@demo.stc', role: 'ADMIN', travelStyle: 'Organiser', interests: ['culture'], bio: 'Demo administrator account.' },
];

const plans = [
  {
    host: 'aarav', title: 'Kedarkantha Winter Trek', destination: 'Uttarakhand, India',
    description: 'A 5 day snow trek with a summit sunrise. Beginners with decent fitness are welcome.',
    start: 21, length: 5, interests: ['trekking', 'camping', 'photography'], maxCompanions: 3,
    itinerary: [
      { day: 1, title: 'Drive to Sankri', activities: ['Meet at Dehradun station', 'Drive to Sankri', 'Gear check and briefing'] },
      { day: 2, title: 'Sankri to Juda Ka Talab', activities: ['4 hour trek through pine forest', 'Camp by the frozen lake'] },
      { day: 3, title: 'Juda Ka Talab to Base Camp', activities: ['Steady climb to base camp', 'Sunset photography'] },
      { day: 4, title: 'Summit day', activities: ['3 AM start', 'Summit at sunrise', 'Return to Juda Ka Talab'] },
      { day: 5, title: 'Descent to Sankri', activities: ['Trek down', 'Drive back to Dehradun'] },
    ],
    companions: ['kabir'], pending: ['rohan'],
  },
  {
    host: 'diya', title: 'Gokarna Beach Hopping', destination: 'Gokarna, India',
    description: 'Lazy days, five beaches, fresh seafood. No alarms before 9.',
    start: 35, length: 4, interests: ['beaches', 'food', 'wellness'], maxCompanions: 2,
    itinerary: [
      { day: 1, title: 'Arrive and Kudle Beach', activities: ['Check in at a beach hut', 'Sunset at Kudle'] },
      { day: 2, title: 'Trek to Om and Half Moon', activities: ['Cliff trail between beaches', 'Seafood lunch'] },
      { day: 3, title: 'Paradise Beach', activities: ['Boat ride', 'Yoga session on the sand'] },
      { day: 4, title: 'Temple and departure', activities: ['Mahabaleshwar Temple visit', 'Head home'] },
    ],
    companions: ['meera', 'kabir'], pending: [], // full: 2 of 2
  },
  {
    host: 'kabir', title: 'Rajasthan on a Budget', destination: 'Jaipur, Jodhpur and Jaisalmer, India',
    description: 'Seven days by local train and shared taxi. Forts, bazaars and desert stars.',
    start: 50, length: 7, interests: ['backpacking', 'culture', 'history'], maxCompanions: 4,
    itinerary: [
      { day: 1, title: 'Jaipur', activities: ['Amber Fort', 'Hawa Mahal', 'Evening at Johri Bazaar'] },
      { day: 2, title: 'Jaipur food walk', activities: ['Kachori breakfast', 'City Palace'] },
      { day: 3, title: 'Overnight train to Jodhpur', activities: ['Mehrangarh Fort', 'Blue city rooftops'] },
      { day: 4, title: 'Jodhpur', activities: ['Clock tower market', 'Lassi at Shri Mishrilal'] },
      { day: 5, title: 'Jaisalmer', activities: ['Fort walk', 'Sunset at Gadisar Lake'] },
      { day: 6, title: 'Desert camp', activities: ['Camel ride', 'Folk music night'] },
      { day: 7, title: 'Return', activities: ['Sunrise dunes', 'Train home'] },
    ],
    companions: [], pending: ['aarav', 'meera'],
  },
  {
    host: 'meera', title: 'Varanasi and Sarnath Culture Trail', destination: 'Varanasi, India',
    description: 'Ghat walks, Ganga aarti, and a quiet morning at Sarnath.',
    start: 14, length: 3, interests: ['culture', 'spirituality', 'food'], maxCompanions: 3,
    itinerary: [
      { day: 1, title: 'Ghats and aarti', activities: ['Evening Ganga aarti', 'Street food crawl'] },
      { day: 2, title: 'Sunrise boat ride', activities: ['Dawn boat on the Ganga', 'Kashi Vishwanath area', 'Silk weaving visit'] },
      { day: 3, title: 'Sarnath', activities: ['Dhamek Stupa', 'Archaeological museum'] },
    ],
    companions: ['diya'], pending: [],
  },
  {
    host: 'rohan', title: 'Spiti Valley Road Trip', destination: 'Spiti Valley, India',
    description: 'Shimla to Kaza and back in a shared SUV. Altitude, monasteries and star-filled skies.',
    start: 70, length: 9, interests: ['road-trips', 'adventure', 'wildlife'], maxCompanions: 3,
    itinerary: [
      { day: 1, title: 'Shimla to Sangla', activities: ['Early start', 'Kinnaur valley views'] },
      { day: 2, title: 'Sangla to Nako', activities: ['Hindustan-Tibet road', 'Nako Lake'] },
      { day: 3, title: 'Nako to Kaza', activities: ['Gue mummy', 'Tabo Monastery'] },
      { day: 4, title: 'Kaza loop', activities: ['Key Monastery', 'Kibber village', 'Chicham bridge'] },
      { day: 5, title: 'Langza and Hikkim', activities: ['Fossil village', 'Post a letter from the highest post office'] },
      { day: 6, title: 'Chandratal', activities: ['Drive to Chandratal', 'Lakeside camp'] },
      { day: 7, title: 'To Manali', activities: ['Atal Tunnel', 'Evening in Old Manali'] },
    ],
    companions: [], pending: [],
  },
  {
    host: 'aarav', title: 'Hampi Sunrise and Boulders', destination: 'Hampi, India',
    description: 'Temple ruins, coracle rides and sunrise from Matanga Hill.',
    start: 28, length: 3, interests: ['history', 'photography', 'adventure'], maxCompanions: null,
    itinerary: [
      { day: 1, title: 'Virupaksha and the market', activities: ['Virupaksha Temple', 'Hampi Bazaar'] },
      { day: 2, title: 'Matanga Hill sunrise', activities: ['5:30 AM climb', 'Vittala Temple', 'Coracle ride'] },
      { day: 3, title: 'Bouldering and departure', activities: ['Easy boulder climbs', 'Head to Hospet station'] },
    ],
    companions: [], pending: [],
  },
];

const messages = [
  ['aarav', 'kabir', 'Hey! Great to have you on the Kedarkantha trek. Have you done snow before?'],
  ['kabir', 'aarav', 'Only a little in Manali. Any gear I should rent rather than buy?'],
  ['aarav', 'kabir', 'Rent the microspikes and gaiters. Bring your own boots, broken in.'],
  ['diya', 'meera', 'Welcome aboard for Gokarna! I will send the hut list tonight.'],
];

async function main() {
  const existing = await prisma.user.count({ where: { email: { endsWith: '@demo.stc' } } });
  if (existing > 0) {
    console.log('Demo data already present, nothing to do.');
    return;
  }

  const passwordHash = await bcrypt.hash(PASSWORD, 10);
  const ids = {};
  for (const u of users) {
    const { key, ...data } = u;
    const created = await prisma.user.create({ data: { ...data, passwordHash } });
    ids[key] = created.id;
  }

  for (const p of plans) {
    const accepted = p.companions.length;
    const full = p.maxCompanions != null && accepted >= p.maxCompanions;
    const plan = await prisma.travelPlan.create({
      data: {
        hostId: ids[p.host],
        title: p.title,
        destination: p.destination,
        description: p.description,
        startDate: daysFromNow(p.start),
        endDate: daysFromNow(p.start + p.length - 1),
        interests: p.interests,
        maxCompanions: p.maxCompanions,
        status: full ? 'FULL' : 'OPEN',
        itinerary: p.itinerary,
      },
    });
    for (const c of p.companions) {
      await prisma.joinRequest.create({ data: { planId: plan.id, userId: ids[c], status: 'ACCEPTED' } });
      await prisma.companion.create({ data: { planId: plan.id, userId: ids[c] } });
    }
    for (const c of p.pending) {
      await prisma.joinRequest.create({ data: { planId: plan.id, userId: ids[c], status: 'PENDING' } });
    }
  }

  // Friendships follow accepted join requests (Companions become Friends).
  const friendPairs = [['aarav', 'kabir'], ['diya', 'meera'], ['diya', 'kabir']];
  for (const [a, b] of friendPairs) {
    await prisma.friendship.create({ data: { requesterId: ids[a], addresseeId: ids[b], status: 'ACCEPTED' } });
  }
  // One pending Friend Request so the Friends screen has something to accept.
  await prisma.friendship.create({ data: { requesterId: ids.rohan, addresseeId: ids.aarav, status: 'PENDING' } });

  const start = Date.now() - messages.length * 60_000;
  for (const [i, [from, to, body]] of messages.entries()) {
    await prisma.message.create({
      data: { senderId: ids[from], receiverId: ids[to], body, createdAt: new Date(start + i * 60_000) },
    });
  }

  console.log(`Seeded ${users.length} users, ${plans.length} plans.`);
  console.log(`Log in with any @demo.stc email (e.g. aarav@demo.stc) and password ${PASSWORD}`);
  console.log('Admin account: admin@demo.stc');
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
