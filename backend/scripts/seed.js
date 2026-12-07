// Fills a database with presentation-sized demo data: `npm run seed`.
//   npm run seed            add the demo data (does nothing if it is already there)
//   npm run seed -- --reset delete all @demo.stc accounts (and their plans, requests, chats), then re-seed
// It never runs by itself. All demo accounts share one password (PASSWORD below).
// Output is deterministic (fixed random seed) and dates are relative to today, so the feed is
// never stale. AI embeddings are not created here; they appear as the AI layer is used.
import 'dotenv/config';
import { randomUUID } from 'node:crypto';
import bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';

const PASSWORD = 'Demo@1234';
const DOMAIN = '@demo.stc';
const N_USERS = 50; // includes 1 admin
const N_PLANS = 100;
const prisma = new PrismaClient();

// ---------- deterministic random helpers ----------
let state = 20261207;
const rand = () => {
  state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const int = (a, b) => a + Math.floor(rand() * (b - a + 1));
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const chance = (p) => rand() < p;
const sample = (arr, n) => {
  const copy = [...arr];
  const out = [];
  while (out.length < n && copy.length) out.push(copy.splice(Math.floor(rand() * copy.length), 1)[0]);
  return out;
};
const day = (n) => {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + n);
  return d;
};
const ago = (minutes) => new Date(Date.now() - minutes * 60_000);
const pairKey = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);

// ---------- people ----------
const firstNames = ['Aarav', 'Diya', 'Kabir', 'Meera', 'Rohan', 'Ananya', 'Vihaan', 'Isha', 'Arjun', 'Saanvi', 'Reyansh', 'Kiara', 'Aditya', 'Navya', 'Ishaan', 'Tara', 'Dev', 'Riya', 'Yash', 'Pooja', 'Nikhil', 'Sneha', 'Karan', 'Zoya', 'Manav', 'Aisha', 'Veer', 'Mira', 'Harsh', 'Nisha', 'Siddharth', 'Pallavi', 'Tushar', 'Anika', 'Rahul', 'Kavya', 'Neel', 'Simran', 'Om', 'Trisha', 'Jay', 'Lavanya', 'Parth', 'Esha', 'Dhruv', 'Maya', 'Samar', 'Ritika', 'Atharv', 'Jiya'];
const lastNames = ['Mehta', 'Sharma', 'Singh', 'Iyer', 'Das', 'Patel', 'Nair', 'Reddy', 'Kapoor', 'Joshi', 'Bose', 'Khan', 'Verma', 'Menon', 'Gupta', 'Shah', 'Rao', 'Chopra', 'Pillai', 'Desai'];

const styles = {
  Adventurous: { interests: ['trekking', 'camping', 'adventure', 'photography'], bio: ['Weekend trekker and sunrise chaser.', 'Happiest above 3000 metres with a cold chai.', 'Collects summits and bad camp-food stories.'] },
  Relaxed: { interests: ['beaches', 'wellness', 'food'], bio: ['Slow travel, good coffee, and a beach with no agenda.', 'Hammock first, itinerary later.', 'I travel to rest, not to tick boxes.'] },
  'Budget backpacker': { interests: ['backpacking', 'culture', 'history', 'food'], bio: ['Hostels, local trains and street food.', 'Ask me about my 40 litre pack.', 'Nothing beats a sleeper berth and a new friend.'] },
  'Cultural explorer': { interests: ['culture', 'history', 'spirituality', 'food'], bio: ['Temples, markets and long conversations with strangers.', 'Museums in the morning, bazaars by evening.', 'I read the plaque, then ask the locals.'] },
  'Road tripper': { interests: ['road-trips', 'adventure', 'wildlife', 'photography'], bio: ['If there is a highway, I want to drive it.', 'Playlist ready, tank full.', 'The detour is usually the best part.'] },
  Foodie: { interests: ['food', 'culture', 'nightlife'], bio: ['I plan trips around meals.', 'Will walk 5 km for the right dosa.', 'Street food is a love language.'] },
  'Nature lover': { interests: ['wildlife', 'photography', 'camping', 'trekking'], bio: ['Birds at dawn, stars at night.', 'Slow walks and long lenses.', 'Leave no trace, take many photos.'] },
  Spiritual: { interests: ['spirituality', 'wellness', 'culture'], bio: ['Yoga, ghats and quiet mornings.', 'Travelling inward as much as outward.', 'Looking for good company and good silence.'] },
};
const styleNames = Object.keys(styles);

