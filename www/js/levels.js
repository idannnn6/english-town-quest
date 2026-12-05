// 5th Grade English Curriculum - 5 Gated Levels x 7 Interactive Tasks = 35 Tasks

const WORD_BOOK_CARDS = [
  { id: 'w1', word: 'under', emoji: '🛏️', category: 'Prepositions' },
  { id: 'w2', word: 'between', emoji: '🧸', category: 'Prepositions' },
  { id: 'w3', word: 'behind', emoji: '🪴', category: 'Prepositions' },
  { id: 'w4', word: 'striped', emoji: '👕', category: 'Adjectives' },
  { id: 'w5', word: 'cozy', emoji: '🧣', category: 'Adjectives' },
  { id: 'w6', word: 'backpack', emoji: '🎒', category: 'Bedroom' },
  { id: 'w7', word: 'in front of', emoji: '🪞', category: 'Prepositions' },
  { id: 'w8', word: 'pancake', emoji: '🥞', category: 'Cafe Food' },
  { id: 'w9', word: 'smoothie', emoji: '🥤', category: 'Drinks' },
  { id: 'w10', word: 'croissant', emoji: '🥐', category: 'Bakery' },
  { id: 'w11', word: 'sweet', emoji: '🧁', category: 'Adjectives' },
  { id: 'w12', word: 'fresh', emoji: '🥗', category: 'Adjectives' },
  { id: 'w13', word: 'lemonade', emoji: '🍋', category: 'Drinks' },
  { id: 'w14', word: 'soup', emoji: '🍲', category: 'Cafe Food' },
  { id: 'w15', word: 'carton of milk', emoji: '🥛', category: 'Quantities' },
  { id: 'w16', word: 'loaf of bread', emoji: '🍞', category: 'Quantities' },
  { id: 'w17', word: 'cereal', emoji: '🥣', category: 'Supermarket' },
  { id: 'w18', word: 'broccoli', emoji: '🥦', category: 'Vegetables' },
  { id: 'w19', word: 'strawberries', emoji: '🍓', category: 'Fruit' },
  { id: 'w20', word: 'cheese', emoji: '🧀', category: 'Dairy' },
  { id: 'w21', word: 'honey', emoji: '🍯', category: 'Supermarket' },
  { id: 'w22', word: 'hungry', emoji: '🦴', category: 'Feelings' },
  { id: 'w23', word: 'thirsty', emoji: '💧', category: 'Feelings' },
  { id: 'w24', word: 'bandage', emoji: '🩹', category: 'Vet Clinic' },
  { id: 'w25', word: 'sleepy', emoji: '🛌', category: 'Feelings' },
  { id: 'w26', word: 'dirty', emoji: '🧼', category: 'Adjectives' },
  { id: 'w27', word: 'scared', emoji: '🧸', category: 'Feelings' },
  { id: 'w28', word: 'medicine', emoji: '💊', category: 'Vet Clinic' },
  { id: 'w29', word: 'evening', emoji: '🌆', category: 'Time' },
  { id: 'w30', word: 'balloons', emoji: '🎈', category: 'Party' },
  { id: 'w31', word: 'microphone', emoji: '🎤', category: 'Music' },
  { id: 'w32', word: 'gift box', emoji: '🎁', category: 'Party' },
  { id: 'w33', word: 'camera', emoji: '📸', category: 'Objects' },
  { id: 'w34', word: 'fireworks', emoji: '🎆', category: 'Celebration' },
  { id: 'w35', word: 'celebrate', emoji: '🥳', category: 'Action Verbs' }
];

