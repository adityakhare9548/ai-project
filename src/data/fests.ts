export interface FestDish {
  id: string;
  name: string;
  description: string;
  price: number;
  isVeg: boolean;
  prepTime: number;
  stall: string;
  image: string;
  badge?: string;
  /** Optional link to a regular canteen menu item so it can be added straight to cart */
  menuItemId?: string;
}

export interface FestScheduleSlot {
  time: string;
  title: string;
  detail: string;
}

export interface FestEvent {
  id: string;
  title: string;
  tagline: string;
  date: string;
  hours: string;
  location: string;
  entry: string;
  perk: string;
  promoCode: string;
  accent: string;
  bannerImage: string;
  description: string;
  highlights: string[];
  schedule: FestScheduleSlot[];
  dishes: FestDish[];
}

export const FEST_EVENTS: FestEvent[] = [
  {
    id: 'winter-food-carnival',
    title: 'Winter Food Carnival',
    tagline: 'Street-food stalls, sizzling tandoori platters & dessert pop-ups under the campus lights.',
    date: 'Sat, 28 Dec 2026',
    hours: '11:00 AM – 10:00 PM',
    location: 'Central Lawn & Food Court',
    entry: 'Free Entry for Students',
    perk: '20% OFF with CAMPUS20',
    promoCode: 'CAMPUS20',
    accent: '#FF7138',
    bannerImage:
      'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1200&q=80',
    description:
      'Our biggest winter culinary pop-up brings 12 themed stalls to the Central Lawn. Enjoy live tandoor counters, butter-rich Mumbai street classics, crispy wok snacks, and warm desserts with extended evening hours and express digital token pickup.',
    highlights: [
      '12 live themed food stalls & dessert carts',
      'Dedicated Veg & Non-Veg grill lanes',
      'Express digital token pickup lane at Stall C-01',
      '20% discount above ₹120 using code CAMPUS20',
    ],
    schedule: [
      { time: '11:00 AM', title: 'Carnival Gates Open', detail: 'Breakfast chaats, dosa & hot beverages.' },
      { time: '01:00 PM', title: 'Tandoor & Biryani Hour', detail: 'Fresh dum biryani & smoky tikka batches.' },
      { time: '05:30 PM', title: 'Street-Food Sunset Rush', detail: 'Pav bhaji, momos & peri-peri fries live.' },
      { time: '08:00 PM', title: 'Warm Dessert Finale', detail: 'Choco lava brownies & gulab jamun bar.' },
    ],
    dishes: [
      {
        id: 'wfc-1',
        name: 'Butter Pav Bhaji',
        description: 'Slow-simmered spiced veggie mash finished with Amul butter and toasted pav.',
        price: 95,
        isVeg: true,
        prepTime: 8,
        stall: 'Stall 01 • Bombay Street',
        badge: 'Carnival Special',
        image:
          'https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&w=900&q=80',
        menuItemId: 'm5',
      },
      {
        id: 'wfc-2',
        name: 'Hyderabadi Chicken Biryani',
        description: 'Fragrant saffron basmati layered with spiced chicken and served with cool raita.',
        price: 165,
        isVeg: false,
        prepTime: 10,
        stall: 'Stall 03 • Royal Dum',
        badge: 'Fest Exclusive Batch',
        image:
          'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=900&q=80',
        menuItemId: 'm10',
      },
      {
        id: 'wfc-3',
        name: 'Smoky Tandoori Platter',
        description: 'Assorted charred paneer tikka, malai mushrooms, mint chutney & pickled onions.',
        price: 189,
        isVeg: true,
        prepTime: 12,
        stall: 'Stall 04 • Live Tandoor',
        badge: 'Carnival Only',
        image:
          'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=900&q=80',
      },
      {
        id: 'wfc-4',
        name: 'Punjabi Chole Bhature',
        description: 'Fluffy golden bhature paired with rich Amritsari chole and tangy pickles.',
        price: 110,
        isVeg: true,
        prepTime: 9,
        stall: 'Stall 02 • North Spice',
        image:
          'https://images.unsplash.com/photo-1626132647523-66f5bf380027?auto=format&fit=crop&w=900&q=80',
        menuItemId: 'm23',
      },
      {
        id: 'wfc-5',
        name: 'Crispy Chilli Paneer',
        description: 'Wok-tossed cottage cheese cubes glazed in fiery garlic-soy sauce and peppers.',
        price: 135,
        isVeg: true,
        prepTime: 9,
        stall: 'Stall 06 • Wok Express',
        image:
          'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=900&q=80',
        menuItemId: 'm18',
      },
      {
        id: 'wfc-6',
        name: 'Choco Lava Brownie',
        description: 'Warm fudgy dark-chocolate brownie with a molten core and vanilla drizzle.',
        price: 90,
        isVeg: true,
        prepTime: 5,
        stall: 'Stall 08 • Sweet Stop',
        badge: 'Evening Hit',
        image:
          'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=900&q=80',
        menuItemId: 'm17',
      },
    ],
  },
  {
    id: 'chai-maggi-acoustic-night',
    title: 'Chai & Maggi Acoustic Night',
    tagline: 'Live indie campus sets paired with steaming cutting chai & loaded midnight snacks.',
    date: 'Fri, 3 Jan 2027',
    hours: '6:00 PM – 9:30 PM',
    location: 'Open-Air Amphitheatre',
    entry: 'Free Entry with Student ID',
    perk: 'Combos starting ₹69',
    promoCode: 'QUEUEBIT10',
    accent: '#9166FF',
    bannerImage:
      'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1200&q=80',
    description:
      'Unwind after Friday lectures under fairy lights with acoustic guitar sets from campus bands. The amphitheatre counter serves freshly brewed ginger-cardamom chai, loaded cheese Maggi, crispy samosas, and shareable snack bowls.',
    highlights: [
      'Live acoustic performances by campus music clubs',
      'Fresh ginger-elaichi cutting chai every 10 minutes',
      'Instant 10% off orders above ₹60 with QUEUEBIT10',
      'Outdoor blanket & amphitheatre step seating',
    ],
    schedule: [
      { time: '06:00 PM', title: 'Warm-Up Chai Bar', detail: 'Cutting masala chai, samosas & vada pav.' },
      { time: '06:45 PM', title: 'Acoustic Set 1', detail: 'Indie unplugged trio & open mic slots.' },
      { time: '08:00 PM', title: 'Loaded Maggi Rush', detail: 'Cheese, tandoori & egg masala Maggi bowls.' },
      { time: '09:00 PM', title: 'Closing Jam & Dessert', detail: 'Hot brownies & cold coffee refills.' },
    ],
    dishes: [
      {
        id: 'cmn-1',
        name: 'Cheese Masala Maggi',
        description: 'Classic spiced noodles crowned with melted cheddar, corn & butter.',
        price: 60,
        isVeg: true,
        prepTime: 6,
        stall: 'Counter A • Midnight Bowl',
        badge: 'Night Classic',
        image:
          'https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?auto=format&fit=crop&w=900&q=80',
        menuItemId: 'm9',
      },
      {
        id: 'cmn-2',
        name: 'Cutting Masala Chai',
        description: 'Strong Assam tea simmered with crushed ginger, cardamom & aromatic spices.',
        price: 20,
        isVeg: true,
        prepTime: 3,
        stall: 'Counter B • Chai Tapri',
        image:
          'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=900&q=80',
        menuItemId: 'm13',
      },
      {
        id: 'cmn-3',
        name: 'Crispy Samosa (2 pcs)',
        description: 'Flaky golden pastry stuffed with spiced potatoes, peas & sweet tamarind dip.',
        price: 35,
        isVeg: true,
        prepTime: 4,
        stall: 'Counter B • Chai Tapri',
        image:
          'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=900&q=80',
        menuItemId: 'm3',
      },
      {
        id: 'cmn-4',
        name: 'Mumbai Vada Pav',
        description: 'Garlic-chutney batata vada tucked inside buttered pav with fried green chilli.',
        price: 30,
        isVeg: true,
        prepTime: 4,
        stall: 'Counter A • Midnight Bowl',
        image:
          'https://images.unsplash.com/photo-1606755962773-d324e0a13086?auto=format&fit=crop&w=900&q=80',
        menuItemId: 'm4',
      },
      {
        id: 'cmn-5',
        name: 'Steamed Veg Momos (8 pcs)',
        description: 'Soft dumplings packed with herbed veggies and served with fiery red chutney.',
        price: 75,
        isVeg: true,
        prepTime: 7,
        stall: 'Counter C • Steam Cart',
        image:
          'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=900&q=80',
        menuItemId: 'm26',
      },
      {
        id: 'cmn-6',
        name: 'Double Egg Roll',
        description: 'Flaky paratha wrapped with spiced omelette, crunchy onions & tangy sauce.',
        price: 85,
        isVeg: false,
        prepTime: 7,
        stall: 'Counter C • Steam Cart',
        badge: 'Fan Pick',
        image:
          'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=900&q=80',
        menuItemId: 'm34',
      },
    ],
  },
  {
    id: 'techfest-express-fuel-pass',
    title: 'TechFest Express Fuel Pass',
    tagline: 'Priority hackathon lanes, grab-and-go burgers, cold coffee & flat ₹50 off group feasts.',
    date: 'Thu, 9 Jan 2027',
    hours: '9:00 AM – 11:00 PM',
    location: 'Block B Express Lane',
    entry: 'Open to Participants & Students',
    perk: 'Flat ₹50 OFF with FIRST50',
    promoCode: 'FIRST50',
    accent: '#35D8FF',
    bannerImage:
      'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=1200&q=80',
    description:
      'Built for hackathon teams, robotics builders, and workshop attendees who cannot afford to leave their laptops for long. Pre-order quick high-energy combos, skip the main canteen line via Block B Express Lane, and save ₹50 on team orders over ₹180.',
    highlights: [
      'Priority Block B token pickup (under 6 min avg)',
      'Flat ₹50 off orders above ₹180 with FIRST50',
      'One-hand desk-friendly wraps, burgers & fries',
      'Iced coffee & hydration jugs all day',
    ],
    schedule: [
      { time: '09:00 AM', title: 'Kickoff Fuel Station', detail: 'Grilled sandwiches, omelette toast & filter coffee.' },
      { time: '01:30 PM', title: 'Sprint Lunch Drop', detail: 'Burgers, pizzas & kathi rolls with express pickup.' },
      { time: '06:00 PM', title: 'Caffeine Boost Hour', detail: 'Signature cold coffee & peri-peri fries.' },
      { time: '09:30 PM', title: 'Late-Night Demo Fuel', detail: 'Loaded nachos & wok noodles until close.' },
    ],
    dishes: [
      {
        id: 'tff-1',
        name: 'Quantum Crunch Burger',
        description: 'Double-crisp patty with melted cheese, crunchy slaw & smoky house mayo.',
        price: 110,
        isVeg: true,
        prepTime: 8,
        stall: 'Lane B1 • Burger Lab',
        badge: 'Desk-Friendly',
        image:
          'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=80',
        menuItemId: 'm7',
      },
      {
        id: 'tff-2',
        name: 'Paneer Tikka Pizza',
        description: 'Stone-baked crust topped with charred paneer tikka, peppers & mozzarella.',
        price: 185,
        isVeg: true,
        prepTime: 12,
        stall: 'Lane B2 • Oven Pod',
        badge: 'Team Share',
        image:
          'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=900&q=80',
        menuItemId: 'm8',
      },
      {
        id: 'tff-3',
        name: 'Peri Peri French Fries',
        description: 'Golden double-fried potato sticks tossed in zesty African bird-eye seasoning.',
        price: 70,
        isVeg: true,
        prepTime: 5,
        stall: 'Lane B1 • Burger Lab',
        image:
          'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=900&q=80',
        menuItemId: 'm11',
      },
      {
        id: 'tff-4',
        name: 'Signature Cold Coffee',
        description: 'Thick chilled espresso shake blended with vanilla cream & cocoa dust.',
        price: 80,
        isVeg: true,
        prepTime: 4,
        stall: 'Lane B3 • Brew Pod',
        badge: 'Energy Boost',
        image:
          'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=80',
        menuItemId: 'm15',
      },
      {
        id: 'tff-5',
        name: 'Masala Egg Omelette Toast',
        description: 'Fluffy two-egg spiced omelette layered over crisp buttered sourdough toast.',
        price: 65,
        isVeg: false,
        prepTime: 6,
        stall: 'Lane B3 • Brew Pod',
        image:
          'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=900&q=80',
        menuItemId: 'm33',
      },
      {
        id: 'tff-6',
        name: 'Loaded Cheese Nachos',
        description: 'Crisp tortilla chips smothered in jalapeños, salsa, beans & warm cheese sauce.',
        price: 105,
        isVeg: true,
        prepTime: 6,
        stall: 'Lane B2 • Oven Pod',
        image:
          'https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?auto=format&fit=crop&w=900&q=80',
        menuItemId: 'm27',
      },
    ],
  },
];