// ---------- destinations ----------
// tags must come from backend/src/domain/interests.js
const destinations = [
  { name: 'Uttarakhand', place: 'Kedarkantha, Uttarakhand', tags: ['trekking', 'camping', 'photography'], titles: ['Kedarkantha Winter Trek', 'Snow Summit Weekend'], days: [['Drive to base village', ['Meet at the station', 'Drive to the trailhead', 'Gear check and briefing']], ['Forest trail to the lake camp', ['4 hour trek through pine forest', 'Camp by the frozen lake']], ['Climb to base camp', ['Steady climb above the treeline', 'Sunset photography']], ['Summit day', ['3 AM start', 'Summit at sunrise', 'Descend to camp']], ['Descent and drive back', ['Trek down', 'Drive back to the station']]] },
  { name: 'Himachal', place: 'Spiti Valley, Himachal Pradesh', tags: ['road-trips', 'adventure', 'photography'], titles: ['Spiti Valley Road Trip', 'Cold Desert Circuit'], days: [['Shimla to Sangla', ['Early start', 'Kinnaur valley views']], ['Sangla to Nako', ['Hindustan-Tibet road', 'Nako Lake']], ['Nako to Kaza', ['Gue mummy', 'Tabo Monastery']], ['Kaza loop', ['Key Monastery', 'Kibber village', 'Chicham bridge']], ['Langza and Hikkim', ['Fossil village', 'Post a letter from the highest post office']]] },
  { name: 'Rajasthan', place: 'Jaipur and Jodhpur, Rajasthan', tags: ['backpacking', 'culture', 'history'], titles: ['Rajasthan on a Budget', 'Forts and Bazaars of Rajasthan'], days: [['Jaipur forts', ['Amber Fort', 'Hawa Mahal', 'Evening at Johri Bazaar']], ['Jaipur food walk', ['Kachori breakfast', 'City Palace']], ['Overnight train to Jodhpur', ['Mehrangarh Fort', 'Blue city rooftops']], ['Jodhpur markets', ['Clock tower market', 'Lassi at Shri Mishrilal']], ['Desert camp', ['Camel ride', 'Folk music night']]] },
  { name: 'Goa', place: 'South Goa', tags: ['beaches', 'nightlife', 'food'], titles: ['South Goa Beach Escape', 'Goa Without the Crowds'], days: [['Arrive and Palolem', ['Check in at a beach hut', 'Sunset at Palolem']], ['Cabo de Rama and Agonda', ['Fort viewpoint', 'Seafood lunch']], ['Butterfly Beach by boat', ['Boat ride', 'Snorkelling']], ['Old Goa and Panjim', ['Basilica of Bom Jesus', 'Fontainhas walk']], ['Sunday flea market', ['Market browse', 'Last sunset']]] },
  { name: 'Gokarna', place: 'Gokarna, Karnataka', tags: ['beaches', 'wellness', 'trekking'], titles: ['Gokarna Beach Hopping', 'Five Beaches in Four Days'], days: [['Arrive and Kudle Beach', ['Check in at a beach hut', 'Sunset at Kudle']], ['Trek to Om and Half Moon', ['Cliff trail between beaches', 'Seafood lunch']], ['Paradise Beach', ['Boat ride', 'Yoga session on the sand']], ['Temple and departure', ['Mahabaleshwar Temple visit', 'Head home']]] },
  { name: 'Hampi', place: 'Hampi, Karnataka', tags: ['history', 'photography', 'adventure'], titles: ['Hampi Sunrise and Boulders', 'Ruins of Vijayanagara'], days: [['Virupaksha and the market', ['Virupaksha Temple', 'Hampi Bazaar']], ['Matanga Hill sunrise', ['5:30 AM climb', 'Vittala Temple', 'Coracle ride']], ['Bouldering and departure', ['Easy boulder climbs', 'Head to Hospet station']]] },
  { name: 'Varanasi', place: 'Varanasi, Uttar Pradesh', tags: ['culture', 'spirituality', 'food'], titles: ['Varanasi and Sarnath Culture Trail', 'Ghats and Ganga Aarti'], days: [['Ghats and aarti', ['Evening Ganga aarti', 'Street food crawl']], ['Sunrise boat ride', ['Dawn boat on the Ganga', 'Silk weaving visit']], ['Sarnath', ['Dhamek Stupa', 'Archaeological museum']]] },
  { name: 'Rishikesh', place: 'Rishikesh, Uttarakhand', tags: ['adventure', 'wellness', 'spirituality'], titles: ['Rishikesh Rafting and Yoga', 'Ganga Banks Retreat'], days: [['Arrive and Laxman Jhula', ['Check in near the ghats', 'Evening aarti at Triveni Ghat']], ['White-water rafting', ['16 km rapids', 'Cliff jumping stop']], ['Yoga and cafe day', ['Sunrise yoga', 'Riverside cafe hopping']], ['Neer Garh waterfall', ['Short forest trek', 'Natural pools']]] },
  { name: 'Kerala', place: 'Munnar and Alleppey, Kerala', tags: ['wellness', 'food', 'wildlife'], titles: ['Kerala Hills and Backwaters', 'Tea Gardens to Houseboats'], days: [['Munnar tea estates', ['Tea factory tour', 'Echo Point sunset']], ['Eravikulam', ['Nilgiri tahr spotting', 'Mattupetty dam']], ['Drive to Alleppey', ['Spice market stop', 'Check into a houseboat']], ['Backwater cruise', ['Village canoe ride', 'Karimeen fry dinner']]] },
  { name: 'Ladakh', place: 'Leh and Nubra, Ladakh', tags: ['adventure', 'road-trips', 'photography'], titles: ['Ladakh Highlands Loop', 'Leh to Nubra Valley'], days: [['Acclimatise in Leh', ['Rest day', 'Leh Palace sunset']], ['Monasteries', ['Thiksey Monastery', 'Hemis Monastery']], ['Khardung La to Nubra', ['Highest motorable pass', 'Diskit Monastery']], ['Hunder dunes', ['Camel ride', 'Stargazing']], ['Pangong Lake', ['Drive to the lake', 'Lakeside camp']]] },
  { name: 'Meghalaya', place: 'Cherrapunji and Dawki, Meghalaya', tags: ['trekking', 'adventure', 'photography'], titles: ['Meghalaya Living Root Bridges', 'Dawki and the Double Decker'], days: [['Shillong to Cherrapunji', ['Wei Sawdong falls', 'Local Khasi lunch']], ['Double decker root bridge', ['3500 steps down', 'Swim at Rainbow Falls']], ['Dawki river', ['Crystal-clear boat ride', 'Indo-Bangladesh border']], ['Mawlynnong', ['Cleanest village walk', 'Sky view bamboo tower']]] },
  { name: 'Andaman', place: 'Havelock, Andaman Islands', tags: ['beaches', 'adventure', 'wildlife'], titles: ['Andaman Islands Escape', 'Havelock Dive Week'], days: [['Port Blair', ['Cellular Jail', 'Light and sound show']], ['Ferry to Havelock', ['Radhanagar Beach', 'Sunset swim']], ['Scuba day', ['Intro dive', 'Coral reef snorkel']], ['Elephant Beach', ['Boat to Elephant Beach', 'Sea walk']]] },
  { name: 'Darjeeling', place: 'Darjeeling and Sikkim', tags: ['trekking', 'culture', 'photography'], titles: ['Darjeeling to Sikkim Loop', 'Tea, Toy Train and Tiger Hill'], days: [['Toy train and the Mall', ['Heritage toy train ride', 'Chowrasta evening']], ['Tiger Hill sunrise', ['Sunrise over Kanchenjunga', 'Tea estate tour']], ['Drive to Gangtok', ['Teesta valley views', 'MG Marg stroll']], ['Tsomgo Lake', ['Lake and Nathula', 'Momo tasting']]] },
  { name: 'Udaipur', place: 'Udaipur, Rajasthan', tags: ['culture', 'history', 'food'], titles: ['Udaipur Lakes and Palaces', 'City of Lakes Long Weekend'], days: [['Lake Pichola', ['City Palace tour', 'Sunset boat ride']], ['Old city and food', ['Jagdish Temple', 'Rooftop dinner']], ['Kumbhalgarh', ['Great wall of India walk', 'Ranakpur temples']]] },
  { name: 'Pondicherry', place: 'Pondicherry', tags: ['beaches', 'food', 'culture'], titles: ['Pondicherry French Quarter Stay', 'Auroville and Promenade'], days: [['White Town walk', ['Bougainvillea lanes', 'Promenade at dusk']], ['Auroville', ['Matrimandir viewing', 'Organic cafe lunch']], ['Paradise Beach', ['Boat across the backwaters', 'Seafood dinner']]] },
  { name: 'Coorg', place: 'Coorg, Karnataka', tags: ['camping', 'wildlife', 'food'], titles: ['Coorg Coffee Estate Camping', 'Misty Hills Weekend'], days: [['Arrive and coffee estate', ['Plantation walk', 'Bonfire dinner']], ['Abbey Falls and Raja Seat', ['Waterfall visit', 'Sunset view']], ['Dubare elephant camp', ['Elephant bathing', 'River rafting']]] },
  { name: 'Ranthambore', place: 'Ranthambore, Rajasthan', tags: ['wildlife', 'photography', 'history'], titles: ['Ranthambore Tiger Safari', 'Wildlife Photography Trip'], days: [['Arrive and fort visit', ['Ranthambore Fort', 'Briefing with the guide']], ['Morning safari', ['Zone safari at dawn', 'Rest and review photos']], ['Second safari', ['Evening safari', 'Campfire stories']]] },
  { name: 'Kutch', place: 'Rann of Kutch, Gujarat', tags: ['culture', 'photography', 'camping'], titles: ['Rann Utsav and White Desert', 'Kutch Handicraft Trail'], days: [['Bhuj', ['Aina Mahal', 'Prag Mahal']], ['Craft villages', ['Bhujodi weavers', 'Ajrakh block printing']], ['White Rann', ['Sunset on the salt flats', 'Tent camp cultural night']]] },
  { name: 'Mumbai', place: 'Mumbai, Maharashtra', tags: ['food', 'nightlife', 'culture'], titles: ['Mumbai Street Food Crawl', 'Island City in 48 Hours'], days: [['South Mumbai', ['Gateway of India', 'Irani cafe breakfast']], ['Street food', ['Vada pav trail', 'Chowpatty sunset']], ['Bandra and Worli', ['Street art walk', 'Sea Link at night']]] },
  { name: 'Kolkata', place: 'Kolkata, West Bengal', tags: ['culture', 'food', 'history'], titles: ['Kolkata Heritage and Food Walk', 'City of Joy Weekend'], days: [['North Kolkata', ['Heritage tram ride', 'College Street bookshops']], ['Food trail', ['Kathi roll tasting', 'Mishti doi']], ['Victoria Memorial and Howrah', ['Victoria Memorial', 'Ganga ferry']]] },
  { name: 'Jim Corbett', place: 'Jim Corbett, Uttarakhand', tags: ['wildlife', 'camping', 'road-trips'], titles: ['Jim Corbett Jungle Camp', 'Riverside Wildlife Weekend'], days: [['Drive and check in', ['Drive from Delhi', 'Riverside camp']], ['Jeep safari', ['Dawn safari', 'Bird watching']], ['Garjia Temple and return', ['Short temple visit', 'Drive back']]] },
  { name: 'Leh Backpack', place: 'Zanskar, Ladakh', tags: ['backpacking', 'trekking', 'adventure'], titles: ['Zanskar Valley Backpacking', 'Chadar and Beyond'], days: [['Leh and permits', ['Permit paperwork', 'Local market']], ['Drive to Zanskar', ['Lamayuru moonland', 'Homestay dinner']], ['Padum and Karsha', ['Karsha Monastery', 'Village walk']], ['River crossing trek', ['Gentle trek', 'Camp under stars']]] },
  { name: 'Ooty', place: 'Ooty and Coonoor, Tamil Nadu', tags: ['road-trips', 'wildlife', 'food'], titles: ['Nilgiri Toy Train and Tea', 'Blue Mountains Drive'], days: [['Mettupalayam to Ooty', ['Nilgiri mountain railway', 'Botanical garden']], ['Coonoor tea trail', ['Sims Park', 'Dolphin Nose viewpoint']], ['Mudumalai', ['Jungle drive', 'Homemade chocolate tasting']]] },
  { name: 'Amritsar', place: 'Amritsar, Punjab', tags: ['spirituality', 'food', 'history'], titles: ['Amritsar Golden Temple and Wagah', 'Punjab Food and Faith'], days: [['Golden Temple', ['Sunrise at the sarovar', 'Langar meal']], ['Jallianwala Bagh and food', ['Memorial visit', 'Kulcha lunch']], ['Wagah border', ['Retreat ceremony', 'Lassi stop']]] },
  { name: 'Khajuraho', place: 'Khajuraho and Orchha, Madhya Pradesh', tags: ['history', 'culture', 'photography'], titles: ['Khajuraho and Orchha Heritage', 'Temples of Central India'], days: [['Western group of temples', ['Khajuraho temples', 'Light and sound show']], ['Panna National Park', ['Morning safari', 'Ken river picnic']], ['Orchha', ['Raja Mahal', 'Betwa river chhatris']]] },
  { name: 'Wayanad', place: 'Wayanad, Kerala', tags: ['trekking', 'camping', 'wildlife'], titles: ['Wayanad Forest Trek', 'Chembra Peak and Waterfalls'], days: [['Arrive and Edakkal Caves', ['Cave climb', 'Homestay dinner']], ['Chembra Peak', ['Heart-shaped lake trek', 'Tea stall rest']], ['Soochipara Falls', ['Waterfall swim', 'Spice garden walk']]] },
];

