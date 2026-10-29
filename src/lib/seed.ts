export const LOCALITIES: Record<string, string[]> = {
  "Indiranagar, Bengaluru": ["Prestige Greenwood", "Sobha Lotus Court", "HAL 2nd Stage Residents"],
  "Koramangala, Bengaluru": ["Raheja Residency", "Salarpuria Gardens", "5th Block Welfare Assoc."],
  "Andheri West, Mumbai": ["Lokhandwala Heights", "Oberoi Splendor", "Versova Sea Breeze CHS"],
  "Powai, Mumbai": ["Hiranandani Glen", "Lake Homes Phase 2", "Powai Vihar CHS"],
  "Saket, New Delhi": ["Saket J Block RWA", "Press Enclave", "Anupam Apartments"],
  "Kothrud, Pune": ["Mayur Colony Society", "Kumar Parisar", "Ideal Colony RWA"],
};

export const CATEGORIES = ["General", "Safety", "Recommendations", "Lost & Found", "Civic Issues", "Buy & Sell", "Community Help"] as const;
export type Category = (typeof CATEGORIES)[number];

export const HOME_TYPES = ["Apartment", "Own house", "Rented house"] as const;
export type User = { id: string; name: string; locality: string; society: string; bio: string; phone: string; homeType?: (typeof HOME_TYPES)[number]; area?: string; location?: { latitude: number; longitude: number; accuracy: number } | undefined };
export type Comment = { id: string; userId: string; text: string; at: number };
export type Post = { id: string; userId: string; category: Category; text: string; at: number; likes: string[]; saves: string[]; shares: number; comments: Comment[]; society: string; scope?: "society" | "area" };
export type Service = { id: string; name: string; type: string; area: string; rating: number; reviews: number; price: string; phone: string; about: string };
export type Listing = { id: string; userId: string; title: string; price: number; category: string; condition: string; description: string; at: number; emoji: string };
export type Group = { id: string; name: string; locality: string; kind: "Society" | "Neighborhood" | "Interest"; description: string; members: string[]; baseMembers: number; society?: string };
export type Alert = { id: string; type: "Water cut" | "Power outage" | "Traffic" | "Road repair" | "Lost pet"; title: string; detail: string; area: string; when: string; severity: "High" | "Medium" | "Low" };
export type EventItem = { id: string; title: string; date: string; time: string; location: string; host: string; description: string; rsvps: string[]; baseGoing: number; emoji: string };

const H = 3600_000;
const BASE = Date.UTC(2026, 9, 20, 12);

export const seedUsers: User[] = [
  { id: "u1", name: "Priya Sharma", locality: "Indiranagar, Bengaluru", society: "Prestige Greenwood", homeType: "Apartment", area: "12th Main", bio: "Yoga teacher, plant parent, chai enthusiast.", phone: "98450 11223" },
  { id: "u2", name: "Arjun Mehta", locality: "Indiranagar, Bengaluru", society: "Sobha Lotus Court", homeType: "Apartment", area: "14th Cross", bio: "Software engineer. Weekend cyclist.", phone: "99001 44556" },
  { id: "u3", name: "Fatima Khan", locality: "Indiranagar, Bengaluru", society: "Prestige Greenwood", homeType: "Apartment", area: "12th Main", bio: "Home baker. Ask me about eggless cakes!", phone: "98860 77889" },
  { id: "u4", name: "Ramesh Iyer", locality: "Indiranagar, Bengaluru", society: "", homeType: "Own house", area: "HAL 2nd Stage", bio: "Retired banker, RWA volunteer.", phone: "94480 22334" },
  { id: "u5", name: "Sneha Reddy", locality: "Indiranagar, Bengaluru", society: "", homeType: "Own house", area: "Defence Colony", bio: "Mom of two, runs the kids' book club.", phone: "97400 55667" },
  { id: "u6", name: "Vikram Singh", locality: "Indiranagar, Bengaluru", society: "", homeType: "Rented house", area: "HAL 2nd Stage", bio: "Dog dad to Bruno.", phone: "90080 99001" },
];

/** Only upgrade older default profiles; preserve user-edited housing choices. */
export function upgradeDemoHousing(users: User[]): User[] {
  return users.map((user) => {
    if (user.homeType) return user;
    const demo = seedUsers.find((candidate) => candidate.id === user.id);
    if (!demo?.homeType) return user;
    return { ...user, homeType: demo.homeType, society: demo.society, area: user.area || demo.area || demo.locality };
  });
}

const p = (id: string, userId: string, category: Category, text: string, hrs: number, likes: string[], comments: Comment[], society = "Prestige Greenwood", shares = 0): Post => ({ id, userId, category, text, at: BASE - hrs * H, likes, saves: [], shares, comments, society, scope: "area" });

