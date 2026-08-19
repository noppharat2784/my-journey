/*
 * GUIDED DISCOVERY QUESTION BANK v2.1
 * The approved E/I, S/N, T/F, and J/P items below are frozen v2.1 prototype content for engine testing.
 * All items and development thresholds require human, source, and pilot review.
 * Nothing in this file is a validated psychometric assessment item bank.
 */
const QUESTION_BANK_VERSION = "typing-question-bank-v2.1";

const typingQuestions = Object.freeze([
  Object.freeze({
    id: "EI-O1", dimension: "EI", channel: "orientation", stage: "initial", context: "orientation",
    prompt: Object.freeze({ th: "คุณเจอเรื่องใหม่ที่น่าสนใจ แต่ยังไม่แน่ใจว่าตัวเองคิดอย่างไรกับมัน โดยธรรมชาติคุณมักเริ่มแบบไหนก่อน?", en: "You come across something new that interests you, but you are not yet sure what you think about it. What do you naturally tend to do first?" }),
    optionA: Object.freeze({ th: "เข้าไปสำรวจเรื่องนั้นต่อก่อน เช่น ลองดู ลองทำ หรือคุยเกี่ยวกับมัน แล้วให้ความคิดของตัวเองค่อย ๆ ชัดขึ้นจากสิ่งที่ได้ลอง", en: "Explore it further—perhaps by looking into it, trying something, or talking about it—and notice where your interest and thoughts begin to lead." }),
    optionB: Object.freeze({ th: "ใช้เวลาคิดกับเรื่องนั้นด้วยตัวเองก่อน จนเริ่มเห็นว่าตัวเองมองเรื่องนี้อย่างไร แล้วค่อยไปสำรวจต่อ", en: "Spend some time with what you have just taken in, giving yourself room to form your own thoughts about it before exploring further." }),
    preferenceA: "E", preferenceB: "I"
  }),
  Object.freeze({
    id: "SN-A1", dimension: "SN", channel: "anchor", stage: "initial", context: "anchor",
    prompt: Object.freeze({ th: "คุณกำลังฟังเรื่องที่ไม่คุ้นเคยเป็นครั้งแรก และยังจับเรื่องไม่ค่อยได้ อะไรมักช่วยให้คุณเริ่มตามทันก่อน?", en: "You are hearing about an unfamiliar topic for the first time and are not quite following it yet. What usually helps you begin making sense of it?" }),
    optionA: Object.freeze({ th: "จับก่อนว่าตอนนี้มีอะไรเกิดขึ้น มีข้อมูลอะไรอยู่ตรงหน้า หรือมีตัวอย่างไหนที่ช่วยให้เริ่มเห็นเรื่องได้", en: "Start with what is happening, what information is in front of you, or an example that gives you something clear to work from." }),
    optionB: Object.freeze({ th: "ลองดูว่าสิ่งที่ได้ยินเชื่อมโยงกันหรือเชื่อมกับสิ่งที่รู้อยู่แล้วอย่างไร และทั้งหมดกำลังพาให้เห็นอะไร", en: "Notice how what you are hearing connects with other parts of the topic or with things you already know, and what those connections are beginning to show you." }),
    preferenceA: "S", preferenceB: "N"
  }),
  Object.freeze({
    id: "TF-A1", dimension: "TF", channel: "anchor", stage: "initial", context: "anchor",
    prompt: Object.freeze({ th: "มีสองทางเลือกที่ต่างก็มีข้อดี และคุณยังไม่เอนไปทางไหน คุณมักเริ่มจากคำถามแบบไหน?", en: "Two options both have good points, and you are not leaning either way yet. What kind of question do you usually start with?" }),
    optionA: Object.freeze({ th: "ดูว่าในสถานการณ์นี้ควรใช้เกณฑ์อะไรในการตัดสิน แล้วใช้เกณฑ์นั้นเปรียบเทียบว่าแต่ละทางเลือกเหมาะแค่ไหน", en: "What criteria should guide this decision, and when you compare the options using those criteria, how does each one come out?" }),
    optionB: Object.freeze({ th: "ดูว่าในสถานการณ์นี้อะไรสำคัญต่อผู้เกี่ยวข้อง แล้วแต่ละทางเลือกจะส่งผลต่อสิ่งสำคัญเหล่านั้นอย่างไร", en: "What matters to the people and things involved here, and how does each option respond to that?" }),
    preferenceA: "T", preferenceB: "F"
  }),
  Object.freeze({
    id: "JP-C1", dimension: "JP", channel: "closure", stage: "initial", context: "closure",
    prompt: Object.freeze({ th: "คุณมีข้อมูลพอที่จะเลือกทางเดินต่อได้แล้ว แม้จะยังสามารถหาข้อมูลเพิ่มได้อีก โดยธรรมชาติคุณมักทำแบบไหน?", en: "You have enough information to choose a workable way forward, although you could still gather more if you wanted. What do you naturally tend to do?" }),
    optionA: Object.freeze({ th: "เลือกทางหนึ่งให้เป็นคำตอบสำหรับตอนนี้ แล้วใช้การเลือกนั้นเป็นฐานจัดสิ่งที่จะทำต่อ", en: "Choose one direction as the decision for now, then use that decision as the basis for organizing what comes next." }),
    optionB: Object.freeze({ th: "ใช้ทางที่ดูเหมาะที่สุดในตอนนี้ไปก่อนได้ แต่ยังเปิดไว้เผื่อข้อมูลใหม่ทำให้อีกทางน่าสนใจกว่า", en: "Go with the option that seems most suitable for now, while keeping the choice open in case new information makes another direction more appealing." }),
    preferenceA: "J", preferenceB: "P"
  }),
  Object.freeze({
    id: "EI-P1", dimension: "EI", channel: "processing", stage: "initial", context: "processing",
    prompt: Object.freeze({ th: "บางครั้งเรามีความคิดอยู่ในหัว แต่ยังเรียบเรียงไม่ออกว่าจริง ๆ แล้วคิดอะไร คุณมักทำแบบไหนแล้วความคิดชัดขึ้น?", en: "Sometimes you have an idea in your head but are not yet sure how to put it together. What usually helps your thinking become clearer?" }),
    optionA: Object.freeze({ th: "เริ่มพูด เขียน หรืออธิบายสิ่งที่คิดออกมาก่อน แล้วปล่อยให้ความคิดค่อย ๆ ชัดขึ้นระหว่างที่ถ่ายทอดมัน", en: "Start talking, writing, or explaining what is on your mind and let the idea become clearer as you express it." }),
    optionB: Object.freeze({ th: "คิดและเรียบเรียงกับตัวเองก่อน พอจับได้แล้วว่าต้องการสื่ออะไร ค่อยพูดหรือเขียนออกมา", en: "Think it through and organize it for yourself first, then speak or write once you have a clearer sense of what you want to say." }),
    preferenceA: "E", preferenceB: "I"
  }),
  Object.freeze({
    id: "SN-S1", dimension: "SN", channel: "structure", stage: "initial", context: "structure",
    prompt: Object.freeze({ th: "เวลาเรียนเรื่องใหม่ที่มีหลายส่วน อะไรมักทำให้คุณเริ่มรู้สึกว่า “อ๋อ เริ่มเข้าใจแล้ว”?", en: "When learning something new with many parts, what usually makes you start thinking, “Okay, I’m getting it now”?" }),
    optionA: Object.freeze({ th: "พอเห็นว่าส่วนต่าง ๆ เชื่อมกันอย่างไร คุณจะเริ่มจับภาพของเรื่องได้ แล้วรายละเอียดค่อยมีที่ทางของมัน", en: "Once you see how the parts connect, you begin to grasp the picture and the details start finding their place." }),
    optionB: Object.freeze({ th: "พอรู้ว่าแต่ละส่วนคืออะไรและเกิดอะไรขึ้น ภาพของเรื่องทั้งหมดจะค่อย ๆ ประกอบขึ้นจากสิ่งเหล่านั้น", en: "Once you understand what the individual parts are and what is happening, the larger picture gradually comes together." }),
    preferenceA: "N", preferenceB: "S"
  }),
  Object.freeze({
    id: "TF-C1", dimension: "TF", channel: "coherence", stage: "initial", context: "coherence",
    prompt: Object.freeze({ th: "เมื่อเริ่มเอนไปทางเลือกหนึ่งแล้ว อะไรมักทำให้คุณรู้สึกว่ายังยืนยันการเลือกนั้นได้?", en: "Once you begin leaning toward one option, what usually makes you feel you can still stand by that choice?" }),
    optionA: Object.freeze({ th: "ทางเลือกนั้นยังตรงกับสิ่งที่คุณให้ความสำคัญ และกับสิ่งที่มีความหมายต่อผู้เกี่ยวข้องในเรื่องนี้", en: "It still fits what you value and what is meaningful to the people involved in this situation." }),
    optionB: Object.freeze({ th: "เหตุผลที่ใช้เลือกทางนี้ยังรองรับการเลือกนั้นได้ และยังอธิบายได้ว่าทำไมทางนี้จึงเหมาะกว่าทางเลือกอื่น", en: "The reasons for choosing it still support the decision and still explain why this option is more suitable than the alternatives." }),
    preferenceA: "F", preferenceB: "T"
  }),
  Object.freeze({
    id: "JP-S1", dimension: "JP", channel: "structure", stage: "initial", context: "structure",
    prompt: Object.freeze({ th: "คุณกำลังเริ่มงานที่มีหลายขั้นตอน เป้าหมายค่อนข้างชัด แต่เลือกวิธีทำเองได้ แบบไหนมักรู้สึกเป็นธรรมชาติกว่าสำหรับคุณ?", en: "You are starting a task with several stages. The goal is fairly clear, but you can choose how to get there. Which approach tends to feel more natural?" }),
    optionA: Object.freeze({ th: "วางช่วงแรกให้พอเริ่มได้ ส่วนขั้นต่อ ๆ ไปยังเปิดไว้ก่อน แล้วค่อยตัดสินใจว่าจะทำอะไรต่อระหว่างที่งานดำเนินไป", en: "Set the goal and what needs to be clear for the first stage, then let the details of later stages adjust as you learn more along the way." }),
    optionB: Object.freeze({ th: "วางไว้ตั้งแต่ก่อนเริ่มว่าจะต้องทำอะไรบ้าง และอะไรควรมาก่อน–หลัง แม้รายละเอียดของแต่ละช่วงจะค่อยตัดสินใจทีหลังได้", en: "Lay out the main sequence and key points in advance, then use that structure to move forward and adjust it when something changes." }),
    preferenceA: "P", preferenceB: "J"
  }),
  Object.freeze({
    id: "EI-G1", dimension: "EI", channel: "engagement", stage: "initial", context: "engagement",
    prompt: Object.freeze({ th: "คุณอยู่ในสถานการณ์ใหม่ที่ยังจับทางไม่ถูก แต่สามารถลองได้โดยไม่ต้องรีบตัดสินใจ คุณมักเริ่มแบบไหน?", en: "You are in a new situation and cannot quite tell how it works yet, but you have room to try things without needing an immediate decision. What do you tend to do first?" }),
    optionA: Object.freeze({ th: "สังเกตและคิดกับสิ่งที่เกิดขึ้นก่อนสักพัก ให้ตัวเองพอเห็นภาพ แล้วค่อยเข้าไปมีส่วนร่วม", en: "Observe and think about what is happening for a while until you have a clearer picture, then become more involved." }),
    optionB: Object.freeze({ th: "ลองเข้าไปมีส่วนร่วมกับบางอย่างก่อน แล้วใช้สิ่งที่เกิดขึ้นจากการลองนั้นช่วยให้ค่อย ๆ จับทางได้", en: "Get involved in some part of the situation and use what happens from that experience to help you find your bearings." }),
    preferenceA: "I", preferenceB: "E"
  }),
  Object.freeze({
    id: "SN-X1", dimension: "SN", channel: "extension", stage: "initial", context: "extension",
    prompt: Object.freeze({ th: "เมื่อคุณพอเข้าใจเรื่องหนึ่งแล้วและยังอยากสำรวจต่อ ความสนใจของคุณมักไปทางไหน?", en: "You understand something reasonably well and still want to explore further. Where does your curiosity tend to go?" }),
    optionA: Object.freeze({ th: "ดูต่อว่าเมื่อรายละเอียดหรือเงื่อนไขต่างกัน สิ่งที่เกิดขึ้นเป็นอย่างไรในแต่ละกรณี", en: "See how the same thing actually shows up in other cases as the details or conditions change." }),
    optionB: Object.freeze({ th: "ดูต่อว่าสิ่งต่าง ๆ ที่เกี่ยวข้องเชื่อมโยงกันอย่างไร และจากความเชื่อมโยงนั้นมองเห็นอะไรต่อได้บ้าง", en: "See how what you know connects with other things, or what other ways there may be to interpret it." }),
    preferenceA: "S", preferenceB: "N"
  }),
  Object.freeze({
    id: "TF-X1", dimension: "TF", channel: "tradeoff", stage: "initial", context: "tradeoff",
    prompt: Object.freeze({ th: "มีสองสิ่งที่สำคัญ แต่ครั้งนี้คุณรักษาทั้งสองไว้พร้อมกันไม่ได้ คุณมักเริ่มคลี่จุดขัดแย้งนี้แบบไหน?", en: "Two things matter, but this time you cannot fully preserve both. How do you usually begin working through the conflict?" }),
    optionA: Object.freeze({ th: "หาหลักที่จะใช้ชั่งว่าสองสิ่งนี้อะไรควรมาก่อน แล้วใช้หลักเดียวกันช่วยเปรียบเทียบ", en: "Find a principle that can help determine which should take priority, then use that same principle to weigh the two sides." }),
    optionB: Object.freeze({ th: "ดูว่าการรักษาหรือยอมเสียแต่ละสิ่งมีความหมายต่อใครและอะไรในสถานการณ์นี้ แล้วชั่งจากตรงนั้น", en: "Look at what preserving or giving up each one would mean to the people and things involved in this situation, then weigh it from there." }),
    preferenceA: "T", preferenceB: "F"
  }),
  Object.freeze({
    id: "JP-O1", dimension: "JP", channel: "options", stage: "initial", context: "options",
    prompt: Object.freeze({ th: "คุณมีหลายทางเลือกที่ต่างก็ใช้ได้ และตอนนี้ยังไม่จำเป็นต้องตัดทางไหนออก คุณมักจัดการกับทางเลือกเหล่านั้นอย่างไร?", en: "You have several options that could all work, and there is no need to rule any of them out yet. How do you usually handle those options?" }),
    optionA: Object.freeze({ th: "เลือกว่าทางไหนควรเป็นทางหลักสำหรับตอนนี้ แล้วเก็บทางอื่นไว้เป็นทางสำรอง", en: "Choose which one should be the main direction for now and keep the others as alternatives." }),
    optionB: Object.freeze({ th: "เก็บหลายทางที่ยังดูใช้ได้ไว้ให้พิจารณาจริง ๆ เพื่อให้ยังเปรียบเทียบหรือเปลี่ยนทางได้เมื่อมีข้อมูลเพิ่ม", en: "Keep several workable options genuinely open so you can continue comparing them or change direction as more information comes in." }),
    preferenceA: "J", preferenceB: "P"
  }),
  Object.freeze({
    id: "EI-R1", dimension: "EI", channel: "recentering", stage: "initial", context: "recentering",
    prompt: Object.freeze({ th: "หลังจากต้องจดจ่อและรับมือหลายอย่างมานานจนเริ่มล้า ถ้าได้พักตามใจตัวเอง อะไรมักช่วยให้คุณรู้สึกมีพลังขึ้นอีกครั้ง?", en: "After focusing on and responding to many things for a long time, you start to feel drained. If you can take a break however you like, what tends to restore your energy?" }),
    optionA: Object.freeze({ th: "ลดสิ่งรอบตัวลงสักพัก และมีพื้นที่ของตัวเองให้ความคิดค่อย ๆ สงบและเข้าที่", en: "Reduce what is going on around you for a while and give yourself some space for your thoughts to settle." }),
    optionB: Object.freeze({ th: "ไปคุย ทำกิจกรรม หรือมีส่วนร่วมกับสิ่งรอบตัวแบบสบาย ๆ แล้วรู้สึกว่าพลังค่อย ๆ กลับมา", en: "Talk, do something, or engage with the world around you in a low-pressure way and feel your energy gradually return." }),
    preferenceA: "I", preferenceB: "E"
  }),
  Object.freeze({
    id: "SN-G1", dimension: "SN", channel: "grounding", stage: "initial", context: "grounding",
    prompt: Object.freeze({ th: "คุณได้ฟังคำอธิบายเรื่องใหม่และพอเข้าใจคร่าว ๆ แล้ว แต่ยังรู้สึกว่ายังไม่ค่อยเข้าใจมันจริง ๆ อะไรมักช่วยมากกว่า?", en: "You have heard an explanation of something new and understand it roughly, but it still does not quite feel clear. What tends to help more?" }),
    optionA: Object.freeze({ th: "เห็นว่ามันเชื่อมกับเรื่องที่รู้อยู่แล้วอย่างไร จนเริ่มรู้ว่าควรวางความเข้าใจใหม่นี้ไว้ตรงไหน", en: "See how it connects with things you already understand, until you know where this new idea fits." }),
    optionB: Object.freeze({ th: "เห็นตัวอย่างจริงสักกรณี จนสามารถชี้ได้ว่าส่วนไหนของตัวอย่างคือสิ่งที่กำลังพูดถึง", en: "See it in an actual example, until you can point to what part of the example shows what the explanation meant." }),
    preferenceA: "N", preferenceB: "S"
  }),
  Object.freeze({
    id: "TF-K1", dimension: "TF", channel: "context", stage: "initial", context: "context",
    prompt: Object.freeze({ th: "หากคุณต้องเลือกแนวทางให้สองสถานการณ์ที่ดูคล้ายกันมาก แต่เมื่อดูรายละเอียดแล้ว คนที่เกี่ยวข้องหรือเงื่อนไขบางอย่างไม่เหมือนกัน ก่อนจะตัดสินว่าควรใช้แนวทางเดียวกันหรือไม่ คุณมักดูอะไรก่อน?", en: "If you need to choose an approach for two situations that look very similar, but the people involved or some of the conditions are different when you look more closely, what do you usually consider first before deciding whether the same approach should be used for both?" }),
    optionA: Object.freeze({ th: "ดูว่าความแตกต่างนั้นทำให้สิ่งที่สำคัญต่อผู้เกี่ยวข้อง หรือผลที่พวกเขาจะได้รับ เปลี่ยนไปมากพอที่จะควรใช้แนวทางต่างกันหรือไม่", en: "Whether those differences change what matters to the people involved, or the impact they would experience, enough to call for a different approach." }),
    optionB: Object.freeze({ th: "ดูว่าความแตกต่างนั้นมีผลต่อหลักหรือเกณฑ์ที่ใช้พิจารณา มากพอที่จะควรใช้แนวทางต่างกันหรือไม่", en: "Whether those differences affect the principles or criteria being used enough to call for a different approach." }),
    preferenceA: "F", preferenceB: "T"
  }),
  Object.freeze({
    id: "JP-R1", dimension: "JP", channel: "reorientation", stage: "initial", context: "reorientation",
    prompt: Object.freeze({ th: "แผนหรือวิธีที่คุณใช้อยู่ไปต่อไม่ได้แล้ว เพราะสถานการณ์เปลี่ยนกะทันหัน คุณมักทำอะไรเพื่อเริ่มเดินหน้าต่อ?", en: "The plan or approach you were using no longer works because the situation has changed unexpectedly. What do you usually do to start moving forward again?" }),
    optionA: Object.freeze({ th: "หาก่อนว่าตอนนี้ยังมีอะไรที่ทำต่อได้ แล้วเริ่มจากตรงนั้น พร้อมปรับวิธีไปตามสิ่งใหม่ที่เจอ", en: "First see what can still be done now and start from there, adjusting your approach as you discover what the new situation requires." }),
    optionB: Object.freeze({ th: "จัดทิศทางใหม่ก่อนว่าอะไรควรทำต่อและลำดับคร่าว ๆ เป็นอย่างไร แล้วค่อยเดินหน้าตามกรอบใหม่นั้น", en: "First establish a new direction—what needs to happen next and roughly in what order—then move forward using that new structure." }),
    preferenceA: "P", preferenceB: "J"
  }),
  Object.freeze({
    id: "EI-O2", dimension: "EI", channel: "orientation", stage: "adaptive", context: "orientation",
    prompt: Object.freeze({ th: "มีหลายเรื่องน่าสนใจเข้ามาใกล้ ๆ กัน และไม่มีเรื่องไหนเร่งด่วน คุณมักรู้ว่าตัวเองอยากไปต่อกับเรื่องไหนจากอะไร?", en: "Several interesting things come up around the same time, and none of them is urgent. How do you usually notice which one you want to continue with?" }),
    optionA: Object.freeze({ th: "เว้นช่วงให้ตัวเองได้คิดกับสิ่งที่รับมา แล้วดูว่าเรื่องไหนยังคงอยู่ในความสนใจของตัวเอง", en: "Give yourself some time with what you have taken in and notice which one continues to hold your attention." }),
    optionB: Object.freeze({ th: "ลองเข้าไปแตะหรือสำรวจเรื่องเหล่านั้นต่ออีกหน่อย แล้วดูว่าเรื่องไหนยิ่งทำให้อยากเข้าไปเกี่ยวข้อง", en: "Engage with them a little further and notice which one makes you want to become more involved." }),
    preferenceA: "I", preferenceB: "E"
  }),
  Object.freeze({
    id: "EI-P2", dimension: "EI", channel: "processing", stage: "adaptive", context: "processing",
    prompt: Object.freeze({ th: "มีคนถามความเห็นคุณในเรื่องซับซ้อนที่คุณไม่เคยคิดมาก่อน และไม่จำเป็นต้องตอบทันที คุณมักทำแบบไหน?", en: "Someone asks what you think about a complicated topic you have never considered before, and you do not need to answer right away. What do you usually do?" }),
    optionA: Object.freeze({ th: "ขอคิดสักครู่ให้รู้ก่อนว่าตัวเองมองเรื่องนี้อย่างไร แล้วค่อยอธิบาย", en: "Take a little time to work out how you see it, then explain your view." }),
    optionB: Object.freeze({ th: "เริ่มตอบจากสิ่งที่คิดได้ตอนนั้น แล้วปล่อยให้มุมมองของตัวเองค่อย ๆ ชัดขึ้นระหว่างการคุย", en: "Start answering with whatever thoughts you have at the moment, and let your view become clearer as the conversation continues." }),
    preferenceA: "I", preferenceB: "E"
  }),
  Object.freeze({
    id: "EI-G2", dimension: "EI", channel: "engagement", stage: "adaptive", context: "engagement",
    prompt: Object.freeze({ th: "คุณได้เริ่มเรื่องหรือกิจกรรมใหม่ที่พอจะลงมือได้ แม้ยังไม่เข้าใจทุกอย่างครบ โดยธรรมชาติแบบไหนมักรู้สึกง่ายกว่าสำหรับคุณ?", en: "You are starting something new that you can safely begin even though you do not understand every part of it yet. Which approach usually feels more natural?" }),
    optionA: Object.freeze({ th: "เริ่มทำหรือเข้าไปแตะบางส่วนก่อน แล้วเรียนรู้และปรับความเข้าใจระหว่างที่กำลังทำ", en: "Start with some part of it and let your understanding develop and adjust while you are doing it." }),
    optionB: Object.freeze({ th: "ใช้เวลาทำความเข้าใจและคิดกับสิ่งที่จะทำก่อน พอเห็นแนวทางของตัวเองแล้วจึงค่อยเริ่มลงมือ", en: "Spend some time understanding and thinking it through first, then begin once you have a clearer direction for yourself." }),
    preferenceA: "E", preferenceB: "I"
  }),
  Object.freeze({
    id: "EI-R2", dimension: "EI", channel: "recentering", stage: "adaptive", context: "recentering",
    prompt: Object.freeze({ th: "เมื่อได้พักสั้น ๆ หลังจากจดจ่อกับอะไรต่อเนื่องมาสักพัก และเลือกเองได้ว่าจะใช้เวลาพักอย่างไร คุณมักเอนเอียงไปทางไหนก่อน?", en: "When you get a short break after being mentally occupied for a while and can choose how to spend it, what do you tend to reach for first?" }),
    optionA: Object.freeze({ th: "เปลี่ยนออกไปมีส่วนร่วมกับสิ่งรอบตัว เช่น พูดคุย ทำอะไรบางอย่าง หรือเข้าไปเกี่ยวข้องกับสิ่งที่กำลังเกิดขึ้นรอบตัว", en: "Shift outward and engage with something around you—perhaps through conversation, an activity, or what is happening in your environment." }),
    optionB: Object.freeze({ th: "ลดสิ่งรอบตัวลงและมีช่วงที่ไม่ต้องตอบสนองอะไรมาก เพื่อได้อยู่กับความคิดหรือสิ่งที่ตัวเองกำลังประมวลผลอยู่", en: "Reduce outside input for a while and give yourself some quieter space to stay with your own thoughts or what you are still processing." }),
    preferenceA: "E", preferenceB: "I"
  }),
  Object.freeze({
    id: "SN-A2", dimension: "SN", channel: "anchor", stage: "adaptive", context: "anchor",
    prompt: Object.freeze({ th: "คุณมีข้อมูลหลายชิ้นอยู่ตรงหน้า แต่บางอย่างดูเหมือนจะไม่เข้ากัน คุณมักอยากดูอะไรต่อก่อน?", en: "You have several pieces of information in front of you, but some of them do not seem to fit together. What do you usually want to look at next?" }),
    optionA: Object.freeze({ th: "ลองเปลี่ยนมุมมองหรือมองหาความสัมพันธ์บางอย่าง เผื่อข้อมูลเหล่านี้จะเริ่มเชื่อมกันเป็นภาพที่เข้าใจได้", en: "Try another angle or look for a relationship that might help the pieces begin to connect into a picture that makes sense." }),
    optionB: Object.freeze({ th: "กลับไปดูแต่ละข้อมูลให้ชัดขึ้นว่าเกิดอะไรขึ้น อยู่ในเงื่อนไขแบบไหน และมีส่วนไหนที่เรายังรู้ไม่ชัด", en: "Look more closely at each piece—what happened, under what conditions, and what is still unclear." }),
    preferenceA: "N", preferenceB: "S"
  }),
  Object.freeze({
    id: "SN-S2", dimension: "SN", channel: "structure", stage: "adaptive", context: "structure",
    prompt: Object.freeze({ th: "คุณเข้ามาฟังคำอธิบายตอนกลางเรื่องแล้วรู้สึกตามไม่ทัน อะไรมักช่วยให้กลับมาตามเรื่องได้เร็วกว่า?", en: "You join an explanation halfway through and realize you have lost the thread. What usually helps you catch up more quickly?" }),
    optionA: Object.freeze({ th: "รู้ก่อนว่าตอนนี้กำลังพูดถึงอะไร และก่อนหน้านี้มีข้อมูลหรือเหตุการณ์สำคัญอะไรที่พามาถึงตรงนี้", en: "First find out what is being discussed now and what important information or events led up to this point." }),
    optionB: Object.freeze({ th: "รู้ก่อนว่าเรื่องทั้งหมดกำลังพาไปเห็นอะไร และส่วนที่กำลังฟังอยู่นี้อยู่ตรงไหนของภาพนั้น", en: "First find out what the overall explanation is trying to show and where the part you are hearing now fits within that picture." }),
    preferenceA: "S", preferenceB: "N"
  }),
  Object.freeze({
    id: "SN-X2", dimension: "SN", channel: "extension", stage: "adaptive", context: "extension",
    prompt: Object.freeze({ th: "คุณเห็นวิธีหนึ่งที่ใช้ได้ดีและเข้าใจแล้วว่ามันทำงานอย่างไร ถ้ายังอยากรู้ต่อ อะไรน่าจะดึงความสนใจคุณมากกว่า?", en: "You have seen one approach work well and understand how it works. If you want to explore further, what would draw your attention more?" }),
    optionA: Object.freeze({ th: "อยากรู้ว่าสิ่งที่เห็นจากวิธีนี้เชื่อมไปใช้คิดกับเรื่องอื่น หรือพาไปเห็นมุมใหม่อะไรได้บ้าง", en: "Wonder how what you learned from it might connect with other topics or lead you to see something from a new angle." }),
    optionB: Object.freeze({ th: "อยากรู้ว่าวิธีเดียวกันจะเป็นอย่างไรเมื่อนำไปใช้กับกรณีจริงที่รายละเอียดหรือเงื่อนไขต่างออกไป", en: "Wonder how the same approach would work in real cases where the details or conditions are different." }),
    preferenceA: "N", preferenceB: "S"
  }),
  Object.freeze({
    id: "SN-G2", dimension: "SN", channel: "grounding", stage: "adaptive", context: "grounding",
    prompt: Object.freeze({ th: "หลังจากเริ่มเข้าใจเรื่องหนึ่งแล้ว อะไรมักทำให้คุณรู้สึกว่า “ตอนนี้เข้าใจมันมั่นคงขึ้นแล้ว”?", en: "Once you have begun to understand something, what usually makes your understanding feel more settled?" }),
    optionA: Object.freeze({ th: "ได้เห็นเรื่องนั้นในตัวอย่างหลายแบบ และเห็นว่ามันปรากฏต่างกันอย่างไรเมื่อสถานการณ์เปลี่ยน", en: "See it across several examples and notice how it appears as the situation changes." }),
    optionB: Object.freeze({ th: "เห็นว่าเรื่องนั้นเกี่ยวข้องกับสิ่งอื่นที่รู้อยู่แล้วอย่างไร จนมันเข้าที่ในความเข้าใจของตัวเองมากขึ้น", en: "See how it relates to other things you already understand until it fits more naturally into your existing understanding." }),
    preferenceA: "S", preferenceB: "N"
  }),
  Object.freeze({
    id: "TF-A2", dimension: "TF", channel: "anchor", stage: "adaptive", context: "anchor",
    prompt: Object.freeze({ th: "คุณได้รับคำแนะนำสองทางที่ต่างก็ดูน่าเลือก และยังไม่แน่ใจว่าจะเชื่อทางไหนมากกว่า อะไรมักเป็นจุดตั้งต้นของคุณ?", en: "You receive two different recommendations that both seem worth considering, and you are not yet sure which one to rely on more. What is usually your starting point?" }),
    optionA: Object.freeze({ th: "ดูว่าสองทางนี้สอดคล้องกับสิ่งที่สำคัญในสถานการณ์และต่อผู้เกี่ยวข้องแตกต่างกันอย่างไร", en: "Look at how each recommendation relates to what matters in the situation and to the people involved." }),
    optionB: Object.freeze({ th: "ดูว่าสองทางนี้ตั้งอยู่บนเหตุผลหรือเกณฑ์อะไร แล้วเปรียบเทียบว่าแต่ละทางรองรับเกณฑ์เหล่านั้นได้อย่างไร", en: "Look at the reasoning or criteria behind each recommendation, then compare how well each one holds up against those considerations." }),
    preferenceA: "F", preferenceB: "T"
  }),
  Object.freeze({
    id: "TF-C2", dimension: "TF", channel: "coherence", stage: "adaptive", context: "coherence",
    prompt: Object.freeze({ th: "คุณตัดสินใจไปแล้ว แต่ต่อมามีข้อมูลใหม่เข้ามา อะไรมักทำให้คุณคิดว่า “เรื่องนี้ควรเปิดกลับมาทบทวน”?", en: "You have already made a decision, but later receive new information. What usually makes you think, “I should reopen this decision and review it”?" }),
    optionA: Object.freeze({ th: "ข้อมูลใหม่ทำให้เห็นว่าเหตุผลหรือเกณฑ์เดิมมีจุดที่ไม่เข้ากัน หรืออธิบายบางอย่างไม่ได้อย่างที่คิด", en: "The new information shows that the original reasoning or criteria do not fit together as well as you thought, or fail to explain something relevant." }),
    optionB: Object.freeze({ th: "ข้อมูลใหม่ทำให้เห็นว่ามีสิ่งสำคัญต่อคน คุณค่า หรือสถานการณ์บางอย่างที่คำตัดสินเดิมยังไม่ได้คำนึงถึงพอ", en: "The new information reveals something important about the people, values, or situation that the original decision did not consider enough." }),
    preferenceA: "T", preferenceB: "F"
  }),
  Object.freeze({
    id: "TF-X2", dimension: "TF", channel: "tradeoff", stage: "adaptive", context: "tradeoff",
    prompt: Object.freeze({ th: "คุณต้องให้น้ำหนักกับสองสิ่งที่สำคัญ แต่ยิ่งเลือกข้างหนึ่งมาก อีกข้างก็ต้องลดลง อะไรมักช่วยให้คุณตัดสินใจ?", en: "You need to weigh two important things, but giving more to one means accepting less of the other. What usually helps you decide?" }),
    optionA: Object.freeze({ th: "ดูว่าในสถานการณ์นี้แต่ละสิ่งมีความหมายต่อใครและอะไรบ้าง และผลของการลดแต่ละด้านต่างกันอย่างไร", en: "Look at what each one means to the people and things involved in this situation, and how the consequences of reducing either side differ." }),
    optionB: Object.freeze({ th: "ดูว่าควรใช้หลักอะไรในการจัดลำดับสองสิ่งนี้ แล้วเมื่อใช้หลักนั้น สิ่งไหนควรมาก่อน", en: "Look for a principle that can order the two priorities, then use it to decide which one should come first." }),
    preferenceA: "F", preferenceB: "T"
  }),
  Object.freeze({
    id: "TF-K2", dimension: "TF", channel: "context", stage: "adaptive", context: "context",
    prompt: Object.freeze({ th: "คุณเจอสถานการณ์ใหม่ที่คล้ายกับเรื่องที่เคยตัดสินใจมาก่อน อะไรมักเป็นสิ่งแรกที่คุณใช้ตรวจว่าคำตอบเดิมยังเหมาะอยู่ไหม?", en: "You encounter a new situation that resembles one you have decided on before. What do you usually check first to see whether the previous answer still fits?" }),
    optionA: Object.freeze({ th: "ดูว่าเหตุผลและเกณฑ์ที่ใช้ครั้งก่อนยังตรงกับกรณีใหม่นี้หรือมีความแตกต่างที่เกี่ยวข้องกับเกณฑ์เหล่านั้น", en: "Check whether the reasoning and criteria used before still apply to the new case, or whether there are relevant differences that affect them." }),
    optionB: Object.freeze({ th: "ดูว่าสิ่งที่สำคัญ คุณค่าที่เกี่ยวข้อง และบริบทของกรณีใหม่นี้ยังใกล้เคียงเดิมหรือมีอะไรเปลี่ยนไปอย่างมีความหมาย", en: "Check whether what matters, the values involved, and the context are still similar, or whether something has changed in a meaningful way." }),
    preferenceA: "T", preferenceB: "F"
  }),
  Object.freeze({
    id: "JP-C2", dimension: "JP", channel: "closure", stage: "adaptive", context: "closure",
    prompt: Object.freeze({ th: "ทางเลือกหนึ่งเริ่มดูเหมาะกว่าทางอื่นแล้ว แต่ยังไม่มีอะไรบังคับให้คุณต้องปิดทางเลือกที่เหลือ คุณมักมองการเลือกนั้นแบบไหน?", en: "One option is beginning to look more suitable than the others, but there is no need to close off the remaining choices yet. How do you usually think about that choice?" }),
    optionA: Object.freeze({ th: "มองว่าเป็นทางที่กำลังใช้ในตอนนี้ แต่ยังพร้อมกลับไปเปรียบเทียบทางอื่นได้ถ้ามีอะไรใหม่เข้ามา", en: "Treat it as the option you are using for now, while staying ready to compare the others again if something new comes up." }),
    optionB: Object.freeze({ th: "มองว่าเป็นทางที่ตกลงใช้สำหรับตอนนี้แล้ว และจะกลับมาเปิดการเลือกใหม่เมื่อมีเหตุผลสำคัญพอ", en: "Treat it as the direction you have settled on for now, and reopen the decision when there is an important reason to do so." }),
    preferenceA: "P", preferenceB: "J"
  }),
  Object.freeze({
    id: "JP-S2", dimension: "JP", channel: "structure", stage: "adaptive", context: "structure",
    prompt: Object.freeze({ th: "ระหว่างทำงาน เป้าหมายยังเหมือนเดิม แต่รายละเอียดและสิ่งที่ต้องรับมือเปลี่ยนอยู่เรื่อย ๆ คุณมักชอบจัดกระบวนการแบบไหน?", en: "While you are working, the goal stays the same, but the details and what you need to deal with keep changing. How do you usually prefer to organize the process?" }),
    optionA: Object.freeze({ th: "มีแผนของช่วงถัดไปไว้ล่วงหน้าพอสมควร แล้วแก้แผนนั้นเมื่อข้อมูลใหม่ทำให้จำเป็นต้องเปลี่ยน", en: "Have a reasonably clear plan for the next stages, then revise it when new information makes a change necessary." }),
    optionB: Object.freeze({ th: "ทำสิ่งที่ต้องชัดสำหรับช่วงปัจจุบันให้เรียบร้อย แล้วค่อยกำหนดรายละเอียดของช่วงถัดไปเมื่อเข้าใกล้มันมากขึ้น", en: "Make what needs to be clear for the current stage clear, then decide the details of later stages as you get closer to them." }),
    preferenceA: "J", preferenceB: "P"
  }),
  Object.freeze({
    id: "JP-O2", dimension: "JP", channel: "options", stage: "adaptive", context: "options",
    prompt: Object.freeze({ th: "หนึ่งในหลายทางเลือกเริ่มดูเหมาะกว่าเล็กน้อย แต่ยังไม่มีเหตุผลจำเป็นต้องตัดทางอื่นออก คุณมักทำอย่างไรต่อ?", en: "One of several options is starting to look slightly better, but there is still no reason to rule the others out. What do you usually do next?" }),
    optionA: Object.freeze({ th: "ใช้ทางที่นำอยู่ต่อได้ แต่ยังถือว่าทางอื่นเป็นตัวเลือกจริงที่สามารถกลับมาเลือกได้", en: "Continue with the option that is leading for now, while still treating the others as real choices you could return to." }),
    optionB: Object.freeze({ th: "ให้ทางที่นำอยู่เป็นทางหลักสำหรับตอนนี้ และเก็บทางอื่นไว้เผื่อต้องกลับมาพิจารณาใหม่", en: "Make the leading option the main direction for now and keep the others available in case there is a reason to reconsider." }),
    preferenceA: "P", preferenceB: "J"
  }),
  Object.freeze({
    id: "JP-R2", dimension: "JP", channel: "reorientation", stage: "adaptive", context: "reorientation",
    prompt: Object.freeze({ th: "หลังจากสถานการณ์เปลี่ยนไปสักพัก คุณเริ่มเห็นแล้วว่าอะไรยังใช้ได้และอะไรต้องเปลี่ยน แต่ยังมีบางอย่างไม่แน่นอน คุณมักจัดทางเดินต่อแบบไหน?", en: "After things have changed, you now have a fairly good sense of what still works and what needs to change, although some uncertainty remains. How do you usually set up the way forward?" }),
    optionA: Object.freeze({ th: "วางทิศทางและขั้นหลักใหม่จากสิ่งที่รู้ตอนนี้ แล้วค่อยแก้อีกครั้งถ้ามีอะไรสำคัญเปลี่ยน", en: "Set a new direction and the main steps based on what you know now, then revise them if something important changes." }),
    optionB: Object.freeze({ th: "กำหนดว่าตอนนี้ต้องทำอะไรต่อ ส่วนที่ยังไม่แน่นอนของขั้นถัด ๆ ไป ค่อยกำหนดเมื่อเข้าใกล้ขั้นนั้นมากขึ้น", en: "Decide what needs to happen next now, and leave the uncertain parts of later stages to be decided as you get closer to them." }),
    preferenceA: "J", preferenceB: "P"
  }),
]);

window.MBTICompassQuestionBank = Object.freeze({
  version: QUESTION_BANK_VERSION,
  questions: typingQuestions
});
