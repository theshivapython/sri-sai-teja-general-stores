/* Shop details and sample catalogue. Edit this file to change shop info, products or prices. */
const SHOP = {
  name: 'Sri Sai Teja General Stores',
  tagline: 'Everything your home needs, at your neighbourhood store',
  phone: '',      // e.g. '98xxxxxxxx' — shown in footer and used for WhatsApp when filled
  address: '',    // shop address, shown in footer when filled
  hours: '7:00 AM – 10:00 PM, all days',
  freeAbove: 499,
  deliveryFee: 30
};

const CATEGORIES = [
  { id: 'fruits',    name: 'Fruits',              te: 'పండ్లు',              color: '#d9453a', icon: 'e:🍎' },
  { id: 'veg',       name: 'Vegetables',          te: 'కూరగాయలు',           color: '#4c9a2a', icon: 'e:🥦' },
  { id: 'bakery',    name: 'Bakery',              te: 'బేకరీ',               color: '#c98a3c', icon: 'e:🍞' },
  { id: 'staples',   name: 'Rice, Atta & Dals',   te: 'బియ్యం & పప్పులు',   color: '#c99a4b', icon: 'sack' },
  { id: 'oils',      name: 'Oils & Ghee',         te: 'నూనెలు & నెయ్యి',    color: '#d9a514', icon: 'bottle' },
  { id: 'masala',    name: 'Masala, Salt & Sugar',te: 'మసాలాలు',           color: '#c0492f', icon: 'pouch' },
  { id: 'snacks',    name: 'Snacks & Biscuits',   te: 'స్నాక్స్',           color: '#d97a2b', icon: 'packet' },
  { id: 'beverages', name: 'Tea, Coffee & Drinks',te: 'టీ & కాఫీ',          color: '#7a5236', icon: 'jar' },
  { id: 'dairy',     name: 'Dairy & Breakfast',   te: 'పాలు & టిఫిన్',      color: '#4a86b8', icon: 'carton' },
  { id: 'instant',   name: 'Instant Food',        te: 'ఇన్‌స్టంట్ ఫుడ్',     color: '#b8860b', icon: 'packet' },
  { id: 'hair',      name: 'Hair Care',           te: 'జుట్టు సంరక్షణ',      color: '#6a5fa8', icon: 'bottle' },
  { id: 'bath',      name: 'Soaps & Bath',        te: 'సబ్బులు',            color: '#c75c86', icon: 'bar' },
  { id: 'oral',      name: 'Oral Care',           te: 'దంత సంరక్షణ',        color: '#2f8f9d', icon: 'tube' },
  { id: 'cleaning',  name: 'Laundry & Cleaning',  te: 'క్లీనింగ్',           color: '#3568b0', icon: 'box' },
  { id: 'home',      name: 'Home & Pooja Needs',  te: 'ఇల్లు & పూజ',        color: '#8a6d3b', icon: 'box' },
  { id: 'care',      name: 'Baby & Personal Care',te: 'బేబీ & పర్సనల్ కేర్', color: '#4f9a78', icon: 'tube' }
];