export const seedPosts: Post[] = [
  p("p1", "u4", "Civic Issues", "The streetlight near 12th Main & CMH Road junction has been off for 5 days. I've raised a complaint with BESCOM (ref #48213). Please upvote/comment so we can follow up together.", 2, ["u1", "u2", "u5"], [{ id: "c1", userId: "u2", text: "Thanks Ramesh uncle, it's really dark there after 8pm.", at: BASE - 1.5 * H }], "HAL 2nd Stage Residents", 4),
  p("p2", "u3", "Recommendations", "Looking for a reliable AC service person — our split AC is making a rattling noise. Who do you all use?", 5, ["u1"], [{ id: "c2", userId: "u1", text: "Try Manjunath from the Services tab, he was quick and fair.", at: BASE - 4 * H }, { id: "c3", userId: "u6", text: "+1 for Manjunath.", at: BASE - 3 * H }]),
  p("p3", "u6", "Lost & Found", "Found a set of keys with a blue Ganesha keychain near the 100 Feet Road Café Coffee Day. Message me with a description to claim.", 8, ["u2", "u4", "u5", "u1"], [], "HAL 2nd Stage Residents", 7),
  p("p4", "u5", "Community Help", "Our street is collecting old clothes and books for a local NGO this Sunday. Drop-off at the Defence Colony park entrance, 10am–1pm 🙏", 12, ["u1", "u3"], [{ id: "c4", userId: "u3", text: "Will bring a box of kids' books!", at: BASE - 10 * H }], "", 3),
  p("p5", "u2", "Safety", "Heads up: two people on a bike were seen checking gates around 14th Cross late last night. Please make sure gates are locked and inform your security.", 20, ["u4", "u6", "u5"], [{ id: "c5", userId: "u4", text: "Informed our guards. Thanks for the alert.", at: BASE - 18 * H }], "Sobha Lotus Court", 12),
  p("p6", "u1", "Buy & Sell", "Selling a barely-used yoga mat and blocks set, ₹900 for both. Pick up from Prestige Greenwood.", 26, ["u3"], []),
  p("p7", "u3", "General", "The gulmohar trees along Double Road are in full bloom this week 🌸 Perfect time for an evening walk.", 30, ["u1", "u2", "u4", "u5", "u6"], []),
];

export const seedServices: Service[] = [
  { id: "s1", name: "Manjunath K.", type: "Electrician", area: "Indiranagar", rating: 4.8, reviews: 62, price: "₹300 visit", phone: "98450 00001", about: "AC, wiring, inverter installation. 12 yrs experience." },
  { id: "s2", name: "Suresh Plumbing Works", type: "Plumber", area: "HAL 2nd Stage", rating: 4.5, reviews: 41, price: "₹250 visit", phone: "98450 00002", about: "Leaks, taps, geysers, bathroom fittings." },
  { id: "s3", name: "Anita Rao", type: "Tutor", area: "Domlur", rating: 4.9, reviews: 28, price: "₹600/hr", phone: "98450 00003", about: "Maths & Science for classes 6–10, CBSE/ICSE." },
  { id: "s4", name: "Lakshmi Amma", type: "Maid", area: "Indiranagar", rating: 4.6, reviews: 19, price: "₹4,500/month", phone: "98450 00004", about: "Cleaning and dishes, mornings 7–11am." },
  { id: "s5", name: "Annapoorna Tiffins", type: "Tiffin", area: "Jeevan Bhima Nagar", rating: 4.7, reviews: 88, price: "₹110/meal", phone: "98450 00005", about: "Home-style South Indian veg meals, daily delivery." },
  { id: "s6", name: "Rajesh Electricals", type: "Electrician", area: "Koramangala", rating: 4.2, reviews: 35, price: "₹350 visit", phone: "98450 00006", about: "Fans, lights, MCB repair, smart switches." },
  { id: "s7", name: "Mohit Verma", type: "Tutor", area: "Indiranagar", rating: 4.4, reviews: 14, price: "₹800/hr", phone: "98450 00007", about: "Guitar and keyboard lessons for all ages." },
  { id: "s8", name: "Ghar Ka Khana by Meera", type: "Tiffin", area: "HAL 2nd Stage", rating: 4.8, reviews: 53, price: "₹130/meal", phone: "98450 00008", about: "North Indian thalis, Jain options available." },
  { id: "s9", name: "Kumar Pipe Fix", type: "Plumber", area: "Domlur", rating: 4.0, reviews: 22, price: "₹200 visit", phone: "98450 00009", about: "Emergency plumbing, 24x7 on call." },
  { id: "s10", name: "Savitri D.", type: "Maid", area: "HAL 2nd Stage", rating: 4.3, reviews: 11, price: "₹5,000/month", phone: "98450 00010", about: "Cooking and cleaning, evenings available." },
];

