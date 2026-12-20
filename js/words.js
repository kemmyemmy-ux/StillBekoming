/*
  World Words: everyday words in several languages, each with a
  "say it like" respelling for English readers.
  - `voice` is the speech language code. If the device has a voice for it,
    the app uses it. If not (common for Yoruba, Igbo and Hausa), the app reads
    the respelling with an English voice, which gets close but isn't perfect.
    Tones in Yoruba, Igbo, Hausa and Mandarin are best learned from a real
    speaker, so treat the respellings as a starting point.
  - Add languages or words by following the same pattern.
*/
window.SB_WORDS = {
  concepts: [
    { id: "hello", en: "hello", icon: "👋" },
    { id: "morning", en: "good morning", icon: "☀️" },
    { id: "thanks", en: "thank you", icon: "🙏" },
    { id: "bye", en: "goodbye", icon: "🚗" },
    { id: "yes", en: "yes", icon: "👍" },
    { id: "no", en: "no", icon: "✋" },
    { id: "mom", en: "mom", icon: "👩🏾" },
    { id: "water", en: "water", icon: "💧" },
    { id: "one", en: "one", icon: "1️⃣" },
    { id: "two", en: "two", icon: "2️⃣" },
    { id: "three", en: "three", icon: "3️⃣" },
    { id: "love", en: "I love you", icon: "❤️" }
  ],
  languages: [
    { id: "yo", name: "Yoruba", native: "Èdè Yorùbá", color: "#2E8B57", voice: "yo", realVoiceOnly: true, words: {
      hello: ["Báwo ni", "BAH-woh nee"], morning: ["Ẹ káàárọ̀", "eh kah-AH-raw"], thanks: ["Ẹ ṣé", "eh SHEH"],
      bye: ["Ó dàbọ̀", "oh dah-BAW"], yes: ["Bẹ́ẹ̀ni", "BEH-eh-nee"], no: ["Rárá", "rah-RAH"], mom: ["Màmá", "mah-MAH"],
      water: ["Omi", "oh-MEE"], one: ["Ọ̀kan", "aw-KAHN"], two: ["Èjì", "eh-JEE"], three: ["Ẹ̀ta", "eh-TAH"], love: ["Mo nífẹ̀ẹ́ rẹ", "moh nee-FEH-eh reh"] } },
    { id: "ig", name: "Igbo", native: "Asụsụ Igbo", color: "#C2553D", voice: "ig", realVoiceOnly: true, words: {
      hello: ["Ndewo", "n-DEH-woh"], morning: ["Ụtụtụ ọma", "oo-too-too aw-MAH"], thanks: ["Daalụ", "DAH-ah-loo"],
      bye: ["Ka ọ dị", "kah aw DEE"], yes: ["Ee", "eh-EH"], no: ["Mba", "m-BAH"], mom: ["Nne", "n-NEH"],
      water: ["Mmiri", "m-MEE-ree"], one: ["Otu", "OH-too"], two: ["Abụọ", "ah-BWAW"], three: ["Atọ", "ah-TAW"], love: ["A hụrụ m gị n'anya", "ah HOO-roo m gee n-AHN-yah"] } },
    { id: "ha", name: "Hausa", native: "Harshen Hausa", color: "#3D7DB8", voice: "ha", realVoiceOnly: true, words: {
      hello: ["Sannu", "SAHN-noo"], morning: ["Ina kwana", "ee-nah KWAH-nah"], thanks: ["Na gode", "nah GOH-deh"],
      bye: ["Sai an jima", "sigh ahn JEE-mah"], yes: ["Ee", "EH"], no: ["A'a", "AH-ah"], mom: ["Uwa", "OO-wah"],
      water: ["Ruwa", "ROO-wah"], one: ["Ɗaya", "DAH-yah"], two: ["Biyu", "BEE-yoo"], three: ["Uku", "OO-koo"], love: ["Ina son ka", "ee-nah SOHN kah"] } },
    { id: "es", name: "Spanish", native: "Español", color: "#E8913A", voice: "es", words: {
      hello: ["Hola", "OH-lah"], morning: ["Buenos días", "BWEH-nohs DEE-ahs"], thanks: ["Gracias", "GRAH-see-ahs"],
      bye: ["Adiós", "ah-DYOHS"], yes: ["Sí", "SEE"], no: ["No", "NOH"], mom: ["Mamá", "mah-MAH"],
      water: ["Agua", "AH-gwah"], one: ["Uno", "OO-noh"], two: ["Dos", "DOHS"], three: ["Tres", "TREHS"], love: ["Te quiero", "teh KYEH-roh"] } },
    { id: "fr", name: "French", native: "Français", color: "#6C63FF", voice: "fr", words: {
      hello: ["Bonjour", "bohn-ZHOOR"], morning: ["Bonjour", "bohn-ZHOOR"], thanks: ["Merci", "mehr-SEE"],
      bye: ["Au revoir", "oh ruh-VWAHR"], yes: ["Oui", "WEE"], no: ["Non", "NOHN"], mom: ["Maman", "mah-MAHN"],
      water: ["Eau", "OH"], one: ["Un", "UHN"], two: ["Deux", "DUH"], three: ["Trois", "TWAH"], love: ["Je t'aime", "zhuh TEM"] } },
    { id: "sw", name: "Swahili", native: "Kiswahili", color: "#2A9D8F", voice: "sw", words: {
      hello: ["Habari", "hah-BAH-ree"], morning: ["Habari za asubuhi", "hah-BAH-ree zah ah-soo-BOO-hee"], thanks: ["Asante", "ah-SAHN-teh"],
      bye: ["Kwaheri", "kwah-HEH-ree"], yes: ["Ndiyo", "n-DEE-yoh"], no: ["Hapana", "hah-PAH-nah"], mom: ["Mama", "MAH-mah"],
      water: ["Maji", "MAH-jee"], one: ["Moja", "MOH-jah"], two: ["Mbili", "m-BEE-lee"], three: ["Tatu", "TAH-too"], love: ["Nakupenda", "nah-koo-PEN-dah"] } },
    { id: "ko", name: "Korean", native: "한국어", color: "#4C6EF5", voice: "ko-KR", words: {
      hello: ["안녕하세요 (annyeonghaseyo)", "ahn-nyung-hah-seh-yo"], morning: ["좋은 아침 (joeun achim)", "joh-eun ah-chim"], thanks: ["감사합니다 (gamsahamnida)", "gahm-sah-hahm-nee-dah"],
      bye: ["안녕히 계세요 (annyeonghi gyeseyo)", "ahn-nyung-hee gyeh-seh-yo"], yes: ["네 (ne)", "neh"], no: ["아니요 (aniyo)", "ah-nee-yo"], mom: ["엄마 (eomma)", "uhm-mah"],
      water: ["물 (mul)", "mool"], one: ["하나 (hana)", "hah-nah"], two: ["둘 (dul)", "dool"], three: ["셋 (set)", "set"], love: ["사랑해 (saranghae)", "sah-rahng-heh"] } },
    { id: "zh", name: "Mandarin", native: "中文", color: "#D64545", voice: "zh-CN", words: {
      hello: ["你好 (nǐ hǎo)", "nee HOW"], morning: ["早上好 (zǎoshang hǎo)", "dzow-shahng HOW"], thanks: ["谢谢 (xièxie)", "shyeh-shyeh"],
      bye: ["再见 (zàijiàn)", "dzai-JYEN"], yes: ["是 (shì)", "SHIR"], no: ["不 (bù)", "BOO"], mom: ["妈妈 (māma)", "MAH-mah"],
      water: ["水 (shuǐ)", "SHWAY"], one: ["一 (yī)", "EE"], two: ["二 (èr)", "AR"], three: ["三 (sān)", "SAHN"], love: ["我爱你 (wǒ ài nǐ)", "woh eye NEE"] } }
  ]
};