/* Row: [category, type, brand, name, size, MRP, price, pack shape, local search words, tag] */
const ROWS = [
  ['staples','Rice','India Gate','Basmati Rice','1 kg',185,159,'sack','biyyam chawal','best'],
  ['staples','Rice','India Gate','Basmati Rice','5 kg',899,749,'sack','biyyam chawal'],
  ['staples','Rice','Lalitha','Sona Masoori Rice','10 kg',720,649,'sack','biyyam chawal','best'],
  ['staples','Rice','Lalitha','Sona Masoori Rice','25 kg',1700,1549,'sack','biyyam chawal'],
  ['staples','Atta & Flours','Aashirvaad','Whole Wheat Atta','5 kg',285,255,'sack','godhuma pindi gehu','best'],
  ['staples','Atta & Flours','Pillsbury','Chakki Fresh Atta','1 kg',68,62,'sack','godhuma pindi'],
  ['staples','Atta & Flours','Local','Besan (Gram Flour)','500 g',60,52,'pouch','senaga pindi'],
  ['staples','Atta & Flours','Local','Idli Rava','1 kg',65,56,'pouch','ravva suji'],
  ['staples','Atta & Flours','Local','Bombay Rava','500 g',38,32,'pouch','upma ravva sooji'],
  ['staples','Dals & Pulses','Tata Sampann','Toor Dal','1 kg',210,179,'pouch','kandi pappu arhar','best'],
  ['staples','Dals & Pulses','Local','Moong Dal','1 kg',160,139,'pouch','pesara pappu'],
  ['staples','Dals & Pulses','Local','Urad Dal','1 kg',175,152,'pouch','minapa pappu'],
  ['staples','Dals & Pulses','Local','Chana Dal','1 kg',120,102,'pouch','senaga pappu'],
  ['staples','Dals & Pulses','Local','Groundnuts','1 kg',180,155,'pouch','palli verusenaga peanuts'],

  ['oils','Cooking Oil','Freedom','Sunflower Oil','1 L',165,142,'bottle','noone nune tel','best'],
  ['oils','Cooking Oil','Freedom','Sunflower Oil','5 L',820,715,'jar','noone nune tel'],
  ['oils','Cooking Oil','Gold Drop','Groundnut Oil','1 L',210,189,'bottle','palli noone'],
  ['oils','Cooking Oil','Fortune','Rice Bran Oil','1 L',170,149,'bottle','noone'],
  ['oils','Cooking Oil','Idhayam','Gingelly Oil','500 ml',230,209,'bottle','nuvvula noone sesame'],
  ['oils','Ghee & Vanaspati','Amul','Pure Ghee','500 ml',345,319,'jar','neyyi','best'],
  ['oils','Ghee & Vanaspati','Heritage','Cow Ghee','200 ml',160,148,'jar','neyyi'],

  ['masala','Salt & Sugar','Tata','Iodised Salt','1 kg',28,26,'pouch','uppu namak','best'],
  ['masala','Salt & Sugar','Local','Sugar','1 kg',52,46,'pouch','panchadara chakkera cheeni'],
  ['masala','Salt & Sugar','Local','Jaggery','500 g',48,42,'box','bellam gud'],
  ['masala','Spices','Aachi','Red Chilli Powder','200 g',90,78,'pouch','karam mirchi','best'],
  ['masala','Spices','Aachi','Turmeric Powder','200 g',62,52,'pouch','pasupu haldi'],
  ['masala','Spices','Everest','Garam Masala','100 g',95,86,'box','masala'],
  ['masala','Spices','MTR','Sambar Powder','200 g',135,118,'pouch','sambar podi'],
  ['masala','Spices','Local','Cumin Seeds','100 g',60,49,'pouch','jeelakarra jeera'],
  ['masala','Spices','Local','Mustard Seeds','100 g',25,20,'pouch','avalu rai'],
  ['masala','Spices','Local','Tamarind','500 g',130,110,'pouch','chintapandu imli'],
  ['masala','Pickles & Sauces','Priya','Mango Avakaya Pickle','300 g',125,109,'jar','pachadi uragaya achar','best'],
  ['masala','Pickles & Sauces','Kissan','Tomato Ketchup','500 g',140,119,'bottle','sauce'],

  ['snacks','Biscuits','Parle','Parle-G Biscuits','800 g',95,88,'packet','biscuit','best'],
  ['snacks','Biscuits','Britannia','Good Day Cashew','200 g',45,40,'packet','biscuit cookies'],
  ['snacks','Biscuits','Britannia','Marie Gold','250 g',40,36,'packet','biscuit'],
  ['snacks','Biscuits','Sunfeast','Dark Fantasy','150 g',80,68,'box','chocolate biscuit'],
  ['snacks','Namkeen & Chips','Haldiram\'s','Aloo Bhujia','400 g',130,112,'packet','mixture namkeen'],
  ['snacks','Namkeen & Chips','Lay\'s','Classic Salted Chips','90 g',40,36,'packet','chips'],
  ['snacks','Namkeen & Chips','Kurkure','Masala Munch','90 g',20,20,'packet','kurkure'],
  ['snacks','Chocolates','Cadbury','Dairy Milk Silk','60 g',90,85,'box','chocolate'],
  ['snacks','Chocolates','Nestlé','KitKat Share Pack','110 g',100,89,'box','chocolate'],

  ['beverages','Tea','Red Label','Tea Powder','500 g',320,279,'box','chai podi','best'],
  ['beverages','Tea','Tata','Tata Tea Gold','250 g',165,148,'box','chai'],
  ['beverages','Coffee','Bru','Instant Coffee','100 g',230,205,'jar','kaapi coffee'],
  ['beverages','Coffee','Nescafé','Classic Coffee','50 g',190,172,'jar','kaapi'],
  ['beverages','Health Drinks','Horlicks','Classic Malt','500 g',285,258,'jar','malt'],
  ['beverages','Health Drinks','Boost','Boost Energy Drink','500 g',295,265,'jar','malt'],
  ['beverages','Cold Drinks','Thums Up','Thums Up','750 ml',45,40,'bottle','soft drink cool drink'],
  ['beverages','Cold Drinks','Maaza','Mango Drink','1.2 L',75,68,'bottle','juice cool drink'],

  ['dairy','Dairy','Heritage','Toned Milk','500 ml',30,29,'carton','paalu doodh','best'],
  ['dairy','Dairy','Heritage','Fresh Curd','400 g',40,38,'jar','perugu dahi'],
  ['dairy','Dairy','Amul','Butter','100 g',62,59,'box','venna makhan'],
  ['dairy','Dairy','Amul','Cheese Slices','200 g',150,135,'box','cheese'],
  ['dairy','Breakfast','Kellogg\'s','Corn Flakes','475 g',210,179,'box','cereal'],
  ['dairy','Breakfast','Quaker','Oats','1 kg',210,175,'pouch','oats'],
  ['dairy','Breakfast','Local','Poha','500 g',45,38,'pouch','atukulu'],
  ['dairy','Breakfast','Britannia','Bread','400 g',45,43,'packet','bread'],

  ['instant','Noodles & Pasta','Maggi','Masala Noodles (8 pack)','560 g',112,102,'packet','noodles','best'],
  ['instant','Noodles & Pasta','Yippee','Magic Masala Noodles','240 g',60,54,'packet','noodles'],
  ['instant','Noodles & Pasta','Bambino','Roasted Vermicelli','400 g',55,48,'packet','semiya sevai'],
  ['instant','Ready Mixes','MTR','Idli Mix','500 g',135,115,'pouch','tiffin mix'],
  ['instant','Ready Mixes','MTR','Gulab Jamun Mix','175 g',110,95,'box','sweet mix'],
  ['instant','Ready Mixes','Knorr','Tomato Soup','53 g',65,58,'pouch','soup'],

  ['hair','Hair Oil','Parachute','Coconut Hair Oil','500 ml',245,215,'bottle','kobbari noone nariyal','best'],
  ['hair','Hair Oil','Dabur','Amla Hair Oil','275 ml',160,138,'bottle','usiri noone'],
  ['hair','Hair Oil','Bajaj','Almond Drops Oil','200 ml',125,108,'bottle','badam oil'],
  ['hair','Hair Oil','Navratna','Cool Hair Oil','200 ml',120,105,'bottle','thanda tel'],
  ['hair','Shampoo','Clinic Plus','Strong & Long Shampoo','340 ml',230,189,'bottle','shampoo','best'],
  ['hair','Shampoo','Head & Shoulders','Anti-Dandruff Shampoo','340 ml',399,329,'bottle','shampoo dandruff'],
  ['hair','Shampoo','Dove','Intense Repair Shampoo','340 ml',385,319,'bottle','shampoo'],
  ['hair','Shampoo','Sunsilk','Black Shine Shampoo','180 ml',160,138,'bottle','shampoo'],
  ['hair','Conditioner & Colour','Dove','Conditioner','175 ml',230,199,'tube','conditioner'],
  ['hair','Conditioner & Colour','Godrej','Expert Hair Colour','Pack of 4',160,142,'box','hair dye'],

  ['bath','Bath Soap','Santoor','Sandal Soap (4 × 125 g)','500 g',185,159,'bar','sabbu sabun','best'],
  ['bath','Bath Soap','Lux','Rose Soap (3 × 150 g)','450 g',165,142,'bar','sabbu sabun'],
  ['bath','Bath Soap','Dove','Cream Beauty Bar (3 × 100 g)','300 g',225,196,'bar','sabbu sabun'],
  ['bath','Bath Soap','Mysore Sandal','Sandal Soap','125 g',75,70,'bar','sabbu'],
  ['bath','Bath Soap','Lifebuoy','Total Soap (4 × 100 g)','400 g',140,122,'bar','sabbu'],
  ['bath','Bath Soap','Medimix','Ayurvedic Soap','125 g',55,50,'bar','sabbu'],
  ['bath','Body Wash & Handwash','Dettol','Liquid Handwash Refill','675 ml',109,94,'pouch','handwash'],
  ['bath','Body Wash & Handwash','Fiama','Shower Gel','250 ml',199,165,'bottle','body wash'],

  ['oral','Toothpaste','Colgate','Strong Teeth Toothpaste','200 g',125,109,'tube','paste','best'],
  ['oral','Toothpaste','Dabur','Red Toothpaste','200 g',135,118,'tube','paste'],
  ['oral','Toothpaste','Sensodyne','Fresh Mint','70 g',170,155,'tube','paste sensitive'],
  ['oral','Brushes & Mouthwash','Oral-B','Toothbrush (Pack of 3)','3 pcs',90,75,'box','brush'],
  ['oral','Brushes & Mouthwash','Listerine','Cool Mint Mouthwash','250 ml',160,142,'bottle','mouthwash'],

  ['cleaning','Detergents','Surf Excel','Easy Wash Powder','1 kg',150,134,'pouch','surf detergent','best'],
  ['cleaning','Detergents','Ariel','Matic Front Load','1 kg',280,245,'box','detergent'],
  ['cleaning','Detergents','Rin','Detergent Bar (4 pack)','1 kg',104,95,'bar','battala sabbu'],
  ['cleaning','Detergents','Comfort','Fabric Conditioner','860 ml',235,199,'bottle','softener'],
  ['cleaning','Dishwash','Vim','Dishwash Bar (3 pack)','600 g',65,60,'bar','ginnela sabbu','best'],
  ['cleaning','Dishwash','Vim','Dishwash Liquid','750 ml',180,155,'bottle','utensil'],
  ['cleaning','Floor & Toilet','Harpic','Toilet Cleaner','1 L',215,189,'bottle','bathroom'],
  ['cleaning','Floor & Toilet','Lizol','Floor Cleaner Citrus','975 ml',230,199,'bottle','phenyl'],

  ['home','Pooja Needs','Cycle','Agarbatti','Pack of 3',150,129,'box','agarbathi incense','best'],
  ['home','Pooja Needs','Mangaldeep','Camphor','100 g',130,115,'box','karpooram'],
  ['home','Pooja Needs','Local','Deepam Oil','1 L',190,165,'bottle','deepam noone'],
  ['home','Pooja Needs','Local','Cotton Wicks','Pack of 200',40,32,'packet','vattulu'],
  ['home','Household','Good Knight','Mosquito Refill (2 pack)','90 ml',170,155,'box','mosquito all out'],
  ['home','Household','Local','Match Box (10 pack)','10 pcs',20,18,'box','aggipetti'],
  ['home','Household','Eveready','AA Batteries','4 pcs',90,80,'box','cell battery'],
  ['home','Household','Origami','Paper Napkins','100 pulls',75,62,'box','tissue'],

  ['care','Baby Care','Pampers','Baby Diaper Pants M','56 pcs',849,699,'packet','diapers'],
  ['care','Baby Care','Johnson\'s','Baby Soap','100 g',75,68,'bar','baby sabbu'],
  ['care','Baby Care','Himalaya','Baby Powder','200 g',150,132,'bottle','powder'],
  ['care','Skin Care','Ponds','Talcum Powder','300 g',210,175,'bottle','powder'],
  ['care','Skin Care','Vaseline','Body Lotion','400 ml',375,299,'bottle','lotion moisturiser'],
  ['care','Skin Care','Fair & Lovely','Glow & Lovely Cream','50 g',130,115,'tube','face cream'],
  ['care','Hygiene','Whisper','Ultra Clean XL','30 pads',360,315,'packet','sanitary pads'],
  ['care','Hygiene','Gillette','Guard Razor','1 pc',30,28,'box','shaving'],
  ['care','Hygiene','Dettol','Antiseptic Liquid','250 ml',140,128,'bottle','dettol first aid'],

  ['fruits','Fresh Fruits','Local','Fresh Apples','1 kg',165,99,'e:🍎','apple seb','best'],
  ['fruits','Fresh Fruits','Local','Banana','1 kg',70,49,'e:🍌','arati pandu kela','best'],
  ['fruits','Fresh Fruits','Local','Oranges','1 kg',120,89,'e:🍊','kamala santra'],
  ['fruits','Fresh Fruits','Local','Grapes','500 g',80,59,'e:🍇','draksha angoor'],
  ['fruits','Fresh Fruits','Local','Mangoes','1 kg',180,140,'e:🥭','mamidi aam'],
  ['veg','Fresh Vegetables','Local','Tomato','1 kg',60,39,'e:🍅','tamata tamatar','best'],
  ['veg','Fresh Vegetables','Local','Potato','1 kg',39,29,'e:🥔','bangaladumpa aloo','best'],
  ['veg','Fresh Vegetables','Local','Onion','1 kg',55,38,'e:🧅','ullipaya pyaz','best'],
  ['veg','Fresh Vegetables','Local','Carrot','500 g',45,34,'e:🥕','gajar'],
  ['veg','Fresh Vegetables','Local','Brinjal','500 g',35,26,'e:🍆','vankaya baingan'],
  ['veg','Fresh Vegetables','Local','Broccoli','250 g',70,55,'e:🥦','broccoli'],
  ['veg','Fresh Vegetables','Local','Green Chillies','250 g',30,22,'e:🌶️','mirapakaya mirchi'],
  ['bakery','Breads & Buns','Local','Milk Bread','400 g',50,42,'e:🍞','bread'],
  ['bakery','Breads & Buns','Local','Fruit Buns','Pack of 4',40,32,'e:🥯','bun'],
  ['bakery','Cakes & Rusk','Britannia','Fruit Cake','250 g',80,70,'e:🍰','cake'],
  ['bakery','Cakes & Rusk','Local','Cookies','300 g',110,89,'e:🍪','biscuit cookies']
];