const LEVELS = [
  {
    id: 1,
    title: 'My Bedroom & Closet',
    shortName: 'Bedroom',
    icon: '🛏️',
    topicLabel: 'Prepositions & Clothes',
    friendCharId: 'char3',
    bgStyle: 'linear-gradient(180deg, #ffccd5 0%, #fff0f3 66%, #deb887 66%, #c89f6d 100%)',
    zones: [
      { id: 'on_bed', label: '🛏️ On the Bed', x: 10, y: 42, w: 22, h: 20 },
      { id: 'under_bed', label: '⬇️ Under the Bed', x: 10, y: 65, w: 22, h: 14 },
      { id: 'in_closet', label: '🚪 Inside the Closet', x: 36, y: 24, w: 20, h: 36 },
      { id: 'between_lamps', label: '💡 Between the Lamps', x: 60, y: 34, w: 20, h: 22 },
      { id: 'wear_player', label: '👕 Dress Explorer', x: 82, y: 26, w: 15, h: 48 }
    ],
    items: [
      { id: 'red_sneakers', emoji: '👟', label: 'Red Sneakers', category: 'shoes' },
      { id: 'striped_shirt', emoji: '👕', label: 'Striped Shirt', category: 'clothes' },
      { id: 'warm_scarf', emoji: '🧣', label: 'Warm Scarf', category: 'clothes' },
      { id: 'yellow_cap', emoji: '🧢', label: 'Yellow Cap', category: 'hat' },
      { id: 'school_bag', emoji: '🎒', label: 'Blue Backpack', category: 'bag' },
      { id: 'teddy_bear', emoji: '🧸', label: 'Soft Teddy', category: 'toy' },
      { id: 'story_book', emoji: '📘', label: 'English Book', category: 'book' },
      { id: 'guitar', emoji: '🎸', label: 'Acoustic Guitar', category: 'music' },
      { id: 'alarm_clock', emoji: '⏰', label: 'Alarm Clock', category: 'object' },
      { id: 'sunglasses', emoji: '🕶️', label: 'Cool Glasses', category: 'hat' }
    ],
    tasks: [
      {
        mode: 'single',
        prompt: 'Put the red sneakers UNDER the bed so the floor stays tidy!',
        hint: 'Look for the zone at the bottom labeled "Under the Bed" and drag the shoes there.',
        targetItem: 'red_sneakers',
        targetZone: 'under_bed',
        unlockWord: 'w1'
      },
      {
        mode: 'single',
        prompt: 'It is chilly outside! Put the warm scarf ON the explorer.',
        hint: 'Drag the red scarf onto your character on the right side.',
        targetItem: 'warm_scarf',
        targetZone: 'wear_player',
        unlockWord: 'w5'
      },
      {
        mode: 'single',
        prompt: 'Place the soft teddy bear ON the bed next to the pillow.',
        hint: 'Drag the teddy bear to the top of the bed zone.',
        targetItem: 'teddy_bear',
        targetZone: 'on_bed',
        unlockWord: 'w2'
      },
      {
        mode: 'single',
        prompt: 'Put the alarm clock BETWEEN the lamps on the shelf.',
        hint: 'Find the shelf zone labeled "Between the Lamps".',
        targetItem: 'alarm_clock',
        targetZone: 'between_lamps',
        unlockWord: 'w7'
      },
      {
        mode: 'single',
        prompt: 'Hang the clean striped shirt INSIDE the closet.',
        hint: 'Drag the shirt into the open closet in the middle.',
        targetItem: 'striped_shirt',
        targetZone: 'in_closet',
        unlockWord: 'w4'
      },
      {
        mode: 'single',
        prompt: 'Time for school! Put the blue backpack ON the bed so you do not forget it.',
        hint: 'Drag the backpack onto the bed.',
        targetItem: 'school_bag',
        targetZone: 'on_bed',
        unlockWord: 'w6'
      },
      {
        mode: 'single',
        prompt: 'Put the bright yellow cap ON the explorer to finish your outfit!',
        hint: 'Drag the yellow cap onto your character.',
        targetItem: 'yellow_cap',
        targetZone: 'wear_player',
        unlockWord: 'w3'
      }
    ]
  },
  {
    id: 2,
    title: 'Cozy Cafe & Bakery',
    shortName: 'Bakery Cafe',
    icon: '🧁',
    topicLabel: 'Food, Drinks & Quantities',
    friendCharId: 'char2',
    bgStyle: 'linear-gradient(180deg, #fde4cf 0%, #fff1e6 65%, #b5838d 65%, #6d6875 100%)',
    zones: [
      { id: 'serving_tray', label: '🍽️ Customer Serving Tray', x: 34, y: 38, w: 34, h: 32 },
      { id: 'chef_taste', label: '😋 Feed Chef Leo', x: 74, y: 26, w: 18, h: 46 }
    ],
    items: [
      { id: 'pancake', emoji: '🥞', label: 'Sweet Pancake' },
      { id: 'croissant', emoji: '🥐', label: 'Warm Croissant' },
      { id: 'cupcake', emoji: '🧁', label: 'Berry Cupcake' },
      { id: 'sandwich', emoji: '🥪', label: 'Fresh Sandwich' },
      { id: 'soup', emoji: '🍲', label: 'Hot Soup' },
      { id: 'smoothie', emoji: '🥤', label: 'Fruit Smoothie' },
      { id: 'lemonade', emoji: '🍋', label: 'Sour Lemonade' },
      { id: 'salad', emoji: '🥗', label: 'Green Salad' },
      { id: 'cookie', emoji: '🍪', label: 'Choco Cookie' }
    ],
    tasks: [
      {
        mode: 'multi',
        prompt: 'Customer Order: "I would like TWO sweet pancakes and ONE fruit smoothie, please!"',
        hint: 'Drag 2 Sweet Pancakes and 1 Fruit Smoothie onto the Serving Tray, then tap Check Order!',
        targetZone: 'serving_tray',
        requiredItems: ['pancake', 'pancake', 'smoothie'],
        unlockWord: 'w8'
      },
      {
        mode: 'single',
        prompt: 'Chef Leo worked hard all morning. Give him a warm croissant to taste!',
        hint: 'Drag the croissant to Chef Leo on the right.',
        targetItem: 'croissant',
        targetZone: 'chef_taste',
        unlockWord: 'w10'
      },
      {
        mode: 'multi',
        prompt: 'Lunch Order: "Can I have ONE hot soup, ONE fresh sandwich, and ONE sour lemonade?"',
        hint: 'Put Soup, Sandwich, and Lemonade on the Serving Tray.',
        targetZone: 'serving_tray',
        requiredItems: ['soup', 'sandwich', 'lemonade'],
        unlockWord: 'w14'
      },
      {
        mode: 'multi',
        prompt: 'Dessert Order: "We want THREE choco cookies and ONE berry cupcake!"',
        hint: 'Drag 3 Cookies and 1 Cupcake onto the Serving Tray.',
        targetZone: 'serving_tray',
        requiredItems: ['cookie', 'cookie', 'cookie', 'cupcake'],
        unlockWord: 'w11'
      },
      {
        mode: 'single',
        prompt: 'A customer asks for something healthy and green. Put a fresh green salad on the tray!',
        hint: 'Drag the Green Salad onto the Serving Tray.',
        targetItem: 'salad',
        targetZone: 'serving_tray',
        unlockWord: 'w12'
      },
      {
        mode: 'multi',
        prompt: 'Morning Rush: "Give me TWO warm croissants and TWO glasses of sour lemonade!"',
        hint: 'Add 2 Croissants and 2 Lemonades to the Serving Tray.',
        targetZone: 'serving_tray',
        requiredItems: ['croissant', 'croissant', 'lemonade', 'lemonade'],
        unlockWord: 'w13'
      },
      {
        mode: 'multi',
        prompt: 'Special Combo: "One sweet pancake, one green salad, and two fruit smoothies!"',
        hint: 'Place 1 Pancake, 1 Salad, and 2 Smoothies on the tray.',
        targetZone: 'serving_tray',
        requiredItems: ['pancake', 'salad', 'smoothie', 'smoothie'],
        unlockWord: 'w9'
      }
    ]
  },
  {
    id: 3,
    title: 'City Supermarket',
    shortName: 'Supermarket',
    icon: '🛒',
    topicLabel: 'Shopping Lists & Numbers',
    friendCharId: 'char4',
    bgStyle: 'linear-gradient(180deg, #caf0f8 0%, #e0fbfc 66%, #adb5bd 66%, #6c757d 100%)',
    zones: [
      { id: 'shopping_cart', label: '🛒 Shopping Cart', x: 34, y: 36, w: 36, h: 35 }
    ],
    items: [
      { id: 'green_apple', emoji: '🍏', label: 'Green Apple' },
      { id: 'strawberry', emoji: '🍓', label: 'Strawberry' },
      { id: 'milk_carton', emoji: '🥛', label: 'Carton of Milk' },
      { id: 'bread_loaf', emoji: '🍞', label: 'Loaf of Bread' },
      { id: 'cheese', emoji: '🧀', label: 'Yellow Cheese' },
      { id: 'broccoli', emoji: '🥦', label: 'Fresh Broccoli' },
      { id: 'cereal', emoji: '🥣', label: 'Box of Cereal' },
      { id: 'honey', emoji: '🍯', label: 'Jar of Honey' },
      { id: 'banana', emoji: '🍌', label: 'Ripe Banana' }
    ],
    tasks: [
      {
        mode: 'multi',
        prompt: 'Breakfast List: Put TWO cartons of milk and ONE box of cereal into the cart.',
        hint: 'Drag 2 Cartons of Milk and 1 Box of Cereal into the Shopping Cart.',
        targetZone: 'shopping_cart',
        requiredItems: ['milk_carton', 'milk_carton', 'cereal'],
        unlockWord: 'w15'
      },
      {
        mode: 'multi',
        prompt: 'Fruit Basket: Collect THREE green apples and TWO ripe bananas.',
        hint: 'Count carefully: 3 Green Apples + 2 Ripe Bananas in the cart!',
        targetZone: 'shopping_cart',
        requiredItems: ['green_apple', 'green_apple', 'green_apple', 'banana', 'banana'],
        unlockWord: 'w19'
      },
      {
        mode: 'multi',
        prompt: 'Sandwich Supplies: We need ONE loaf of bread, TWO pieces of yellow cheese, and ONE jar of honey.',
        hint: 'Add 1 Bread, 2 Cheese, and 1 Honey to the Shopping Cart.',
        targetZone: 'shopping_cart',
        requiredItems: ['bread_loaf', 'cheese', 'cheese', 'honey'],
        unlockWord: 'w16'
      },
      {
        mode: 'multi',
        prompt: 'Healthy Veggies & Fruit: Put TWO heads of fresh broccoli and THREE sweet strawberries in the cart.',
        hint: 'Drag 2 Broccoli and 3 Strawberries into the cart.',
        targetZone: 'shopping_cart',
        requiredItems: ['broccoli', 'broccoli', 'strawberry', 'strawberry', 'strawberry'],
        unlockWord: 'w18'
      },
      {
        mode: 'multi',
        prompt: 'Dairy & Bakery: Grab ONE loaf of bread, ONE carton of milk, and ONE piece of yellow cheese.',
        hint: 'Put 1 Bread, 1 Milk, and 1 Cheese into the cart.',
        targetZone: 'shopping_cart',
        requiredItems: ['bread_loaf', 'milk_carton', 'cheese'],
        unlockWord: 'w20'
      },
      {
        mode: 'multi',
        prompt: 'Sweet Tea Time: Put TWO jars of honey and TWO boxes of cereal in the cart.',
        hint: 'Drag 2 Jars of Honey and 2 Boxes of Cereal into the Shopping Cart.',
        targetZone: 'shopping_cart',
        requiredItems: ['honey', 'honey', 'cereal', 'cereal'],
        unlockWord: 'w21'
      },
      {
        mode: 'multi',
        prompt: 'Big Family Order: FOUR green apples, ONE loaf of bread, and ONE carton of milk!',
        hint: 'Count 4 Green Apples, 1 Loaf of Bread, and 1 Carton of Milk.',
        targetZone: 'shopping_cart',
        requiredItems: ['green_apple', 'green_apple', 'green_apple', 'green_apple', 'bread_loaf', 'milk_carton'],
        unlockWord: 'w17'
      }
    ]
  },
  {
    id: 4,
    title: 'Happy Paws Vet Clinic',
    shortName: 'Vet Clinic',
    icon: '🐾',
    topicLabel: 'Feelings & Action Verbs',
    friendCharId: 'char3',
    bgStyle: 'linear-gradient(180deg, #d8f3dc 0%, #f1faee 66%, #95d5b2 66%, #52b788 100%)',
    zones: [
      { id: 'pet_station', label: '🐶 Examination Table', x: 34, y: 34, w: 34, h: 36 }
    ],
    items: [
      { id: 'dog_bone', emoji: '🦴', label: 'Crunchy Bone' },
      { id: 'water_bowl', emoji: '💧', label: 'Fresh Water' },
      { id: 'bandage', emoji: '🩹', label: 'Soft Bandage' },
      { id: 'cozy_bed', emoji: '🛌', label: 'Warm Blanket' },
      { id: 'soap_bath', emoji: '🧼', label: 'Bubble Soap' },
      { id: 'plush_toy', emoji: '🧸', label: 'Comfort Toy' },
      { id: 'pet_drops', emoji: '💊', label: 'Healthy Drops' },
      { id: 'pet_brush', emoji: '🪮', label: 'Gentle Brush' }
    ],
    tasks: [
      {
        mode: 'single',
        prompt: 'Patient 1 (🐶): "Woof! My stomach is rumbling. I am very HUNGRY!" Feed the puppy.',
        hint: 'What does a hungry puppy love to eat? Drag the Crunchy Bone to the table!',
        targetItem: 'dog_bone',
        targetZone: 'pet_station',
        unlockWord: 'w22'
      },
      {
        mode: 'single',
        prompt: 'Patient 2 (🐱): "Meow... I ran in the park and now I am THIRSTY!" Give the kitten a drink.',
        hint: 'Drag the Fresh Water bowl to the Examination Table.',
        targetItem: 'water_bowl',
        targetZone: 'pet_station',
        unlockWord: 'w23'
      },
      {
        mode: 'single',
        prompt: 'Patient 3 (🐰): "Ouch! I hopped too fast and hurt my paw." Bandage the bunny gently.',
        hint: 'Drag the Soft Bandage onto the Examination Table.',
        targetItem: 'bandage',
        targetZone: 'pet_station',
        unlockWord: 'w24'
      },
      {
        mode: 'single',
        prompt: 'Patient 4 (🐹): "Yawn... It is late and I am cold and SLEEPY." Warm up the little hamster.',
        hint: 'Give the sleepy hamster the Warm Blanket!',
        targetItem: 'cozy_bed',
        targetZone: 'pet_station',
        unlockWord: 'w25'
      },
      {
        mode: 'single',
        prompt: 'Patient 5 (🐕): "I jumped into a mud puddle! Now I am DIRTY." Wash the muddy dog.',
        hint: 'Drag the Bubble Soap to wash the dirty dog.',
        targetItem: 'soap_bath',
        targetZone: 'pet_station',
        unlockWord: 'w26'
      },
      {
        mode: 'single',
        prompt: 'Patient 6 (🐈): "Thunder outside made me SCARED!" Calm down the kitten with something soft.',
        hint: 'Drag the Comfort Toy to help the scared kitten feel safe.',
        targetItem: 'plush_toy',
        targetZone: 'pet_station',
        unlockWord: 'w27'
      },
      {
        mode: 'single',
        prompt: 'Patient 7 (🦜): "Chirp! I have a tiny tummy ache." Give the parrot healthy medicine drops.',
        hint: 'Drag the Healthy Drops to the Examination Table.',
        targetItem: 'pet_drops',
        targetZone: 'pet_station',
        unlockWord: 'w28'
      }
    ]
  },
  {
    id: 5,
    title: 'Rooftop Party Quest',
    shortName: 'Rooftop Party',
    icon: '🎉',
    topicLabel: 'WH-Questions & Time',
    friendCharId: 'char5',
    bgStyle: 'linear-gradient(180deg, #3c096c 0%, #7b2cbf 48%, #ff9e00 66%, #ff6d00 100%)',
    zones: [
      { id: 'party_table', label: '🎂 Party Table', x: 16, y: 40, w: 30, h: 30 },
      { id: 'music_stage', label: '🎶 Music & Photo Stage', x: 54, y: 34, w: 30, h: 34 }
    ],
    items: [
      { id: 'balloons', emoji: '🎈', label: 'Party Balloons' },
      { id: 'microphone', emoji: '🎤', label: 'Sing Microphone' },
      { id: 'gift_box', emoji: '🎁', label: 'Surprise Gift' },
      { id: 'camera', emoji: '📸', label: 'Instant Camera' },
      { id: 'fireworks', emoji: '🎆', label: 'Evening Fireworks' },
      { id: 'birthday_cake', emoji: '🎂', label: 'Star Cake' },
      { id: 'evening_clock', emoji: '🕖', label: '7:00 PM Clock' },
      { id: 'party_pizza', emoji: '🍕', label: 'Hot Pizza' }
    ],
    tasks: [
      {
        mode: 'single',
        prompt: 'WHEN does the rooftop party start? At 7:00 in the EVENING! Put the 7:00 PM clock on the Party Table.',
        hint: 'Find the 7:00 PM Clock and drag it onto the Party Table.',
        targetItem: 'evening_clock',
        targetZone: 'party_table',
        unlockWord: 'w29'
      },
      {
        mode: 'single',
        prompt: 'WHAT do we use to sing our favorite English songs? Put the microphone on the Music Stage!',
        hint: 'Drag the Sing Microphone onto the Music & Photo Stage.',
        targetItem: 'microphone',
        targetZone: 'music_stage',
        unlockWord: 'w31'
      },
      {
        mode: 'single',
        prompt: 'WHERE should we tie the colorful balloons to welcome our friends? Put them on the Party Table!',
        hint: 'Drag the Party Balloons to the Party Table.',
        targetItem: 'balloons',
        targetZone: 'party_table',
        unlockWord: 'w30'
      },
      {
        mode: 'single',
        prompt: 'WHO wants to take a group picture? Put the instant camera on the Music Stage!',
        hint: 'Drag the Instant Camera onto the Music & Photo Stage.',
        targetItem: 'camera',
        targetZone: 'music_stage',
        unlockWord: 'w33'
      },
      {
        mode: 'single',
        prompt: 'WHY is everyone smiling? Because there is a surprise gift! Put the gift box on the Party Table.',
        hint: 'Drag the Surprise Gift onto the Party Table.',
        targetItem: 'gift_box',
        targetZone: 'party_table',
        unlockWord: 'w32'
      },
      {
        mode: 'multi',
        prompt: 'HOW MANY treats do we need for dinner? Put ONE hot pizza and ONE star cake on the Party Table!',
        hint: 'Drag both the Hot Pizza and the Star Cake onto the Party Table, then tap Check Order!',
        targetZone: 'party_table',
        requiredItems: ['party_pizza', 'birthday_cake'],
        unlockWord: 'w35'
      },
      {
        mode: 'single',
        prompt: 'GRAND FINALE: Light up the night sky! Put the evening fireworks on the Music Stage!',
        hint: 'Drag the Evening Fireworks onto the Music & Photo Stage to finish the quest!',
        targetItem: 'fireworks',
        targetZone: 'music_stage',
        unlockWord: 'w34'
      }
    ]
  }
];