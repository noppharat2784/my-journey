/*
 * E/I + S/N + T/F + J/P PROTOTYPE CONTENT FREEZE v1
 * The approved E/I, S/N, T/F, and J/P items below are frozen prototype content for engine testing.
 * All items and development thresholds require human, source, and pilot review.
 * Nothing in this file is a validated psychometric assessment item bank.
 */
const typingQuestions = Object.freeze([
  Object.freeze({
    id: "EI-O1", dimension: "EI", channel: "orientation", stage: "initial", context: "orientation",
    prompt: Object.freeze({ th: "เมื่อคุณพบเรื่องใหม่ที่น่าสนใจ แต่ยังไม่แน่ใจว่าตัวเองคิดอย่างไรกับมัน หากไม่มีใครเร่งให้ตอบ คุณมักเริ่มจากแบบไหนเป็นธรรมชาติกว่า?", en: "When you encounter a new topic that interests you but you are not yet sure what you think about it, which starting point tends to feel more natural when there is no pressure to respond immediately?" }),
    optionA: Object.freeze({ th: "เข้าไปสำรวจหรือมีปฏิสัมพันธ์กับเรื่องนั้นเพิ่มเติม เช่น ดูตัวอย่าง ทดลอง แลกเปลี่ยน หรือเชื่อมกับสิ่งอื่น แล้วสังเกตว่าความคิดของตัวเองพัฒนาไปทางไหน", en: "Explore or interact with it further—through examples, experimentation, discussion, or connections with other things—and notice how my thinking develops." }),
    optionB: Object.freeze({ th: "เก็บสิ่งที่ได้รับมาไว้คิดกับตัวเองก่อน เพื่อสำรวจว่าตัวเองมอง เข้าใจ หรือให้ความหมายกับมันอย่างไร", en: "Hold the information internally for a while and explore what I think, understand, or make of it before engaging further." }),
    preferenceA: "E", preferenceB: "I"
  }),
  Object.freeze({
    id: "SN-A1", dimension: "SN", channel: "anchor", stage: "initial", context: "anchor",
    prompt: Object.freeze({ th: "เมื่อคุณได้รับข้อมูลเกี่ยวกับเรื่องที่ไม่คุ้นเคย และยังไม่รู้ว่าส่วนไหนสำคัญ สิ่งไหนมักดึงความสนใจของคุณก่อนโดยธรรมชาติ?", en: "When you receive information about an unfamiliar topic and do not yet know which parts matter most, what tends to draw your attention first naturally?" }),
    optionA: Object.freeze({ th: "ข้อเท็จจริง ตัวอย่าง หรือรายละเอียดเฉพาะที่ช่วยให้เห็นว่าสิ่งที่กำลังเกิดขึ้นมีลักษณะอย่างไร", en: "The facts, examples, or specific details that help show what is actually going on." }),
    optionB: Object.freeze({ th: "ความเชื่อมโยง รูปแบบ หรือแนวคิดที่อาจช่วยให้เห็นว่าข้อมูลเหล่านั้นสัมพันธ์กันหรือกำลังชี้ไปทางไหน", en: "The connections, patterns, or ideas that may show how the information relates or what direction it may be pointing toward." }),
    preferenceA: "S", preferenceB: "N"
  }),
  Object.freeze({
    id: "TF-A1", dimension: "TF", channel: "anchor", stage: "initial", context: "anchor",
    prompt: Object.freeze({ th: "เมื่อต้องตัดสินใจระหว่างทางเลือกที่แต่ละทางมีข้อดีต่างกัน สิ่งไหนมักเป็นจุดเริ่มต้นในการประเมินของคุณโดยธรรมชาติกว่า?", en: "When choosing among options that each have different advantages, what more naturally becomes your starting point for evaluating them?" }),
    optionA: Object.freeze({ th: "มองว่าเกณฑ์ หลักการ หรือเหตุผลอะไรสามารถใช้เปรียบเทียบแต่ละทางเลือกได้อย่างสอดคล้อง", en: "Which criteria, principles, or reasons can be used consistently to compare the options." }),
    optionB: Object.freeze({ th: "มองว่าคุณค่า บริบท หรือผลกระทบอะไรมีความหมายต่อสถานการณ์และผู้ที่เกี่ยวข้องมากที่สุด", en: "Which values, circumstances, or consequences matter most in this situation and to those involved." }),
    preferenceA: "T", preferenceB: "F"
  }),
  Object.freeze({
    id: "JP-C1", dimension: "JP", channel: "closure", stage: "initial", context: "closure",
    prompt: Object.freeze({ th: "เมื่อคุณมีข้อมูลเพียงพอที่จะเลือกทิศทางที่ใช้งานได้แล้ว แต่ยังสามารถสำรวจเพิ่มเติมได้ และไม่มีใครเร่งให้ตัดสิน แบบไหนมักเป็นธรรมชาติกว่า?", en: "When you have enough information to choose a workable direction but could still explore further, and there is no pressure to decide, which approach tends to feel more natural?" }),
    optionA: Object.freeze({ th: "เลือกทิศทางหนึ่งให้เป็นข้อสรุปปัจจุบันค่อนข้างชัด แล้วใช้ทิศทางนั้นเป็นฐานสำหรับสิ่งที่จะทำต่อ", en: "Settle on one direction as the current decision and use it as the basis for what comes next." }),
    optionB: Object.freeze({ th: "ใช้ทิศทางที่ดูเหมาะในตอนนี้โดยยังถือว่าเปลี่ยนได้ และเปิดพื้นที่ให้สิ่งที่เกิดขึ้นต่อไปพาไปสู่อีกทางได้", en: "Use the direction that fits for now while keeping it open to change if later developments point toward another route." }),
    preferenceA: "J", preferenceB: "P"
  }),
  Object.freeze({
    id: "EI-P1", dimension: "EI", channel: "processing", stage: "initial", context: "processing",
    prompt: Object.freeze({ th: "เมื่อคุณมีความคิดที่ยังเป็นเพียงเค้าโครงและยังอธิบายไม่ชัด วิธีไหนมักช่วยให้คุณค้นพบว่า “จริง ๆ แล้วตัวเองคิดอะไร” ได้เป็นธรรมชาติกว่า?", en: "When an idea is still taking shape and you cannot yet explain it clearly, which approach more naturally helps you discover what you actually think?" }),
    optionA: Object.freeze({ th: "เริ่มนำความคิดออกมา เช่น พูด แลกเปลี่ยน หรือพยายามอธิบาย แล้วใช้สิ่งที่เกิดขึ้นระหว่างนั้นช่วยจัดความคิดให้ชัดขึ้น", en: "Start expressing the idea—by talking it through, exchanging thoughts, or trying to explain it—and let that process help organize my thinking." }),
    optionB: Object.freeze({ th: "ประมวลและเรียบเรียงความคิดภายในก่อน จนพอเห็นว่าตัวเองต้องการสื่ออะไร แล้วจึงนำออกมาอธิบาย", en: "Work through and organize the idea internally until I have a clearer sense of what I want to express, then bring it outward." }),
    preferenceA: "E", preferenceB: "I"
  }),
  Object.freeze({
    id: "SN-S1", dimension: "SN", channel: "structure", stage: "initial", context: "structure",
    prompt: Object.freeze({ th: "เมื่อต้องทำความเข้าใจเรื่องที่ประกอบด้วยข้อมูลหลายส่วน วิธีไหนมักช่วยให้ภาพเริ่มชัดขึ้นเป็นธรรมชาติกว่า?", en: "When trying to understand something made up of many pieces of information, which approach tends to make the picture clearer more naturally?" }),
    optionA: Object.freeze({ th: "เห็นกรอบ แนวคิดหลัก หรือความสัมพันธ์ระหว่างส่วนต่าง ๆ ก่อน แล้วค่อยดูว่ารายละเอียดแต่ละส่วนเข้ากับภาพนั้นอย่างไร", en: "See the overall frame, central idea, or relationships among the parts first, then examine how the individual details fit within it." }),
    optionB: Object.freeze({ th: "ทำความเข้าใจข้อมูลหรือสิ่งที่เกิดขึ้นทีละส่วน แล้วปล่อยให้ภาพรวมค่อย ๆ ก่อตัวขึ้นจากสิ่งเหล่านั้น", en: "Understand the information or what is happening piece by piece, and let the larger picture gradually form from those parts." }),
    preferenceA: "N", preferenceB: "S"
  }),
  Object.freeze({
    id: "TF-C1", dimension: "TF", channel: "coherence", stage: "initial", context: "coherence",
    prompt: Object.freeze({ th: "หลังจากเริ่มเอนไปทางทางเลือกหนึ่งแล้ว อะไรมักทำให้คุณรู้สึกว่าคำตัดสินนั้นมีฐานที่มั่นคงขึ้น?", en: "After you begin leaning toward one option, what more naturally makes the decision feel well-founded?" }),
    optionA: Object.freeze({ th: "การเลือกนั้นยังสอดคล้องกับสิ่งที่สำคัญในสถานการณ์ และคำนึงถึงบริบทที่เปลี่ยนความหมายหรือผลกระทบของทางเลือก", en: "The choice still fits what matters in the situation and takes into account context that changes the meaning or consequences of the options." }),
    optionB: Object.freeze({ th: "หลักและเกณฑ์ที่ใช้ยังสอดคล้องกันเมื่อมองทางเลือกอื่นด้วย และไม่ได้ต้องเปลี่ยนเกณฑ์ไปมาตามคำตอบที่กำลังพิจารณา", en: "The principles and criteria remain consistent when the other options are considered rather than changing from one option to another." }),
    preferenceA: "F", preferenceB: "T"
  }),
  Object.freeze({
    id: "JP-S1", dimension: "JP", channel: "structure", stage: "initial", context: "structure",
    prompt: Object.freeze({ th: "เมื่อเริ่มสิ่งที่มีหลายขั้นตอน แต่คุณมีอิสระเลือกวิธีจัดการเอง แบบไหนมักช่วยให้การเดินหน้ารู้สึกเป็นธรรมชาติกว่า?", en: "When beginning something with several steps and you are free to organize it your own way, which approach tends to make moving forward feel more natural?" }),
    optionA: Object.freeze({ th: "ใช้กรอบคร่าว ๆ ที่เพียงพอสำหรับเริ่ม แล้วเปิดให้ลำดับหรือวิธีดำเนินงานเปลี่ยนไปตามสิ่งที่เกิดขึ้นระหว่างทาง", en: "Use a light working framework that is enough to begin, while leaving the sequence or method open to change as things develop." }),
    optionB: Object.freeze({ th: "สร้างกรอบใช้งานสำหรับทิศทาง ขั้นตอนสำคัญ หรือจุดตัดสินใจไว้ก่อน แล้วปรับกรอบนั้นเมื่อจำเป็น", en: "Establish a working framework for the direction, key steps, or decision points first, then revise that framework when needed." }),
    preferenceA: "P", preferenceB: "J"
  }),
  Object.freeze({
    id: "EI-G1", dimension: "EI", channel: "engagement", stage: "initial", context: "engagement",
    prompt: Object.freeze({ th: "เมื่อต้องทำความเข้าใจสถานการณ์ที่ยังมีหลายอย่างไม่แน่นอน และคุณยังไม่จำเป็นต้องตัดสินใจทันที แบบไหนมักเป็นจุดเริ่มต้นที่เป็นธรรมชาติของคุณมากกว่า?", en: "When you are trying to understand a situation with several unknowns and there is no need to decide immediately, which starting point tends to feel more natural?" }),
    optionA: Object.freeze({ th: "เว้นระยะเล็กน้อยเพื่อสังเกตสิ่งที่เกิดขึ้นและสร้างความเข้าใจของตัวเองก่อนที่จะเข้าไปมีส่วนร่วมมากขึ้น", en: "Step back briefly, observe what is happening, and form some understanding internally before becoming more involved." }),
    optionB: Object.freeze({ th: "เข้าไปมีส่วนร่วมกับสถานการณ์บางส่วน แล้วใช้สิ่งที่ได้รับกลับมาจากการมีปฏิสัมพันธ์นั้นช่วยทำความเข้าใจต่อ", en: "Engage with part of the situation and use what I learn from that interaction to develop my understanding further." }),
    preferenceA: "I", preferenceB: "E"
  }),
  Object.freeze({
    id: "SN-X1", dimension: "SN", channel: "extension", stage: "initial", context: "extension",
    prompt: Object.freeze({ th: "เมื่อข้อมูลที่คุณมีช่วยให้เข้าใจสถานการณ์ได้บางส่วน แต่ยังมีสิ่งที่ไม่ชัดอยู่ ความสนใจของคุณมักเคลื่อนไปทางไหนก่อนโดยธรรมชาติ?", en: "When the information you have explains part of a situation but some things are still unclear, where does your attention tend to move first naturally?" }),
    optionA: Object.freeze({ th: "สิ่งที่ยังเกิดขึ้นหรือสังเกตได้ไม่ชัด เช่น รายละเอียด เงื่อนไข หรือข้อมูลเพิ่มเติมที่อาจทำให้ภาพของสถานการณ์สมบูรณ์ขึ้น", en: "Toward what is still unclear in what can be observed—such as details, conditions, or additional information that could complete the picture." }),
    optionB: Object.freeze({ th: "สิ่งที่ข้อมูลเหล่านั้นอาจเชื่อมโยงหรือบอกเป็นนัย เช่น รูปแบบ คำอธิบาย หรือความเป็นไปได้ที่ยังไม่ได้สำรวจ", en: "Toward what the information might connect to or imply—such as patterns, explanations, or possibilities that have not yet been explored." }),
    preferenceA: "S", preferenceB: "N"
  }),
  Object.freeze({
    id: "TF-X1", dimension: "TF", channel: "tradeoff", stage: "initial", context: "tradeoff",
    prompt: Object.freeze({ th: "เมื่อทางเลือกทุกทางมีทั้งข้อดีและต้นทุน และไม่มีคำตอบที่สมบูรณ์แบบ คุณมักกลับไปหาอะไรเพื่อช่วยตัดสินใจต่อ?", en: "When every option has both benefits and costs and there is no perfect answer, what do you more naturally return to in order to move the decision forward?" }),
    optionA: Object.freeze({ th: "หลักหรือเกณฑ์ใดควรมีน้ำหนักมากกว่า เพื่อให้เหตุผลที่ใช้เลือกระหว่างทางเลือกยังคงสอดคล้องกัน", en: "Which principle or criterion should carry more weight so that the reasoning used across the options remains consistent." }),
    optionB: Object.freeze({ th: "คุณค่าหรือผลกระทบใดมีความสำคัญมากที่สุดในบริบทนี้ และจึงควรได้รับน้ำหนักมากกว่า", en: "Which value or consequence matters most in this context and therefore deserves greater weight." }),
    preferenceA: "T", preferenceB: "F"
  }),
  Object.freeze({
    id: "JP-O1", dimension: "JP", channel: "options", stage: "initial", context: "options",
    prompt: Object.freeze({ th: "เมื่อมีหลายทางเลือกที่ต่างก็ใช้งานได้ และยังไม่จำเป็นต้องตัดทางเลือกใดทิ้งทันที คุณมักจัดการกับทางเลือกเหล่านั้นแบบไหนเป็นธรรมชาติกว่า?", en: "When several options are workable and there is no immediate need to eliminate any of them, how do you more naturally manage those options?" }),
    optionA: Object.freeze({ th: "ค่อย ๆ ลดจำนวนทางเลือกและกำหนดทิศทางหลัก เพื่อให้สิ่งที่จะทำต่อสามารถอ้างอิงกับทิศทางนั้นได้", en: "Gradually narrow the options and establish a main direction so what comes next can be based around that direction." }),
    optionB: Object.freeze({ th: "เก็บหลายทางเลือกที่ยังใช้งานได้ไว้ เพื่อให้สามารถเปลี่ยนเส้นทางได้หากสิ่งที่เกิดขึ้นต่อไปทำให้อีกทางเหมาะกว่า", en: "Keep several workable options available so I can shift direction if later developments make another route more suitable." }),
    preferenceA: "J", preferenceB: "P"
  }),
  Object.freeze({
    id: "EI-R1", dimension: "EI", channel: "recentering", stage: "initial", context: "recentering",
    prompt: Object.freeze({ th: "หลังจากช่วงเวลาที่ต้องรับข้อมูล คิด และตอบสนองต่อสิ่งต่าง ๆ ต่อเนื่องมานาน หากคุณมีอิสระเลือกเอง สิ่งไหนมักช่วยให้ความคิดกลับมาไหลเป็นธรรมชาติได้ง่ายกว่า?", en: "After a period of continuously taking in information, thinking, and responding to things, which approach tends to help your thinking begin to flow naturally again when you are free to choose?" }),
    optionA: Object.freeze({ th: "ลดสิ่งที่ต้องตอบสนองจากภายนอกลงสักพัก แล้วให้พื้นที่กับตัวเองเพื่อจัดการสิ่งที่รับมา", en: "Reduce external demands for a while and give myself space to process what I have taken in." }),
    optionB: Object.freeze({ th: "เปลี่ยนไปมีปฏิสัมพันธ์กับสิ่งภายนอกแบบไม่กดดัน เช่น ทำกิจกรรม สำรวจบางอย่าง หรือแลกเปลี่ยน แล้วปล่อยให้ความคิดค่อย ๆ คลี่คลายระหว่างนั้น", en: "Shift into some low-pressure interaction with the outside world—an activity, exploration, or exchange—and let my thoughts gradually work themselves out along the way." }),
    preferenceA: "I", preferenceB: "E"
  }),
  Object.freeze({
    id: "SN-G1", dimension: "SN", channel: "grounding", stage: "initial", context: "grounding",
    prompt: Object.freeze({ th: "เมื่อเจอแนวคิดใหม่ที่ยังเข้าใจได้ไม่ชัด สิ่งไหนมักช่วยให้คุณรู้สึกว่า “เริ่มจับมันได้แล้ว” เป็นธรรมชาติกว่า?", en: "When you encounter a new idea that is not yet clear to you, what more naturally makes you feel that you are beginning to grasp it?" }),
    optionA: Object.freeze({ th: "เห็นหลักการ โครงสร้าง หรือความเชื่อมโยงที่อธิบายว่าส่วนต่าง ๆ ของแนวคิดนั้นสัมพันธ์กันอย่างไร", en: "Seeing the principle, structure, or connections that explain how the different parts of the idea relate." }),
    optionB: Object.freeze({ th: "เห็นตัวอย่าง เหตุการณ์ หรือกรณีที่แสดงให้เห็นว่าแนวคิดนั้นปรากฏหรือถูกนำไปใช้ในลักษณะใด", en: "Seeing an example, situation, or case that shows how the idea appears or is applied." }),
    preferenceA: "N", preferenceB: "S"
  }),
  Object.freeze({
    id: "TF-K1", dimension: "TF", channel: "context", stage: "initial", context: "context",
    prompt: Object.freeze({ th: "เมื่อต้องประเมินสองกรณีที่มีโครงสร้างคล้ายกัน แต่แตกต่างกันในบางบริบทที่เกี่ยวข้องกับการตัดสิน คุณมักให้น้ำหนักกับอะไรเป็นธรรมชาติกว่า?", en: "When evaluating two cases that are similar in structure but differ in context in ways that may matter, what do you more naturally give weight to?" }),
    optionA: Object.freeze({ th: "ให้ความแตกต่างด้านคุณค่า บริบท หรือผลกระทบเป็นส่วนหนึ่งของการประเมินว่าอะไรเหมาะสมกับแต่ละกรณี", en: "Include differences in values, context, or consequences as part of evaluating what is appropriate in each case." }),
    optionB: Object.freeze({ th: "ใช้เกณฑ์หลักเดียวกันกับทั้งสองกรณีก่อน แล้วดูว่าความแตกต่างนั้นเกี่ยวข้องกับเกณฑ์มากพอที่จะเปลี่ยนข้อสรุปหรือไม่", en: "Begin with the same core criteria for both cases, then consider whether the differences are relevant enough to those criteria to change the conclusion." }),
    preferenceA: "F", preferenceB: "T"
  }),
  Object.freeze({
    id: "JP-R1", dimension: "JP", channel: "reorientation", stage: "initial", context: "reorientation",
    prompt: Object.freeze({ th: "เมื่อวิธีหรือแผนที่ใช้อยู่ไม่เหมาะอีกต่อไปเพราะเงื่อนไขเปลี่ยน และคุณยอมรับแล้วว่าต้องปรับ แบบไหนมักช่วยให้คุณกลับมาเดินหน้าต่อได้เป็นธรรมชาติกว่า?", en: "When the approach you were using no longer fits because conditions have changed, and you already accept that adjustment is necessary, what more naturally helps you move forward again?" }),
    optionA: Object.freeze({ th: "ใช้กรอบชั่วคราวเพียงเท่าที่จำเป็น แล้วทำงานกับเงื่อนไขใหม่สักระยะเพื่อให้วิธีที่เหมาะสมค่อย ๆ ชัดขึ้น", en: "Use only as much temporary structure as needed and work with the new conditions for a while, letting a suitable approach become clearer." }),
    optionB: Object.freeze({ th: "สร้างทิศทางหรือกรอบใช้งานใหม่สำหรับเงื่อนไขปัจจุบัน เพื่อให้มีฐานที่ชัดพอสำหรับเดินหน้าต่อ", en: "Establish a revised direction or working framework for the current conditions so there is a clear enough basis for moving forward." }),
    preferenceA: "P", preferenceB: "J"
  }),
  Object.freeze({
    id: "EI-O2", dimension: "EI", channel: "orientation", stage: "adaptive", context: "orientation",
    prompt: Object.freeze({ th: "หลังจากได้รับข้อมูลหรือประสบการณ์ใหม่จำนวนมาก วิธีไหนมักช่วยให้คุณพบว่า “ส่วนไหนดึงความสนใจของคุณจริง ๆ” ได้เป็นธรรมชาติกว่า?", en: "After taking in a lot of new information or experience, which approach more naturally helps you discover what genuinely holds your attention?" }),
    optionA: Object.freeze({ th: "อยู่กับสิ่งที่ได้รับมาในความคิดของตัวเองสักพัก แล้วสังเกตว่าส่วนไหนยังคงกลับมาอยู่ในความสนใจ", en: "Sit with what I have taken in for a while and notice which parts keep returning to my attention internally." }),
    optionB: Object.freeze({ th: "สำรวจหรือมีปฏิสัมพันธ์กับเรื่องนั้นต่อ แล้วสังเกตว่าส่วนไหนยิ่งดึงให้ตัวเองอยากเข้าไปเกี่ยวข้องมากขึ้น", en: "Continue exploring or interacting with it and notice which parts increasingly pull me toward further involvement." }),
    preferenceA: "I", preferenceB: "E"
  }),
  Object.freeze({
    id: "EI-P2", dimension: "EI", channel: "processing", stage: "adaptive", context: "processing",
    prompt: Object.freeze({ th: "ถ้ามีคนถามความคิดเห็นเกี่ยวกับเรื่องซับซ้อนที่คุณยังไม่เคยคิดมาก่อน และคุณสามารถเลือกวิธีตอบได้อย่างอิสระ แบบไหนใกล้ธรรมชาติคุณกว่า?", en: "If someone asks for your view on a complex issue you have not considered before, and you are free to choose how to respond, which approach feels more natural?" }),
    optionA: Object.freeze({ th: "ขอเวลาสั้น ๆ เพื่อสำรวจว่าตัวเองคิดอย่างไรก่อน แล้วจึงเริ่มอธิบาย", en: "Take a little time to work out what I think before beginning to explain it." }),
    optionB: Object.freeze({ th: "เริ่มอธิบายสิ่งที่กำลังคิด และปล่อยให้ความคิดเห็นของตัวเองชัดขึ้นระหว่างการพูดหรือแลกเปลี่ยน", en: "Begin expressing what I am thinking and let my view become clearer through the act of talking or exchanging ideas." }),
    preferenceA: "I", preferenceB: "E"
  }),
  Object.freeze({
    id: "EI-G2", dimension: "EI", channel: "engagement", stage: "adaptive", context: "engagement",
    prompt: Object.freeze({ th: "เมื่อคุณยังรู้สึกว่าเข้าใจเรื่องหนึ่งไม่พอ แต่สามารถเลือกวิธีสำรวจต่อได้ สิ่งไหนมักช่วยให้คุณเดินหน้าต่อได้เป็นธรรมชาติกว่า?", en: "When you feel that you do not yet understand something well enough but can choose how to continue exploring it, which approach tends to move you forward more naturally?" }),
    optionA: Object.freeze({ th: "เพิ่มการมีปฏิสัมพันธ์กับเรื่องนั้น เพื่อให้ข้อมูลหรือ feedback ใหม่ช่วยเปิดมุมที่ยังมองไม่เห็น", en: "Increase my interaction with it so that new information or feedback can reveal perspectives I have not yet seen." }),
    optionB: Object.freeze({ th: "ลด input ใหม่ลงชั่วคราว แล้วใช้สิ่งที่มีอยู่มาสร้างความเข้าใจของตัวเองให้ชัดขึ้นก่อน", en: "Temporarily reduce new input and work with what I already have until my own understanding becomes clearer." }),
    preferenceA: "E", preferenceB: "I"
  }),
  Object.freeze({
    id: "EI-R2", dimension: "EI", channel: "recentering", stage: "adaptive", context: "recentering",
    prompt: Object.freeze({ th: "หลังจากประสบการณ์หนึ่งมีผลกับความคิดหรือความรู้สึกของคุณมาก และไม่มีใครคาดหวังว่าคุณต้องพูดถึงมันทันที สิ่งไหนมักเกิดขึ้นก่อนโดยธรรมชาติ?", en: "After an experience has had a strong impact on your thoughts or feelings, and nobody expects you to talk about it immediately, what tends to happen first naturally?" }),
    optionA: Object.freeze({ th: "รู้สึกอยากทำอะไรบางอย่างกับประสบการณ์นั้นภายนอก เช่น พูดถึงมัน แสดงออก หรือเชื่อมมันกับสิ่งอื่น", en: "I feel drawn to do something with the experience outwardly—talk about it, express it, or connect it with something else." }),
    optionB: Object.freeze({ th: "อยากเก็บประสบการณ์นั้นไว้กับตัวเองสักพัก เพื่อดูว่ามันหมายถึงอะไรสำหรับตัวเองก่อน", en: "I want to keep the experience with myself for a while and understand what it means to me before bringing it outward." }),
    preferenceA: "E", preferenceB: "I"
  }),
  Object.freeze({
    id: "SN-A2", dimension: "SN", channel: "anchor", stage: "adaptive", context: "anchor",
    prompt: Object.freeze({ th: "เมื่อข้อมูลหลายชิ้นดูเหมือนยังไม่เข้ากัน สิ่งไหนมักดึงให้คุณอยากตรวจสอบต่อก่อนโดยธรรมชาติ?", en: "When several pieces of information do not seem to fit together, what naturally draws you to examine first?" }),
    optionA: Object.freeze({ th: "มีรูปแบบ ความสัมพันธ์ หรือมุมมองใดที่อาจช่วยอธิบายว่าทำไมข้อมูลเหล่านั้นจึงดูไม่สอดคล้องกัน", en: "Whether there is a pattern, relationship, or perspective that could explain why the pieces appear inconsistent." }),
    optionB: Object.freeze({ th: "ข้อมูลแต่ละส่วนเกิดขึ้นหรือถูกสังเกตอย่างไร และมีรายละเอียดหรือเงื่อนไขใดที่ยังไม่ชัดเจน", en: "How each piece arose or was observed, and whether any details or conditions are still unclear." }),
    preferenceA: "N", preferenceB: "S"
  }),
  Object.freeze({
    id: "SN-S2", dimension: "SN", channel: "structure", stage: "adaptive", context: "structure",
    prompt: Object.freeze({ th: "หากคุณเข้ามารับฟังคำอธิบายเรื่องหนึ่งตอนกลางทางและยังจับต้นชนปลายไม่ถูก สิ่งไหนมักช่วยให้คุณตั้งหลักได้ง่ายกว่าก่อน?", en: "If you join an explanation midway through and cannot yet make sense of it, what tends to help you get oriented first?" }),
    optionA: Object.freeze({ th: "รู้ว่าตอนนี้กำลังพูดถึงอะไร และมีข้อมูล เหตุการณ์ หรือขั้นตอนใดเกิดขึ้นมาก่อนหน้านี้", en: "Knowing what is being discussed at this point and what information, events, or steps came before it." }),
    optionB: Object.freeze({ th: "รู้ว่าเรื่องทั้งหมดกำลังพยายามอธิบายอะไร และส่วนที่กำลังฟังอยู่เชื่อมกับภาพหรือแนวคิดหลักอย่างไร", en: "Knowing what the explanation is ultimately trying to show and how the current part connects to the larger idea or frame." }),
    preferenceA: "S", preferenceB: "N"
  }),
  Object.freeze({
    id: "SN-X2", dimension: "SN", channel: "extension", stage: "adaptive", context: "extension",
    prompt: Object.freeze({ th: "เมื่อคุณเข้าใจข้อเท็จจริงหลักของเรื่องหนึ่งพอสมควรแล้ว และยังมีเวลาสำรวจต่อ ความสนใจของคุณมักเคลื่อนไปทางไหนเป็นธรรมชาติกว่า?", en: "Once you have a reasonable grasp of the main facts of something and still have time to explore further, where does your attention tend to move more naturally?" }),
    optionA: Object.freeze({ th: "เรื่องนี้อาจเชื่อมกับอะไรอีก มีนัยหรือความเป็นไปได้ใดที่ข้อมูลปัจจุบันอาจเปิดให้สำรวจต่อ", en: "Toward what else it might connect to, and what implications or possibilities the current information may open up." }),
    optionB: Object.freeze({ th: "ยังมีรายละเอียด เงื่อนไข หรือแง่มุมของสิ่งที่เกิดขึ้นจริงส่วนใดที่ควรเข้าใจให้ครบหรือชัดขึ้นอีก", en: "Toward which details, conditions, or aspects of what is actually happening could still be understood more fully or clearly." }),
    preferenceA: "N", preferenceB: "S"
  }),
  Object.freeze({
    id: "SN-G2", dimension: "SN", channel: "grounding", stage: "adaptive", context: "grounding",
    prompt: Object.freeze({ th: "หลังจากได้คำอธิบายเกี่ยวกับแนวคิดหนึ่งแล้ว หากคุณยังอยากทำให้ความเข้าใจของตัวเองมั่นคงขึ้นอีก สิ่งไหนมักรู้สึกเป็นขั้นต่อไปที่เป็นธรรมชาติกว่า?", en: "After receiving an explanation of an idea, if you want to make your understanding feel more settled, which next step tends to feel more natural?" }),
    optionA: Object.freeze({ th: "ดูว่าแนวคิดนั้นปรากฏในตัวอย่าง สถานการณ์ หรือสิ่งที่สังเกตได้จริงในรูปแบบใด", en: "Look at how the idea appears in examples, situations, or things that can actually be observed." }),
    optionB: Object.freeze({ th: "เชื่อมแนวคิดนั้นเข้ากับหลักการ รูปแบบ หรือแนวคิดอื่น เพื่อเห็นว่ามันอยู่ตรงไหนในภาพที่กว้างขึ้น", en: "Connect the idea with principles, patterns, or other concepts to see where it fits within a larger picture." }),
    preferenceA: "S", preferenceB: "N"
  }),
  Object.freeze({
    id: "TF-A2", dimension: "TF", channel: "anchor", stage: "adaptive", context: "anchor",
    prompt: Object.freeze({ th: "เมื่อมีคำแนะนำสองทางที่ต่างก็ดูสมเหตุสมผล แต่คุณยังต้องเลือกทางหนึ่ง สิ่งไหนมักช่วยให้คุณแยกสองทางนั้นออกจากกันก่อนโดยธรรมชาติ?", en: "When two recommendations both seem reasonable but you still need to choose one, what more naturally helps you distinguish between them?" }),
    optionA: Object.freeze({ th: "ดูว่าทางไหนสอดคล้องกับสิ่งที่สำคัญในบริบทนี้มากกว่า รวมถึงผลที่แต่ละทางมีต่อผู้หรือสิ่งที่เกี่ยวข้อง", en: "Which one better fits what matters in this context, including the consequences for what or who is involved." }),
    optionB: Object.freeze({ th: "ดูว่าเกณฑ์ใดช่วยแยกความแตกต่างของสองทางเลือกได้ชัด และสามารถใช้กับทั้งสองทางได้อย่างสม่ำเสมอ", en: "Which criterion most clearly distinguishes the options while being applied consistently to both." }),
    preferenceA: "F", preferenceB: "T"
  }),
  Object.freeze({
    id: "TF-C2", dimension: "TF", channel: "coherence", stage: "adaptive", context: "coherence",
    prompt: Object.freeze({ th: "หากคุณตัดสินใจไปทางหนึ่งแล้ว แต่ภายหลังพบกรณีใหม่ที่ทำให้เริ่มสงสัยในคำตัดสินเดิม อะไรมักทำให้คุณคิดว่าควรทบทวนมันจริง ๆ?", en: "If you have made a decision but later encounter a new case that makes you question it, what more naturally signals that the decision truly needs reconsideration?" }),
    optionA: Object.freeze({ th: "กรณีใหม่นั้นเผยให้เห็นว่าเกณฑ์หรือเหตุผลเดิมมีความไม่สอดคล้อง หรือมีข้อจำกัดที่ก่อนหน้านี้ยังไม่เห็น", en: "The new case reveals an inconsistency or limitation in the criteria or reasoning that was not apparent before." }),
    optionB: Object.freeze({ th: "กรณีใหม่นั้นเผยให้เห็นคุณค่า บริบท หรือผลกระทบสำคัญที่คำตัดสินเดิมยังไม่ได้ให้น้ำหนักเพียงพอ", en: "The new case reveals an important value, context, or consequence that the original decision did not give enough weight." }),
    preferenceA: "T", preferenceB: "F"
  }),
  Object.freeze({
    id: "TF-X2", dimension: "TF", channel: "tradeoff", stage: "adaptive", context: "tradeoff",
    prompt: Object.freeze({ th: "เมื่อสองสิ่งที่คุณให้ความสำคัญพาไปคนละทาง และไม่สามารถรักษาทั้งสองอย่างได้เต็มที่ อะไรมักช่วยให้คุณจัดลำดับความสำคัญได้เป็นธรรมชาติกว่า?", en: "When two things you care about point in different directions and you cannot fully preserve both, what more naturally helps you set a priority?" }),
    optionA: Object.freeze({ th: "พิจารณาว่าในสถานการณ์นี้ สิ่งใดมีความหมายหรือมีผลกระทบมากกว่าจนควรได้รับความสำคัญก่อน", en: "Which consideration has greater meaning or impact in this particular context and therefore deserves priority." }),
    optionB: Object.freeze({ th: "พิจารณาว่าหลักหรือเกณฑ์ใดควรใช้กำหนดลำดับความสำคัญระหว่างสิ่งที่กำลังเปรียบเทียบ", en: "Which principle or criterion should determine the priority between the competing considerations." }),
    preferenceA: "F", preferenceB: "T"
  }),
  Object.freeze({
    id: "TF-K2", dimension: "TF", channel: "context", stage: "adaptive", context: "context",
    prompt: Object.freeze({ th: "เมื่อเจอกรณีใหม่ที่คล้ายกับกรณีที่คุณเคยประเมินมาก่อน คุณมักตรวจอะไรเป็นอันดับแรกเพื่อดูว่าข้อสรุปเดิมยังเหมาะกับกรณีใหม่นี้หรือไม่?", en: "When you encounter a new case similar to one you have evaluated before, what do you more naturally check first to see whether the earlier conclusion still fits?" }),
    optionA: Object.freeze({ th: "ตรวจว่าเกณฑ์และเหตุผลเดิมยังใช้กับกรณีใหม่นี้ได้เหมือนเดิมหรือมีความแตกต่างที่เกี่ยวข้องกับเกณฑ์นั้นโดยตรง", en: "Whether the same criteria and reasoning still apply, or whether there is a difference directly relevant to those criteria." }),
    optionB: Object.freeze({ th: "ตรวจว่าคุณค่า บริบท และผลกระทบของกรณีใหม่นี้ยังใกล้เคียงเดิมหรือมีสิ่งสำคัญที่ทำให้ข้อสรุปควรต่างออกไป", en: "Whether the values, context, and consequences are still comparable, or whether something important makes a different conclusion more appropriate." }),
    preferenceA: "T", preferenceB: "F"
  }),
  Object.freeze({
    id: "JP-C2", dimension: "JP", channel: "closure", stage: "adaptive", context: "closure",
    prompt: Object.freeze({ th: "เมื่อทางเลือกหนึ่งดูเหมาะพอที่จะเดินหน้าต่อได้แล้ว แต่ทางเลือกอื่นยังไม่ได้หมดความเป็นไปได้ สิ่งไหนมักเกิดขึ้นต่อโดยธรรมชาติของคุณมากกว่า?", en: "When one option seems workable enough to move forward with but other options are still possible, what tends to happen next more naturally for you?" }),
    optionA: Object.freeze({ th: "เดินหน้ากับทางที่นำอยู่โดยยังถือว่าทางเลือกอื่นกลับมาใช้ได้ หากสิ่งที่เกิดขึ้นต่อไปทำให้ควรเปลี่ยน", en: "Move forward with the leading option while keeping the others available if later developments give me reason to change." }),
    optionB: Object.freeze({ th: "ให้ทางที่นำอยู่กลายเป็นทิศทางปัจจุบันที่ค่อนข้างตกลงแล้ว และจัดสิ่งที่จะทำต่อรอบทิศทางนั้น", en: "Treat the leading option as the current settled direction and organize what comes next around it." }),
    preferenceA: "P", preferenceB: "J"
  }),
  Object.freeze({
    id: "JP-S2", dimension: "JP", channel: "structure", stage: "adaptive", context: "structure",
    prompt: Object.freeze({ th: "เมื่อเป้าหมายชัดแล้ว แต่ยังมีหลายวิธีที่จะไปถึงเป้าหมายนั้น แบบไหนมักเป็นวิธีจัดกระบวนการที่รู้สึกเป็นธรรมชาติกว่า?", en: "When the goal is clear but there are several possible ways to reach it, which way of organizing the process tends to feel more natural?" }),
    optionA: Object.freeze({ th: "วางกรอบหรือลำดับหลักสำหรับช่วงต่อไปไว้ก่อน แล้วปรับเมื่อสถานการณ์ทำให้กรอบเดิมไม่เหมาะอีกต่อไป", en: "Establish a working structure or main sequence for the next stage, then revise it when circumstances make the existing structure less suitable." }),
    optionB: Object.freeze({ th: "กำหนดสิ่งที่จำเป็นสำหรับช่วงปัจจุบันก่อน แล้วปล่อยให้ลำดับหรือวิธีส่วนที่เหลือค่อย ๆ ก่อตัวตามการดำเนินงาน", en: "Define what is needed for the current stage and let the remaining sequence or method take shape as the work develops." }),
    preferenceA: "J", preferenceB: "P"
  }),
  Object.freeze({
    id: "JP-O2", dimension: "JP", channel: "options", stage: "adaptive", context: "options",
    prompt: Object.freeze({ th: "เมื่อทางเลือกหนึ่งเริ่มดูเหมาะกว่าทางอื่นเล็กน้อย แต่ยังไม่มีความจำเป็นต้องปิดทางเลือกอื่น สิ่งไหนมักใกล้ธรรมชาติคุณกว่า?", en: "When one option begins to look somewhat better than the others but there is still no need to close the alternatives, which approach feels more natural?" }),
    optionA: Object.freeze({ th: "ใช้ทางเลือกที่นำอยู่ได้ แต่ยังถือว่าทางเลือกอื่นเป็นเส้นทางที่พร้อมกลับมาพิจารณาได้จริง", en: "Use the leading option while keeping the other alternatives as genuinely available routes to reconsider." }),
    optionB: Object.freeze({ th: "ให้ทางเลือกที่นำอยู่เป็นทิศทางหลัก และถือทางอื่นเป็นทางสำรองจนกว่าจะมีสิ่งที่ทำให้ควรเปิดการตัดสินใจใหม่", en: "Make the leading option the main direction and treat the others as backups unless something arises that makes reopening the decision useful." }),
    preferenceA: "P", preferenceB: "J"
  }),
  Object.freeze({
    id: "JP-R2", dimension: "JP", channel: "reorientation", stage: "adaptive", context: "reorientation",
    prompt: Object.freeze({ th: "หลังจากการเปลี่ยนแปลงทำให้ทิศทางเดิมใช้ต่อไม่ได้ และลักษณะพื้นฐานของสถานการณ์ใหม่เริ่มชัดแล้ว สิ่งไหนมักเป็นขั้นต่อไปที่เป็นธรรมชาติของคุณมากกว่า?", en: "After a change makes the previous direction unusable and the basic shape of the new situation has become clearer, what tends to be your more natural next step?" }),
    optionA: Object.freeze({ th: "กำหนดทิศทางหรือกรอบปัจจุบันขึ้นใหม่ เพื่อให้สิ่งที่จะทำต่อมีจุดอ้างอิงร่วมกัน", en: "Re-establish a current direction or working framework so what comes next has a shared reference point." }),
    optionB: Object.freeze({ th: "เดินหน้าภายใต้กรอบที่ยังเปิดไว้พอสมควร เพื่อให้สิ่งที่เกิดขึ้นต่อไปยังเปลี่ยนวิธีดำเนินงานได้โดยไม่ต้องรื้อทิศทางที่ตกลงไว้มากนัก", en: "Move forward within a relatively open framework so later developments can still reshape the approach without having to undo much that has already been settled." }),
    preferenceA: "J", preferenceB: "P"
  })
]);