const BASE_PRODUCTS = ROWS.map((r, i) => ({
  id: 'p' + (i + 1),
  cat: r[0], type: r[1], brand: r[2], name: r[3], size: r[4],
  mrp: r[5], price: r[6], shape: r[7], alias: r[8] || '', best: r[9] === 'best',
  stock: i % 29 === 17 ? 0 : i % 11 === 5 ? 4 : 18 + (i * 7) % 60
}));

/* Real product photos. Put the file in the images folder and add a line here, e.g.  p1: 'images/p1.jpg'
   Products without a photo show a drawn pack. images/photo-list.csv says which id is which product.
   Use only photos you took yourself or have permission to use. */
const PHOTOS = {
  p104: 'images/p104.jpg',
  p79: 'images/p79.jpg',
  p70: 'images/p70.jpg',
  p68: 'images/p68.jpg',
  p67: 'images/p67.jpg',
  p66: 'images/p66.jpg',
  p65: 'images/p65.jpg',
  p69: 'images/p69.jpg',
  p71: 'images/p71.jpg',
  p72: 'images/p72.jpg',
  p73: 'images/p73.jpg',
  p75: 'images/p75.jpg',
  p76: 'images/p76.jpg',
  p77: 'images/p77.jpg',
  p78: 'images/p78.jpg',
  p80: 'images/p80.jpg',
  p81: 'images/p81.jpg',
  p83: 'images/p83.jpg',
  p84: 'images/p84.jpg',
  p85: 'images/p85.jpg',
  p86: 'images/p86.jpg',
  p87: 'images/p87.jpg',
  p88: 'images/p88.jpg',
  p91: 'images/p91.jpg',
  p95: 'images/p95.jpg',
  p105: 'images/p105.jpg',
  p106: 'images/p106.jpg',
  p107: 'images/p107.jpg',
  p108: 'images/p108.jpg',
  p109: 'images/p109.jpg',
  p110: 'images/p110.jpg',
  p111: 'images/p111.jpg',
  p112: 'images/p112.jpg'
};