export const seedListings: Listing[] = [
  { id: "l1", userId: "u2", title: "Hero Sprint 21-speed cycle", price: 6500, category: "Sports", condition: "Good", description: "2 years old, recently serviced.", at: BASE - 3 * H, emoji: "🚲" },
  { id: "l2", userId: "u5", title: "Kids' study table & chair", price: 2200, category: "Furniture", condition: "Like new", description: "Wooden, adjustable height.", at: BASE - 9 * H, emoji: "🪑" },
  { id: "l3", userId: "u3", title: "Prestige pressure cooker 5L", price: 0, category: "Home", condition: "Good", description: "Free to a good home — we upgraded.", at: BASE - 15 * H, emoji: "🍲" },
  { id: "l4", userId: "u6", title: "Samsung 32\" LED TV", price: 8000, category: "Electronics", condition: "Good", description: "Works perfectly, with remote and wall mount.", at: BASE - 22 * H, emoji: "📺" },
  { id: "l5", userId: "u4", title: "Collection of Kannada novels (15)", price: 0, category: "Books", condition: "Used", description: "Free, pick up from HAL 2nd Stage.", at: BASE - 30 * H, emoji: "📚" },
  { id: "l6", userId: "u1", title: "Potted money plants (set of 3)", price: 450, category: "Home", condition: "New", description: "Healthy cuttings in ceramic pots.", at: BASE - 40 * H, emoji: "🪴" },
];

export const seedGroups: Group[] = [
  { id: "g1", name: "Prestige Greenwood Residents", locality: "Indiranagar, Bengaluru", kind: "Society", description: "Official residents' circle for notices, maintenance and events.", members: ["u1", "u3"], baseMembers: 214 },
  { id: "g2", name: "Sobha Lotus Court", locality: "Indiranagar, Bengaluru", kind: "Society", description: "Updates, clubhouse bookings and neighbor help.", members: ["u2"], baseMembers: 168 },
  { id: "g3", name: "HAL 2nd Stage Neighbors", locality: "Indiranagar, Bengaluru", kind: "Neighborhood", description: "Everything happening around HAL 2nd Stage.", members: ["u4", "u6"], baseMembers: 1240 },
  { id: "g4", name: "Indiranagar Dog Parents", locality: "Indiranagar, Bengaluru", kind: "Interest", description: "Playdates, vets, and lost-pet alerts.", members: ["u6"], baseMembers: 386 },
  { id: "g5", name: "Weekend Cyclists BLR East", locality: "Indiranagar, Bengaluru", kind: "Interest", description: "Sunday morning rides to Hoskote and beyond.", members: ["u2"], baseMembers: 92 },
  { id: "g6", name: "Green Indiranagar", locality: "Indiranagar, Bengaluru", kind: "Neighborhood", description: "Tree planting, composting and lake clean-ups.", members: ["u1", "u4"], baseMembers: 530 },
];

export const seedAlerts: Alert[] = [
  { id: "a1", type: "Water cut", title: "Scheduled water supply interruption", detail: "Supply will be off due to pipeline maintenance. Store water in advance.", area: "HAL 2nd Stage, Domlur", when: "Thu, 22 Oct · 6am–6pm", severity: "High" },
  { id: "a2", type: "Power outage", title: "Planned power shutdown", detail: "Transformer upgrade work in the area.", area: "Indiranagar 12th Main", when: "Fri, 23 Oct · 10am–2pm", severity: "Medium" },
  { id: "a3", type: "Traffic", title: "Diversion on 100 Feet Road", detail: "Metro work — use CMH Road as alternate route.", area: "100 Feet Road", when: "Ongoing this week", severity: "Medium" },
  { id: "a4", type: "Road repair", title: "Pothole resurfacing", detail: "One lane closed for asphalting.", area: "Double Road", when: "Sat, 24 Oct · Night", severity: "Low" },
  { id: "a5", type: "Lost pet", title: "Missing beagle 'Coco'", detail: "Brown & white beagle, red collar. Last seen near Defence Colony park.", area: "Defence Colony", when: "Since Tue evening", severity: "High" },
];

export const seedEvents: EventItem[] = [
  { id: "e1", title: "Diwali Mela & Rangoli Contest", date: "2026-11-07", time: "5:00 PM", location: "Prestige Greenwood Clubhouse", host: "Prestige Greenwood RWA", description: "Food stalls, rangoli contest, and diya painting for kids.", rsvps: ["u3"], baseGoing: 86, emoji: "🪔" },
  { id: "e2", title: "Lake clean-up drive", date: "2026-10-25", time: "7:00 AM", location: "Ulsoor Lake, Gate 2", host: "Green Indiranagar", description: "Gloves and bags provided. Breakfast after!", rsvps: ["u4"], baseGoing: 42, emoji: "🌿" },
  { id: "e3", title: "Sunday Cyclothon", date: "2026-11-01", time: "6:00 AM", location: "Indiranagar Metro Station", host: "Weekend Cyclists BLR East", description: "25 km easy ride, all levels welcome.", rsvps: [], baseGoing: 23, emoji: "🚴" },
  { id: "e4", title: "Senior citizens health camp", date: "2026-11-14", time: "9:00 AM", location: "HAL 2nd Stage Community Hall", host: "HAL 2nd Stage Residents", description: "Free BP, sugar and eye check-ups (volunteer doctors).", rsvps: [], baseGoing: 58, emoji: "🩺" },
];
