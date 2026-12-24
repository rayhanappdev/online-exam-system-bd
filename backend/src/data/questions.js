'use strict';
// Compact seed format: [text, options, correctIndex, explanation, difficulty, topic]
const RAW = {
  'General Knowledge': [
    ['What is the capital of Bangladesh?', ['Chattogram', 'Dhaka', 'Khulna', 'Rajshahi'], 1, 'Dhaka is the capital and largest city of Bangladesh.', 'easy', 'Bangladesh'],
    ['On which date is Independence Day of Bangladesh observed?', ['21 February', '16 December', '26 March', '14 April'], 2, 'Independence was declared on 26 March 1971.', 'easy', 'Liberation War'],
    ['Victory Day of Bangladesh is observed on:', ['16 December', '26 March', '21 February', '7 March'], 0, 'Bangladesh achieved victory on 16 December 1971.', 'easy', 'Liberation War'],
    ['Who wrote the national anthem "Amar Sonar Bangla"?', ['Kazi Nazrul Islam', 'Rabindranath Tagore', 'Jasimuddin', 'Sukanta Bhattacharya'], 1, 'Rabindranath Tagore wrote Amar Sonar Bangla.', 'easy', 'National symbols'],
    ['What is the currency of Bangladesh?', ['Rupee', 'Taka', 'Dinar', 'Ringgit'], 1, 'The Bangladeshi taka (BDT) is the national currency.', 'easy', 'Bangladesh'],
    ['Which is the largest district of Bangladesh by area?', ['Dhaka', 'Bandarban', 'Rangamati', 'Sylhet'], 2, 'Rangamati is the largest district by area.', 'medium', 'Geography'],
    ['Who was the first Prime Minister of Bangladesh?', ['Sheikh Mujibur Rahman', 'Tajuddin Ahmad', 'Syed Nazrul Islam', 'Mansur Ali'], 1, 'Tajuddin Ahmad was the first Prime Minister (1971-72).', 'medium', 'History'],
    ['The Language Movement martyrs are remembered on:', ['21 February', '26 March', '16 December', '14 December'], 0, 'Language martyrs fell on 21 February 1952.', 'easy', 'Language Movement'],
    ['Cox\'s Bazar is famous for:', ['Tea gardens', 'The longest natural sea beach', 'Mangrove forest', 'Hill tracts'], 1, 'Cox\'s Bazar has one of the longest natural sea beaches in the world.', 'easy', 'Geography'],
    ['The Sundarbans is the world\'s largest:', ['Tea garden', 'Coral reef', 'Mangrove forest', 'Delta island'], 2, 'The Sundarbans is the largest mangrove forest in the world.', 'medium', 'Environment'],
    ['What is the national flower of Bangladesh?', ['Rose', 'Shapla (water lily)', 'Marigold', 'Lotus'], 1, 'The white water lily (shapla) is the national flower.', 'easy', 'National symbols'],
    ['How many seats are there in the Jatiya Sangsad in total?', ['300', '330', '350', '400'], 2, '350 seats: 300 elected plus 50 reserved for women.', 'medium', 'Constitution'],
  ],
  Bangla: [
    ['"বিদ্যালয়" শব্দের সন্ধি বিচ্ছেদ কোনটি?', ['বিদ্যা + আলয়', 'বিদ্যা + লয়', 'বিদ্য + আলয়', 'বিদ্যা + অলয়'], 0, 'বিদ্যালয় = বিদ্যা + আলয় (স্বরসন্ধি)।', 'medium', 'সন্ধি'],
    ['"অগ্নিবীণা" কাব্যগ্রন্থের রচয়িতা কে?', ['রবীন্দ্রনাথ ঠাকুর', 'কাজী নজরুল ইসলাম', 'জসীমউদ্দীন', 'সুকান্ত ভট্টাচার্য'], 1, 'অগ্নিবীণা (১৯২২) কাজী নজরুল ইসলামের প্রথম কাব্যগ্রন্থ।', 'easy', 'সাহিত্য'],
    ['বাংলা বর্ণমালায় মোট বর্ণ কয়টি?', ['৪৯টি', '৫০টি', '৫১টি', '৩৯টি'], 1, '১১টি স্বরবর্ণ ও ৩৯টি ব্যঞ্জনবর্ণ মিলে মোট ৫০টি বর্ণ।', 'easy', 'বর্ণমালা'],
    ['"সিংহাসন" কোন সমাসের উদাহরণ?', ['দ্বন্দ্ব', 'মধ্যপদলোপী কর্মধারয়', 'তৎপুরুষ', 'বহুব্রীহি'], 1, 'সিংহ চিহ্নিত আসন — মধ্যপদলোপী কর্মধারয় সমাস।', 'hard', 'সমাস'],
    ['"আমার সোনার বাংলা" গানটির রচয়িতা কে?', ['কাজী নজরুল ইসলাম', 'দ্বিজেন্দ্রলাল রায়', 'রবীন্দ্রনাথ ঠাকুর', 'অতুলপ্রসাদ সেন'], 2, 'জাতীয় সংগীতের রচয়িতা রবীন্দ্রনাথ ঠাকুর।', 'easy', 'সাহিত্য'],
    ['"ছেলেটি বল খেলে" — এখানে "বল" কোন কারক?', ['কর্তৃকারক', 'কর্মকারক', 'করণকারক', 'অপাদান কারক'], 1, '"কী খেলে?" প্রশ্নের উত্তরে বল — কর্মকারক।', 'medium', 'কারক'],
    ['"আলো" শব্দের বিপরীত শব্দ কোনটি?', ['উজ্জ্বল', 'অন্ধকার', 'দিন', 'রশ্মি'], 1, 'আলো-র বিপরীত শব্দ অন্ধকার।', 'easy', 'বিপরীত শব্দ'],
    ['"পথের পাঁচালী" উপন্যাসের লেখক কে?', ['মানিক বন্দ্যোপাধ্যায়', 'বিভূতিভূষণ বন্দ্যোপাধ্যায়', 'তারাশঙ্কর বন্দ্যোপাধ্যায়', 'শরৎচন্দ্র চট্টোপাধ্যায়'], 1, 'পথের পাঁচালী বিভূতিভূষণ বন্দ্যোপাধ্যায়ের বিখ্যাত উপন্যাস।', 'medium', 'সাহিত্য'],
    ['সাধু ভাষায় "তারা" সর্বনামের রূপ কোনটি?', ['তাহারা', 'তারা', 'ওরা', 'তাঁরা'], 0, 'সাধু ভাষায় তারা-র রূপ তাহারা।', 'medium', 'সাধু ও চলিত'],
    ['"ক" বর্ণটি কোন ধরনের ধ্বনি?', ['কণ্ঠ্য', 'তালব্য', 'মূর্ধন্য', 'দন্ত্য'], 0, 'ক, খ, গ, ঘ, ঙ — কণ্ঠ্য ধ্বনি।', 'medium', 'ধ্বনিতত্ত্ব'],
    ['"প্র" কোন ধরনের উপসর্গ?', ['বাংলা উপসর্গ', 'তৎসম উপসর্গ', 'বিদেশি উপসর্গ', 'কোনোটিই নয়'], 1, 'প্র একটি তৎসম (সংস্কৃত) উপসর্গ।', 'hard', 'উপসর্গ'],
    ['"যার মা নেই" — এক কথায় কী হবে?', ['মাতৃহীন', 'অনাথ', 'মাতৃহারা', 'সবগুলোই প্রযোজ্য'], 3, 'মাতৃহীন, অনাথ ও মাতৃহারা — তিনটিই ব্যবহার হয়।', 'medium', 'এক কথায় প্রকাশ'],
  ],
  English: [
    ['Choose the synonym of "rapid".', ['Slow', 'Fast', 'Weak', 'Calm'], 1, 'Rapid means fast or quick.', 'easy', 'Synonym'],
    ['Choose the antonym of "ancient".', ['Old', 'Modern', 'Antique', 'Early'], 1, 'Ancient is the opposite of modern.', 'easy', 'Antonym'],
    ['She ___ to school every day.', ['go', 'goes', 'going', 'gone'], 1, 'Third person singular takes "goes".', 'easy', 'Grammar'],
    ['He is good ___ mathematics.', ['in', 'at', 'on', 'for'], 1, 'The correct preposition is "good at".', 'easy', 'Preposition'],
    ['What is the plural of "child"?', ['Childs', 'Children', 'Childes', 'Childrens'], 1, 'The irregular plural is children.', 'easy', 'Grammar'],
    ['What is the superlative form of "good"?', ['Gooder', 'Best', 'Better', 'Most good'], 1, 'Good - better - best.', 'easy', 'Degree'],
    ['He is ___ honest man.', ['a', 'an', 'the', 'no article'], 1, '"Honest" starts with a vowel sound, so "an".', 'medium', 'Article'],
    ['What is the past tense of "teach"?', ['Teached', 'Taught', 'Teaching', 'Teaches'], 1, 'Teach - taught - taught.', 'easy', 'Verb'],
    ['Choose the synonym of "brave".', ['Cowardly', 'Courageous', 'Weak', 'Shy'], 1, 'Brave means courageous.', 'easy', 'Synonym'],
    ['He is ___ university student.', ['an', 'a', 'the', 'no article'], 1, '"University" starts with a consonant sound (yu), so "a".', 'medium', 'Article'],
    ['Choose the correct spelling.', ['Necesary', 'Necessary', 'Neccessary', 'Necessery'], 1, 'The correct spelling is necessary.', 'medium', 'Spelling'],
    ['The passive form of "She writes a letter" is:', ['A letter is written by her', 'A letter was written by her', 'A letter writes by her', 'A letter is being written by her'], 0, 'Present simple passive: is + past participle.', 'medium', 'Voice'],
  ],
  Math: [
    ['What is 15% of 200?', ['20', '25', '30', '35'], 2, '15% of 200 = 0.15 x 200 = 30.', 'easy', 'Percentage'],
    ['What is the square root of 144?', ['11', '12', '14', '16'], 1, '12 x 12 = 144.', 'easy', 'Arithmetic'],
    ['If x + 5 = 12, then x = ?', ['5', '6', '7', '17'], 2, 'x = 12 - 5 = 7.', 'easy', 'Algebra'],
    ['The sum of the angles of a triangle is:', ['90 degrees', '180 degrees', '270 degrees', '360 degrees'], 1, 'Interior angles of a triangle sum to 180 degrees.', 'easy', 'Geometry'],
    ['What is 2 to the power 5?', ['10', '16', '32', '64'], 2, '2^5 = 32.', 'easy', 'Arithmetic'],
    ['What is the average of 10, 20 and 30?', ['15', '20', '25', '30'], 1, '(10+20+30)/3 = 20.', 'easy', 'Average'],
    ['Which of the following is a prime number?', ['15', '17', '21', '27'], 1, '17 has only two divisors: 1 and 17.', 'easy', 'Number theory'],
    ['What is the LCM of 4 and 6?', ['8', '12', '18', '24'], 1, 'The least common multiple of 4 and 6 is 12.', 'medium', 'LCM & HCF'],
    ['The area of a square with side 5 cm is:', ['20 sq cm', '25 sq cm', '10 sq cm', '30 sq cm'], 1, 'Area = 5 x 5 = 25 sq cm.', 'easy', 'Geometry'],
    ['What is 3/4 of 80?', ['40', '50', '60', '70'], 2, '80 x 3/4 = 60.', 'easy', 'Fraction'],
    ['Next number in the sequence 2, 6, 12, 20, ... is:', ['28', '30', '32', '36'], 1, 'Differences increase by 2: +4, +6, +8, +10, so 30.', 'medium', 'Sequence'],
    ['Simple interest on 1000 taka at 10% per year for 2 years is:', ['100 taka', '150 taka', '200 taka', '210 taka'], 2, 'SI = 1000 x 10 x 2 / 100 = 200 taka.', 'medium', 'Interest'],
  ],
  ICT: [
    ['CPU stands for:', ['Central Processing Unit', 'Computer Personal Unit', 'Central Program Unit', 'Control Processing Unit'], 0, 'CPU = Central Processing Unit.', 'easy', 'Hardware'],
    ['The binary number 1010 equals which decimal number?', ['8', '9', '10', '12'], 2, '1010 binary = 8 + 2 = 10.', 'medium', 'Number system'],
    ['How many bits are there in 1 byte?', ['4', '8', '16', '32'], 1, '1 byte = 8 bits.', 'easy', 'Basics'],
    ['HTML is used to:', ['Create web pages', 'Edit photos', 'Play games', 'Send email'], 0, 'HTML structures web page content.', 'easy', 'Web'],
    ['Which memory is volatile?', ['ROM', 'Hard disk', 'RAM', 'SSD'], 2, 'RAM loses data when power is off.', 'easy', 'Hardware'],
    ['Who is known as the inventor of the World Wide Web?', ['Bill Gates', 'Tim Berners-Lee', 'Steve Jobs', 'Mark Zuckerberg'], 1, 'Tim Berners-Lee invented the WWW in 1989.', 'medium', 'Internet'],
    ['Which of the following is an input device?', ['Monitor', 'Printer', 'Keyboard', 'Speaker'], 2, 'A keyboard sends input to the computer.', 'easy', 'Hardware'],
    ['Which software is used for spreadsheets?', ['MS Word', 'MS Excel', 'MS Paint', 'VLC'], 1, 'MS Excel is spreadsheet software.', 'easy', 'Software'],
    ['In most applications, Ctrl + C is used to:', ['Cut', 'Copy', 'Paste', 'Undo'], 1, 'Ctrl + C copies the selection.', 'easy', 'Shortcuts'],
    ['SQL is mainly used for:', ['Designing graphics', 'Managing databases', 'Editing video', 'Browsing the web'], 1, 'SQL queries and manages relational databases.', 'medium', 'Database'],
    ['LAN stands for:', ['Local Area Network', 'Large Area Network', 'Local Access Node', 'Linked Area Network'], 0, 'LAN = Local Area Network.', 'easy', 'Networking'],
    ['An IP address is used to:', ['Identify a device on a network', 'Store files', 'Print documents', 'Charge a battery'], 0, 'IP addresses identify devices on a network.', 'medium', 'Networking'],
  ],
  Science: [
    ['What is the chemical formula of water?', ['CO2', 'H2O', 'O2', 'NaCl'], 1, 'Water is H2O: two hydrogen, one oxygen.', 'easy', 'Chemistry'],
    ['Photosynthesis in plants mainly takes place in the:', ['Root', 'Stem', 'Leaf', 'Flower'], 2, 'Leaves contain chlorophyll where photosynthesis occurs.', 'easy', 'Biology'],
    ['The SI unit of force is:', ['Joule', 'Newton', 'Watt', 'Pascal'], 1, 'Force is measured in newtons.', 'easy', 'Physics'],
    ['Which is the natural satellite of Earth?', ['Mars', 'The Moon', 'Titan', 'Europa'], 1, 'The Moon is Earth\'s natural satellite.', 'easy', 'Astronomy'],
    ['At sea level, pure water boils at:', ['90°C', '100°C', '110°C', '120°C'], 1, 'Water boils at 100°C at standard pressure.', 'easy', 'Physics'],
    ['Deficiency of vitamin C causes:', ['Night blindness', 'Scurvy', 'Rickets', 'Beriberi'], 1, 'Vitamin C deficiency causes scurvy.', 'medium', 'Biology'],
    ['A neutral solution has a pH of:', ['0', '7', '14', '1'], 1, 'pH 7 is neutral.', 'medium', 'Chemistry'],
    ['Which organelle is responsible for photosynthesis?', ['Mitochondria', 'Nucleus', 'Chloroplast', 'Ribosome'], 2, 'Chloroplasts carry out photosynthesis.', 'medium', 'Biology'],
    ['The speed of light in vacuum is approximately:', ['3 x 10^8 m/s', '3 x 10^6 m/s', '1500 m/s', '340 m/s'], 0, 'Light travels at about 3 x 10^8 metres per second.', 'medium', 'Physics'],
    ['Which is the largest planet in our solar system?', ['Saturn', 'Jupiter', 'Neptune', 'Earth'], 1, 'Jupiter is the largest planet.', 'easy', 'Astronomy'],
    ['DNA carries:', ['Electric charge', 'Genetic information', 'Oxygen', 'Heat'], 1, 'DNA stores genetic instructions.', 'easy', 'Biology'],
    ['Which gas do plants absorb from the air for photosynthesis?', ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Hydrogen'], 2, 'Plants absorb carbon dioxide for photosynthesis.', 'easy', 'Biology'],
  ],
};

function buildQuestions() {
  const questions = [];
  let n = 0;
  for (const [subject, list] of Object.entries(RAW)) {
    for (const [text, options, correctIndex, explanation, difficulty, topic] of list) {
      n += 1;
      questions.push({
        id: `q${n}`, text, options, correctIndex, explanation, difficulty, topic,
        subject, examIds: [], createdBy: 'u_teacher', createdAt: '2026-12-01T09:00:00.000Z',
      });
    }
  }
  return questions;
}
module.exports = { buildQuestions, RAW };
