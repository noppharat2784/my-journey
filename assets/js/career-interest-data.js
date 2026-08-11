(function() {
  "use strict";

  function deepFreeze(value) {
    if (!value || typeof value !== "object" || Object.isFrozen(value)) return value;
    Object.getOwnPropertyNames(value).forEach((key) => deepFreeze(value[key]));
    return Object.freeze(value);
  }

  function text(th, en) {
    return { th, en };
  }

  const domains = {
    R: { code: "R", name: text("Realistic", "Realistic"), description: text("ลงมือทำ อุปกรณ์ ระบบกายภาพ การติดตั้ง และสภาพแวดล้อมจริง", "Hands-on Work & Physical Systems") },
    I: { code: "I", name: text("Investigative", "Investigative"), description: text("ค้นคว้า วิเคราะห์ ทดลอง ตรวจหลักฐาน และทำความเข้าใจสาเหตุ", "Research, Analysis & Understanding") },
    A: { code: "A", name: text("Artistic", "Artistic"), description: text("สร้าง ออกแบบ ถ่ายทอดแนวคิด และสำรวจคำตอบแบบเปิด", "Create, Design & Express") },
    S: { code: "S", name: text("Social", "Social"), description: text("สอน สนับสนุน ดูแล พัฒนา และตอบสนองความต้องการของผู้คน", "Teach, Support & Develop") },
    E: { code: "E", name: text("Enterprising", "Enterprising"), description: text("ริเริ่ม โน้มน้าว เจรจา ประสาน และผลักดันแนวคิดให้เกิดขึ้น", "Initiate, Influence & Mobilize") },
    C: { code: "C", name: text("Conventional", "Conventional"), description: text("จัดระบบ ตรวจความถูกต้อง ดูแลขั้นตอน ตาราง และข้อมูลที่มีโครงสร้าง", "Organize, Verify & Maintain") }
  };

  const responseScale = [
    { value: 1, label: text("ไม่อยากทำเลย", "Strongly Dislike") },
    { value: 2, label: text("ไม่ค่อยอยากทำ", "Dislike") },
    { value: 3, label: text("ไม่แน่ใจ / เฉย ๆ", "Unsure / Neutral") },
    { value: 4, label: text("อยากทำ", "Like") },
    { value: 5, label: text("อยากทำมาก", "Strongly Like") }
  ];

  const questions = [
    { id: "CI-R1", domain: "R", channel: "build-make", prompt: text("ประกอบหรือสร้างสิ่งของ อุปกรณ์ หรือชิ้นงานจากวัสดุหรือส่วนประกอบต่าง ๆ ให้ใช้งานได้จริง", "Build or assemble a practical object, device, or product from materials or components.") },
    { id: "CI-I1", domain: "I", channel: "research", prompt: text("ค้นคว้าข้อมูลจากหลายแหล่งเพื่อทำความเข้าใจคำถามที่ยังไม่มีคำตอบชัดเจน", "Research information from multiple sources to understand a question that does not yet have an obvious answer.") },
    { id: "CI-A1", domain: "A", channel: "visual-creation", prompt: text("ออกแบบภาพ เลย์เอาต์ หรือองค์ประกอบเชิงภาพเพื่อสื่อสารแนวคิดหรือข้อมูล", "Design visuals, layouts, or visual elements to communicate an idea or information.") },
    { id: "CI-S1", domain: "S", channel: "teach-explain", prompt: text("อธิบายเรื่องที่ซับซ้อนให้คนอื่นเข้าใจได้ง่ายขึ้นทีละขั้น", "Explain a complex topic step by step so another person can understand it more easily.") },
    { id: "CI-E1", domain: "E", channel: "persuade-influence", prompt: text("นำเสนอแนวคิดและเหตุผลเพื่อชักชวนให้คนอื่นสนับสนุนแนวทางหรือข้อเสนอหนึ่ง", "Present an idea and reasons to persuade others to support a proposal or course of action.") },
    { id: "CI-C1", domain: "C", channel: "organize-information", prompt: text("จัดหมวดหมู่เอกสาร ข้อมูล หรือรายการจำนวนมากให้ค้นหาและนำกลับมาใช้งานได้ง่าย", "Organize a large set of records, data, or documents so they are easy to find and use.") },
    { id: "CI-R2", domain: "R", channel: "tools-equipment", prompt: text("ใช้เครื่องมือ เครื่องจักร หรืออุปกรณ์เพื่อทำงานที่ต้องลงมือปฏิบัติจริง", "Use tools, machinery, or equipment to carry out a hands-on task.") },
    { id: "CI-I2", domain: "I", channel: "evidence-analysis", prompt: text("วิเคราะห์ข้อมูล หลักฐาน หรือผลการวัดเพื่อค้นหารูปแบบและทำความเข้าใจสิ่งที่เกิดขึ้น", "Analyze data, evidence, or measurements to identify patterns and understand what is happening.") },
    { id: "CI-A2", domain: "A", channel: "writing-expression", prompt: text("เขียนเรื่อง บทความ สคริปต์ หรือข้อความโดยเลือกสไตล์ น้ำเสียง และวิธีเล่าเรื่องด้วยตนเอง", "Write a story, article, script, or message while choosing your own style, tone, and way of presenting it.") },
    { id: "CI-S2", domain: "S", channel: "help-support", prompt: text("ช่วยใครบางคนทำความเข้าใจปัญหาที่เขากำลังเผชิญ และค้นหาทางเลือกหรือทรัพยากรที่อาจช่วยได้", "Help someone understand a problem they are facing and identify options or resources that may help.") },
    { id: "CI-E2", domain: "E", channel: "initiate", prompt: text("เริ่มต้นโครงการหรือกิจกรรมใหม่ กำหนดเป้าหมาย และผลักดันให้เริ่มลงมือจริง", "Start a new project or initiative, define a goal, and move it toward action.") },
    { id: "CI-C2", domain: "C", channel: "accuracy-checking", prompt: text("ตรวจข้อมูลหรือเอกสารอย่างเป็นระบบเพื่อค้นหาความผิดพลาด ความไม่ครบถ้วน หรือความไม่สอดคล้อง", "Systematically check data or documents for errors, missing information, or inconsistencies.") },
    { id: "CI-R3", domain: "R", channel: "physical-troubleshooting", prompt: text("ตรวจหาและแก้ปัญหาเมื่ออุปกรณ์หรือระบบทางกายภาพทำงานผิดปกติ", "Find and fix problems when equipment or a physical system is not working properly.") },
    { id: "CI-I3", domain: "I", channel: "experiment", prompt: text("ออกแบบและทดลองวิธีต่าง ๆ เพื่อดูว่าปัจจัยใดมีผลต่อผลลัพธ์", "Design and run tests to explore which factors affect an outcome.") },
    { id: "CI-A3", domain: "A", channel: "media-performance", prompt: text("สร้างสื่อ เสียง วิดีโอ การแสดง หรือผลงานรูปแบบอื่นเพื่อถ่ายทอดอารมณ์ แนวคิด หรือประสบการณ์", "Create media, audio, video, performance, or another form of work to express an idea, mood, or experience.") },
    { id: "CI-S3", domain: "S", channel: "coach-development", prompt: text("ติดตามความก้าวหน้าของใครบางคนและให้คำแนะนำเพื่อช่วยให้เขาพัฒนาทักษะ", "Follow someone's progress and provide guidance to help them develop a skill.") },
    { id: "CI-E3", domain: "E", channel: "negotiate", prompt: text("เจรจาเงื่อนไขหรือหาข้อตกลงเมื่อแต่ละฝ่ายมีความต้องการหรือข้อจำกัดต่างกัน", "Negotiate terms or work toward an agreement when different sides have different needs or constraints.") },
    { id: "CI-C3", domain: "C", channel: "structured-process", prompt: text("ทำงานตามขั้นตอนที่กำหนดไว้ และตรวจสอบว่าแต่ละขั้นตอนที่จำเป็นถูกดำเนินการครบ", "Follow a defined process and verify that each required step has been completed.") },
    { id: "CI-R4", domain: "R", channel: "field-onsite", prompt: text("ไปยังสถานที่จริงเพื่อสำรวจ ตรวจสภาพ เก็บข้อมูล หรือทำงานกับสิ่งที่อยู่ในพื้นที่นั้นโดยตรง", "Go on-site to inspect conditions, collect information, or work directly with things in the physical environment.") },
    { id: "CI-I4", domain: "I", channel: "diagnose-causes", prompt: text("แยกสาเหตุที่เป็นไปได้ของปัญหา แล้วตรวจทีละข้อว่าอะไรอาจเป็นต้นเหตุจริง", "Break a problem into possible causes and investigate which one may actually be responsible.") },
    { id: "CI-A4", domain: "A", channel: "original-concepts", prompt: text("คิดแนวคิดหรือรูปแบบใหม่สำหรับชิ้นงาน ผลิตภัณฑ์ แคมเปญ หรือประสบการณ์บางอย่าง", "Develop an original concept for a piece of work, product, campaign, or experience.") },
    { id: "CI-S4", domain: "S", channel: "care-service", prompt: text("ให้การดูแลหรือบริการแก่ผู้ที่ต้องการความช่วยเหลือ โดยปรับสิ่งที่ทำให้เหมาะกับความต้องการของแต่ละคน", "Provide care or service to someone who needs support, adapting what you do to their needs.") },
    { id: "CI-E4", domain: "E", channel: "lead-coordinate", prompt: text("ประสานคนหลายคน แบ่งความรับผิดชอบ และช่วยตัดสินใจเพื่อให้งานหรือโครงการเดินหน้าต่อ", "Coordinate several people, distribute responsibilities, and help make decisions that keep a project moving forward.") },
    { id: "CI-C4", domain: "C", channel: "schedule-details", prompt: text("จัดตาราง เวลา รายการงาน และรายละเอียดหลายอย่างให้ไม่ชนกันหรือหลุดตก", "Coordinate schedules, tasks, and multiple details so they do not conflict or get missed.") },
    { id: "CI-R5", domain: "R", channel: "setup-installation", prompt: text("ติดตั้ง เชื่อมต่อ หรือปรับตั้งอุปกรณ์และส่วนประกอบต่าง ๆ ให้ระบบพร้อมใช้งาน", "Install, connect, or configure equipment and components so a system is ready to use.") },
    { id: "CI-I5", domain: "I", channel: "understand-mechanisms", prompt: text("ศึกษาว่าระบบ กระบวนการ หรือปรากฏการณ์หนึ่งทำงานอย่างไรและเพราะเหตุใดจึงเป็นเช่นนั้น", "Study how a system, process, or phenomenon works and why it behaves the way it does.") },
    { id: "CI-A5", domain: "A", channel: "open-ended-creation", prompt: text("แก้โจทย์ที่ไม่มีคำตอบเพียงแบบเดียว โดยทดลองแนวทาง รูปแบบ หรือวิธีนำเสนอหลายแบบ", "Work on an open-ended problem by exploring different approaches, forms, or ways of presenting a solution.") },
    { id: "CI-S5", domain: "S", channel: "community-needs", prompt: text("ร่วมวางแผนกิจกรรมหรือบริการเพื่อช่วยตอบโจทย์ปัญหาหรือความต้องการของกลุ่มคนหรือชุมชน", "Help plan an activity or service that responds to the needs or challenges of a group or community.") },
    { id: "CI-E5", domain: "E", channel: "opportunity-resources", prompt: text("มองหาโอกาสใหม่ แล้วรวบรวมคน งบประมาณ หรือทรัพยากรที่จำเป็นเพื่อทำให้แนวคิดเกิดขึ้นจริง", "Identify an opportunity and bring together the people, budget, or resources needed to make an idea happen.") },
    { id: "CI-C5", domain: "C", channel: "maintain-records-systems", prompt: text("อัปเดตและดูแลข้อมูลในระบบ เช่น รายการธุรกรรม สต็อก เอกสาร หรือฐานข้อมูล ให้เป็นปัจจุบันและใช้งานต่อได้", "Update and maintain structured records such as transactions, inventory, documents, or database information so they remain current and usable.") }
  ];

  window.MBTICompassCareerInterestData = deepFreeze({
    meta: {
      version: "career-interest-bank-v1",
      itemCount: 30,
      itemsPerDomain: 5,
      responseMin: 1,
      responseMax: 5,
      adaptive: false,
      reverseScoring: false,
      officialOnetInterestProfiler: false
    },
    domainOrder: ["R", "I", "A", "S", "E", "C"],
    domains,
    responseScale,
    questions
  });
})();