const chatScripts = [
  [['Hey! Looking forward to the trip. Have you been before?', 'a'], ['Once, years ago. Any gear tips?', 'b'], ['Pack light layers and break your shoes in first.', 'a'], ['Perfect, will do!', 'b']],
  [['Welcome aboard! I will share the full plan tonight.', 'a'], ['Thanks! Should I book the train tickets myself?', 'b'], ['Yes, I will send the train numbers in a bit.', 'a']],
  [['What time should we meet at the station?', 'b'], ['Around 6 AM works. Coffee is on me.', 'a'], ['Deal. See you there!', 'b'], ['Bring a power bank, the first stretch has no charging points.', 'a'], ['Noted, thanks!', 'b']],
  [['Quick question: is a rain jacket really needed?', 'b'], ['It showers most evenings, so yes.', 'a'], ['Got it, packing one.', 'b']],
  [['Are you okay with a shared room to save costs?', 'a'], ['Sure, that works for me.', 'b'], ['Great, I will tell the homestay.', 'a'], ['Thank you!', 'b']],
  [['Loved your photos from the last trip!', 'a'], ['Thanks! Planning to shoot a lot more on this one.', 'b'], ['Same here, we should compare lenses.', 'a']],
];

async function main() {
  if (process.argv.includes('--reset')) {
    const { count } = await prisma.user.deleteMany({ where: { email: { endsWith: DOMAIN } } });
    console.log(`Removed ${count} demo accounts and their data.`);
  }
  const existing = await prisma.user.count({ where: { email: { endsWith: DOMAIN } } });
  if (existing > 0) {
    console.log('Demo data already present. Run `npm run seed -- --reset` to rebuild it.');
    return;
  }

  const passwordHash = await bcrypt.hash(PASSWORD, 10);

  // ---------- users ----------
  const usedEmails = new Set();
  const users = [];
  for (let i = 0; i < N_USERS - 1; i++) {
    const first = firstNames[i % firstNames.length];
    const last = lastNames[(i * 7 + Math.floor(i / firstNames.length)) % lastNames.length];
    let email = `${first}.${last}`.toLowerCase() + DOMAIN;
    if (i < 5) email = first.toLowerCase() + DOMAIN; // aarav@demo.stc, diya@demo.stc, ...
    if (usedEmails.has(email)) email = `${first}.${last}${i}`.toLowerCase() + DOMAIN;
    usedEmails.add(email);
    const travelStyle = styleNames[i % styleNames.length];
    const s = styles[travelStyle];
    users.push({
      id: randomUUID(),
      name: `${first} ${last}`,
      email,
      passwordHash,
      role: 'USER',
      active: true,
      travelStyle,
      bio: pick(s.bio),
      interests: sample([...new Set([...s.interests, ...sample(destinations.flatMap((d) => d.tags), 2)])], int(3, 5)),
      createdAt: ago(int(60 * 24 * 5, 60 * 24 * 120)),
    });
  }
  const admin = {
    id: randomUUID(),
    name: 'Admin Demo',
    email: `admin${DOMAIN}`,
    passwordHash,
    role: 'ADMIN',
    active: true,
    travelStyle: 'Organiser',
    bio: 'Demo administrator account.',
    interests: ['culture'],
    createdAt: ago(60 * 24 * 150),
  };
  // two deactivated users so the Admin screen has something to show
  users[N_USERS - 3].active = false;
  users[N_USERS - 4].active = false;
  const all = [...users, admin];
  const activeUsers = users.filter((u) => u.active);
  await prisma.user.createMany({ data: all });

  // ---------- plans, join requests, companions ----------
  const plans = [];
  const joinRequests = [];
  const companions = [];
  const hostCompanionPairs = [];
  const reqKeys = new Set();

  for (let i = 0; i < N_PLANS; i++) {
    const dest = destinations[i % destinations.length];
    const host = pick(activeUsers);
    const length = Math.min(dest.days.length, int(3, 5));
    const itinerary = dest.days.slice(0, length).map(([title, activities], idx) => ({ day: idx + 1, title, activities }));
    const startOffset = i < 12 ? int(-50, -8) : int(4, 130); // a few finished trips, the rest upcoming
    const start = day(startOffset);
    const end = day(startOffset + length - 1);
    const past = startOffset < 0;
    const maxCompanions = chance(0.12) ? null : int(2, 6);

    const planId = randomUUID();
    const candidates = sample(
      activeUsers.filter((u) => u.id !== host.id),
      int(0, 8),
    );
    let acceptedCount = maxCompanions == null ? int(0, 3) : int(0, maxCompanions);
    if (past) acceptedCount = Math.max(acceptedCount, 1);
    const accepted = candidates.slice(0, acceptedCount);
    const rest = candidates.slice(acceptedCount);

    for (const u of accepted) {
      joinRequests.push({ id: randomUUID(), planId, userId: u.id, status: 'ACCEPTED', createdAt: ago(int(60 * 24, 60 * 24 * 40)) });
      companions.push({ planId, userId: u.id, joinedAt: ago(int(60 * 12, 60 * 24 * 30)) });
      hostCompanionPairs.push([host.id, u.id]);
      reqKeys.add(`${planId}|${u.id}`);
    }
    const full = maxCompanions != null && accepted.length >= maxCompanions;
    for (const u of rest) {
      const status = past ? 'CANCELLED' : pick(['PENDING', 'PENDING', 'PENDING', 'REJECTED', 'CANCELLED']);
      joinRequests.push({ id: randomUUID(), planId, userId: u.id, status, createdAt: ago(int(60, 60 * 24 * 20)) });
    }

    plans.push({
      id: planId,
      hostId: host.id,
      title: pick(dest.titles),
      destination: dest.place,
      description: `${length} days in ${dest.name}. Small group, shared costs, plenty of free time. ${pick(['Beginners welcome.', 'Some fitness needed.', 'Relaxed pace.', 'Early mornings, worth it.', 'Open to solo travellers of any age.'])}`,
      startDate: start,
      endDate: end,
      interests: dest.tags,
      maxCompanions,
      status: past ? 'CLOSED' : full ? 'FULL' : 'OPEN',
      hidden: i === 97 || i === 98, // two plans hidden by Admin, to show the restore action
      itinerary,
      createdAt: ago(int(60 * 24 * 2, 60 * 24 * 90)),
    });
  }
  await prisma.travelPlan.createMany({ data: plans });
  await prisma.joinRequest.createMany({ data: joinRequests });
  await prisma.companion.createMany({ data: companions });

  // ---------- friendships ----------
  const friendKeys = new Set();
  const friendships = [];
  const addFriendship = (a, b, status) => {
    const k = pairKey(a, b);
    if (a === b || friendKeys.has(k)) return false;
    friendKeys.add(k);
    friendships.push({ id: randomUUID(), requesterId: a, addresseeId: b, status, createdAt: ago(int(60 * 24, 60 * 24 * 60)) });
    return true;
  };
  // Companions become Friends: accept about 60% of host-companion pairs.
  for (const [host, comp] of hostCompanionPairs) if (chance(0.6)) addFriendship(host, comp, 'ACCEPTED');
  // Extra friendships between random active users.
  for (let i = 0; i < 25; i++) addFriendship(pick(activeUsers).id, pick(activeUsers).id, 'ACCEPTED');
  const acceptedPairs = friendships.filter((f) => f.status === 'ACCEPTED').map((f) => [f.requesterId, f.addresseeId]);
  // Pending Friend Requests, so every screen has something to accept.
  for (let i = 0; i < 30; i++) addFriendship(pick(activeUsers).id, pick(activeUsers).id, 'PENDING');
  await prisma.friendship.createMany({ data: friendships });

  // ---------- messages (only between accepted friends) ----------
  const messages = [];
  for (const [a, b] of acceptedPairs) {
    if (!chance(0.75)) continue;
    const script = pick(chatScripts);
    let minutesAgo = int(60 * 6, 60 * 24 * 14);
    script.forEach(([body, who], idx) => {
      const [from, to] = who === 'a' ? [a, b] : [b, a];
      minutesAgo -= int(2, 30);
      const isLast = idx >= script.length - 2;
      messages.push({
        id: randomUUID(),
        senderId: from,
        receiverId: to,
        body,
        // the last couple of messages stay unread so the unread badge is visible
        readAt: isLast && chance(0.5) ? null : ago(Math.max(minutesAgo - 1, 1)),
        createdAt: ago(Math.max(minutesAgo, 1)),
      });
    });
  }
  await prisma.message.createMany({ data: messages });

  // ---------- blocks (never between friends) ----------
  const blocks = [];
  const blockKeys = new Set();
  while (blocks.length < 6) {
    const a = pick(activeUsers).id;
    const b = pick(activeUsers).id;
    if (a === b || friendKeys.has(pairKey(a, b)) || blockKeys.has(`${a}|${b}`)) continue;
    blockKeys.add(`${a}|${b}`);
    blocks.push({ blockerId: a, blockedId: b });
  }
  await prisma.block.createMany({ data: blocks });

  const count = (arr, f) => arr.filter(f).length;
  console.log('Seeded:');
  console.log(`  users            ${all.length} (1 admin, 2 deactivated)`);
  console.log(`  travel plans     ${plans.length} (${count(plans, (p) => p.status === 'OPEN')} open, ${count(plans, (p) => p.status === 'FULL')} full, ${count(plans, (p) => p.status === 'CLOSED')} past, ${count(plans, (p) => p.hidden)} hidden)`);
  console.log(`  join requests    ${joinRequests.length} (${companions.length} accepted)`);
  console.log(`  friendships      ${friendships.length} (${acceptedPairs.length} accepted)`);
  console.log(`  messages         ${messages.length}`);
  console.log(`  blocks           ${blocks.length}`);
  console.log(`Log in as aarav${DOMAIN}, diya${DOMAIN}, kabir${DOMAIN}, meera${DOMAIN} or rohan${DOMAIN}, or admin${DOMAIN}`);
  console.log(`Password for every demo account: ${PASSWORD}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