/* Ready-made kits: [product name + size] pairs resolved against the catalogue */
const KITS = [
  { id: 'monthly', name: 'Monthly Ration Kit', desc: 'Rice, atta, dal, oil, salt, sugar and tea for a family', items: ['Sona Masoori Rice|10 kg','Whole Wheat Atta|5 kg','Toor Dal|1 kg','Sunflower Oil|5 L','Iodised Salt|1 kg','Sugar|1 kg','Tea Powder|500 g'] },
  { id: 'bathkit', name: 'Bathroom Refill Kit', desc: 'Soap, shampoo, toothpaste, hair oil and handwash', items: ['Sandal Soap (4 × 125 g)|500 g','Strong & Long Shampoo|340 ml','Strong Teeth Toothpaste|200 g','Coconut Hair Oil|500 ml','Liquid Handwash Refill|675 ml'] },
  { id: 'pooja', name: 'Pooja Kit', desc: 'Agarbatti, camphor, deepam oil, wicks and match box', items: ['Agarbatti|Pack of 3','Camphor|100 g','Deepam Oil|1 L','Cotton Wicks|Pack of 200','Match Box (10 pack)|10 pcs'] }
];

const COUPONS = {
  SAI50:   { label: '₹50 off on orders above ₹499', min: 499, calc: () => 50 },
  FIRST10: { label: '10% off your first order (up to ₹100)', min: 199, first: true, calc: t => Math.min(100, Math.round(t * 0.1)) }
};

/* Demo-only staff accounts. Replace with a real server-side login before going live. */
const STAFF = [
  { id: 'ADMIN',  pin: '9999', name: 'Store Manager', role: 'manager' },
  { id: 'EMP001', pin: '1234', name: 'Counter Staff', role: 'staff' }
];
