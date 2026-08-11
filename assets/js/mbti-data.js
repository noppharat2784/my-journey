const mbtiPreferenceNames = Object.freeze({
  I: "Introversion",
  E: "Extraversion",
  N: "Intuition",
  S: "Sensing",
  T: "Thinking",
  F: "Feeling",
  J: "Judging",
  P: "Perceiving"
});

const mbtiGroupGuidance = Object.freeze({
  Analysts: {
    relationships: "ในความสัมพันธ์ กลุ่มนี้อาจเชื่อมต่อกับผู้อื่นผ่านการแลกเปลี่ยนแนวคิด การแก้ปัญหาร่วมกัน และการเคารพพื้นที่ส่วนตัว การบอกความรู้สึกและความต้องการให้ชัดช่วยลดการตีความจากความเงียบหรือความตรงไปตรงมา",
    growth: "การเติบโตอาจเริ่มจากการสื่อสารกระบวนการคิดให้ผู้อื่นตามได้ รับฟังข้อมูลด้านความรู้สึก และยอมให้แผนปรับเปลี่ยนเมื่อบริบทจริงแตกต่างจากสมมติฐาน"
  },
  Diplomats: {
    relationships: "ในความสัมพันธ์ กลุ่มนี้อาจให้ความสำคัญกับความจริงใจ ความหมาย และการรับฟังมุมมองของกันและกัน การรักษาขอบเขตของตนเองควบคู่กับความใส่ใจผู้อื่นช่วยให้ความสัมพันธ์สมดุลขึ้น",
    growth: "การเติบโตอาจเริ่มจากการกำหนดขอบเขต แยกความต้องการของตนออกจากความคาดหวังของผู้อื่น และใช้ข้อมูลเชิงข้อเท็จจริงประกอบการตัดสินใจที่มีความหมาย"
  },
  Sentinels: {
    relationships: "ในความสัมพันธ์ กลุ่มนี้อาจแสดงความใส่ใจผ่านความสม่ำเสมอ ความรับผิดชอบ และการช่วยเหลือที่จับต้องได้ การเปิดรับวิธีแสดงความห่วงใยที่ต่างออกไปช่วยให้เข้าใจกันได้กว้างขึ้น",
    growth: "การเติบโตอาจเริ่มจากการทดลองแนวทางใหม่ทีละขั้น เปิดพื้นที่ให้ความไม่แน่นอน และสื่อสารความต้องการของตนก่อนที่ภาระหรือความกังวลจะสะสม"
  },
  Explorers: {
    relationships: "ในความสัมพันธ์ กลุ่มนี้อาจสร้างความใกล้ชิดผ่านประสบการณ์ร่วม การลงมือช่วยเหลือ และการอยู่กับปัจจุบัน การพูดคุยเรื่องความคาดหวังและแผนระยะยาวอย่างยืดหยุ่นช่วยให้ทั้งสองฝ่ายเข้าใจตรงกัน",
    growth: "การเติบโตอาจเริ่มจากการเชื่อมการตัดสินใจปัจจุบันกับผลระยะยาว สร้างระบบติดตามที่เรียบง่าย และแบ่งปันเหตุผลหรือแผนให้ผู้ร่วมงานเห็นภาพเดียวกัน"
  }
});

function createMbtiType(data) {
  const guidance = mbtiGroupGuidance[data.group];
  return Object.freeze({
    ...data,
    letters: Object.freeze(data.code.split("").map((letter) => mbtiPreferenceNames[letter])),
    traits: Object.freeze(data.strengths.slice(0, 3)),
    relationships: guidance.relationships,
    growth: guidance.growth
  });
}

const mbtiTypesThai = Object.freeze({
  INTJ: createMbtiType({
    code: "INTJ",
    title: "The Architect",
    group: "Analysts",
    image: "assets/img/types/intj.png",
    tagline: "นักคิดเชิงระบบที่มักให้ความสำคัญกับกลยุทธ์ การวางแผน และการพัฒนาแนวทางระยะยาว",
    overview: "ผู้ที่มีแนวโน้มแบบ INTJ มักชอบทำความเข้าใจภาพรวมและมองหาความเชื่อมโยงของข้อมูล ก่อนพัฒนาเป็นแผนหรือระบบที่ชัดเจน พวกเขาอาจให้คุณค่ากับความเป็นอิสระทางความคิดและพื้นที่สำหรับไตร่ตรอง ทั้งนี้แต่ละคนยังมีประสบการณ์ ทักษะ และวิธีแสดงออกที่แตกต่างกัน",
    strengths: [
      "มองเห็นโครงสร้างและความเชื่อมโยงของปัญหาที่ซับซ้อน",
      "วางแผนระยะยาวและประเมินทางเลือกอย่างเป็นระบบ",
      "เรียนรู้ด้วยตนเองและพัฒนาแนวคิดให้ลึกขึ้นได้ดี"
    ],
    challenges: [
      "อาจใช้เวลาวิเคราะห์มากจนสื่อสารข้อสรุปช้ากว่าที่ตั้งใจ",
      "อาจมองข้ามความรู้สึกหรือบริบทที่ไม่ได้แสดงออกอย่างชัดเจน",
      "อาจคาดหวังมาตรฐานสูงจากตนเองและผู้อื่น"
    ],
    communication: "อาจสื่อสารได้สะดวกขึ้นเมื่อประเด็นชัดเจน มีเหตุผลรองรับ และเปิดพื้นที่ให้แลกเปลี่ยนแนวคิด การบอกบริบทและผลลัพธ์ที่ต้องการล่วงหน้าอาจช่วยให้การสนทนาราบรื่นขึ้น",
    studyWork: "บางคนอาจรู้สึกมีส่วนร่วมกับงานที่ได้แก้ปัญหา วางระบบ หรือพัฒนากลยุทธ์ โดยเฉพาะเมื่อมีอิสระในการจัดลำดับวิธีทำงาน การมีจุดตรวจสอบร่วมกับทีมอาจช่วยให้แนวคิดสอดคล้องกับความต้องการจริง"
  }),
  INTP: createMbtiType({
    code: "INTP",
    title: "The Logician",
    group: "Analysts",
    image: "assets/img/types/intp.png",
    tagline: "ผู้สำรวจแนวคิดที่มักสนใจหลักการ ความเป็นไปได้ และเหตุผลเบื้องหลังสิ่งต่าง ๆ",
    overview: "ผู้ที่มีแนวโน้มแบบ INTP มักสนุกกับการตั้งคำถาม วิเคราะห์หลักการ และทดลองมองปัญหาจากหลายมุม พวกเขาอาจต้องการเวลาเงียบ ๆ เพื่อเรียบเรียงความคิดก่อนแบ่งปันข้อสรุป และไม่ได้หมายความว่าทุกคนจะชอบหัวข้อหรือวิธีทำงานแบบเดียวกัน",
    strengths: [
      "วิเคราะห์แนวคิดและตรวจสอบสมมติฐานอย่างละเอียด",
      "เปิดรับความเป็นไปได้และวิธีแก้ปัญหาที่หลากหลาย",
      "เชื่อมโยงข้อมูลเพื่อสร้างคำอธิบายหรือกรอบคิดใหม่"
    ],
    challenges: [
      "อาจสนใจการสำรวจมากกว่าการปิดงานตามกำหนด",
      "อาจอธิบายความคิดที่ซับซ้อนโดยไม่ได้ให้บริบทเพียงพอ",
      "อาจรู้สึกติดขัดกับขั้นตอนที่ตายตัวหรือรายละเอียดเชิงธุรการ"
    ],
    communication: "มักชอบการสนทนาที่เปิดให้ตั้งคำถามและทดสอบเหตุผล คำถามที่เฉพาะเจาะจงและเวลาให้คิดก่อนตอบมักช่วยให้สื่อสารได้เต็มที่มากขึ้น",
    studyWork: "บางคนอาจรู้สึกมีส่วนร่วมกับงานวิจัย การวิเคราะห์ การออกแบบระบบ หรือการเรียนรู้ที่เปิดให้ทดลอง การแบ่งแนวคิดใหญ่เป็นงานย่อยและกำหนดจุดส่งมอบอาจช่วยให้ความคิดกลายเป็นผลลัพธ์"
  }),
  ENTJ: createMbtiType({
    code: "ENTJ",
    title: "The Commander",
    group: "Analysts",
    image: "assets/img/types/entj.png",
    tagline: "ผู้จัดทิศทางที่มักให้ความสำคัญกับเป้าหมาย ประสิทธิภาพ และการตัดสินใจอย่างมีเหตุผล",
    overview: "ผู้ที่มีแนวโน้มแบบ ENTJ มักมองหาโครงสร้างที่ช่วยให้กลุ่มเดินหน้าและพร้อมตัดสินใจเมื่อมีข้อมูลเพียงพอ พวกเขาอาจแสดงออกอย่างตรงไปตรงมาและสนใจผลลัพธ์ แต่รูปแบบความเป็นผู้นำและความมั่นใจของแต่ละคนย่อมแตกต่างกัน",
    strengths: [
      "กำหนดเป้าหมายและจัดลำดับทรัพยากรเพื่อให้เกิดความคืบหน้า",
      "ตัดสินใจบนข้อมูลและภาพรวมของสถานการณ์",
      "กระตุ้นให้ทีมมองเห็นโอกาสในการพัฒนาระบบ"
    ],
    challenges: [
      "ความตรงไปตรงมาอาจถูกตีความว่าเร่งรัดหรือไม่รับฟัง",
      "อาจให้ความสำคัญกับผลลัพธ์มากกว่าจังหวะการปรับตัวของทีม",
      "อาจรับภาระหรือควบคุมรายละเอียดมากเกินความจำเป็น"
    ],
    communication: "มักตอบสนองได้ดีกับข้อมูลที่กระชับ เป้าหมายชัด และข้อเสนอที่มีเหตุผล การระบุผลกระทบต่อคนและบริบทควบคู่กับผลลัพธ์ช่วยให้ตัดสินใจได้รอบด้านขึ้น",
    studyWork: "บางคนอาจรู้สึกมีส่วนร่วมกับสภาพแวดล้อมที่มีเป้าหมายท้าทาย ได้วางกลยุทธ์ และประสานคนหรือทรัพยากร การเว้นพื้นที่ให้ผู้อื่นเสนอทางเลือกอาจช่วยเพิ่มคุณภาพของแผนและความร่วมมือ"
  }),
  ENTP: createMbtiType({
    code: "ENTP",
    title: "The Debater",
    group: "Analysts",
    image: "assets/img/types/entp.png",
    tagline: "นักสำรวจความเป็นไปได้ที่มักชอบตั้งคำถาม ทดลองแนวคิด และมองหาวิธีใหม่ ๆ",
    overview: "ผู้ที่มีแนวโน้มแบบ ENTP มักได้รับพลังจากการแลกเปลี่ยนความคิดและการท้าทายสมมติฐาน พวกเขาอาจเปลี่ยนมุมมองเมื่อพบข้อมูลใหม่และสนุกกับช่วงเริ่มต้นของการแก้ปัญหา อย่างไรก็ตามไม่ได้หมายความว่าจะชอบการโต้แย้งหรือความเสี่ยงในทุกสถานการณ์",
    strengths: [
      "สร้างทางเลือกและแนวคิดใหม่ได้รวดเร็ว",
      "มองปัญหาจากหลายมุมและทดสอบข้อจำกัดเดิม",
      "ปรับตัวกับข้อมูลหรือสถานการณ์ที่เปลี่ยนแปลงได้ดี"
    ],
    challenges: [
      "อาจเริ่มหลายแนวทางก่อนปิดงานที่สำคัญ",
      "การตั้งคำถามต่อเนื่องอาจทำให้ผู้อื่นรู้สึกว่าแนวคิดถูกปฏิเสธ",
      "อาจเบื่อขั้นตอนซ้ำ ๆ หรือรายละเอียดในช่วงดำเนินงาน"
    ],
    communication: "มักชอบบทสนทนาที่มีการแลกเปลี่ยนอย่างคล่องตัวและเปิดให้เสนอสมมติฐานใหม่ การตกลงว่าช่วงใดเป็นการระดมความคิดและช่วงใดเป็นการตัดสินใจช่วยลดความสับสน",
    studyWork: "บางคนอาจรู้สึกมีส่วนร่วมกับโครงการทดลอง นวัตกรรม การแก้ปัญหาที่ไม่ตายตัว หรือบทบาทที่ต้องเชื่อมคนและไอเดีย การมีระบบติดตามและผู้ร่วมงานที่ช่วยแปลงแนวคิดเป็นขั้นตอนอาจช่วยให้ส่งมอบได้สม่ำเสมอ"
  }),
  INFJ: createMbtiType({
    code: "INFJ",
    title: "The Advocate",
    group: "Diplomats",
    image: "assets/img/types/infj.png",
    tagline: "ผู้มองความหมายและความสัมพันธ์ที่มักสนใจการเติบโตของคนควบคู่กับภาพระยะยาว",
    overview: "ผู้ที่มีแนวโน้มแบบ INFJ มักสังเกตแบบแผนของผู้คนและให้ความสำคัญกับงานที่สอดคล้องกับคุณค่าภายใน พวกเขาอาจคิดลึกก่อนเปิดเผยความเห็นและต้องการความสัมพันธ์ที่จริงใจ แต่ไม่ได้แปลว่าจะเข้าใจทุกคนได้เสมอหรือมีวิธีแสดงความห่วงใยเหมือนกัน",
    strengths: [
      "เชื่อมโยงภาพระยะยาวกับความต้องการของผู้คน",
      "รับฟังและสังเกตบริบทที่ละเอียดอ่อน",
      "พัฒนาแนวคิดที่สอดคล้องกับคุณค่าและความหมาย"
    ],
    challenges: [
      "อาจเก็บความกังวลไว้จนเกิดความเหนื่อยล้า",
      "อาจคาดหวังความสอดคล้องกับอุดมคติมากเกินสถานการณ์จริง",
      "อาจหลีกเลี่ยงการพูดถึงความขัดแย้งที่จำเป็น"
    ],
    communication: "มักสื่อสารได้ดีในบรรยากาศที่ให้เวลาไตร่ตรองและเคารพคุณค่าของแต่ละฝ่าย การพูดอย่างตรงแต่ไม่เร่งรัด และระบุทั้งข้อเท็จจริงกับผลกระทบต่อคนจะช่วยให้เข้าใจกันมากขึ้น",
    studyWork: "บางคนอาจรู้สึกมีส่วนร่วมกับงานที่ได้พัฒนาคน สร้างความหมาย วางแนวทางระยะยาว หรือสังเคราะห์ข้อมูลเชิงคุณภาพ การกำหนดขอบเขตและเวลาพักอาจช่วยรักษาพลังงานในงานที่ต้องดูแลผู้อื่น"
  }),
  INFP: createMbtiType({
    code: "INFP",
    title: "The Mediator",
    group: "Diplomats",
    image: "assets/img/types/infp.png",
    tagline: "ผู้ให้คุณค่ากับความจริงใจที่มักสำรวจความหมาย ความเป็นไปได้ และมุมมองของแต่ละคน",
    overview: "ผู้ที่มีแนวโน้มแบบ INFP มักใช้คุณค่าภายในเป็นเข็มทิศและสนใจความเป็นไปได้ที่ช่วยให้ตนเองหรือผู้อื่นเติบโต พวกเขาอาจต้องการเวลาในการทำความเข้าใจความรู้สึกก่อนตอบสนอง และแต่ละคนมีระดับความเปิดเผยหรือความสร้างสรรค์ต่างกัน",
    strengths: [
      "รับฟังมุมมองที่หลากหลายด้วยความเปิดใจ",
      "สร้างสรรค์แนวคิดที่เชื่อมโยงกับคุณค่าและความหมาย",
      "ตระหนักถึงความเป็นเอกลักษณ์และแรงจูงใจของแต่ละคน"
    ],
    challenges: [
      "อาจลังเลเมื่อต้องเลือกระหว่างคุณค่าหลายด้าน",
      "อาจหลีกเลี่ยงข้อเสนอแนะที่รู้สึกขัดแย้งหรือแข็งเกินไป",
      "อาจจัดการกำหนดเวลาได้ยากเมื่ออยากปรับผลงานให้ตรงกับภาพในใจ"
    ],
    communication: "มักชอบการสื่อสารที่จริงใจ ให้เกียรติ และไม่ตัดสินเร็ว การอธิบายเหตุผลเบื้องหลังข้อเสนอแนะและให้เวลาเรียบเรียงคำตอบช่วยให้การสนทนามีคุณภาพ",
    studyWork: "บางคนอาจรู้สึกมีส่วนร่วมกับงานเขียน งานสร้างสรรค์ งานเพื่อสังคม หรือการเรียนที่ให้เชื่อมเนื้อหากับคุณค่า การตั้งเป้าหมายย่อยและเกณฑ์ว่าอะไรคือผลงานที่เพียงพออาจช่วยให้เดินหน้าต่อได้"
  }),
  ENFJ: createMbtiType({
    code: "ENFJ",
    title: "The Protagonist",
    group: "Diplomats",
    image: "assets/img/types/enfj.png",
    tagline: "ผู้ประสานความร่วมมือที่มักสนใจศักยภาพของคน ความสัมพันธ์ และเป้าหมายร่วมกัน",
    overview: "ผู้ที่มีแนวโน้มแบบ ENFJ มักใส่ใจบรรยากาศของกลุ่มและพยายามช่วยให้แต่ละคนมีส่วนร่วม พวกเขาอาจสื่อสารอย่างอบอุ่นและชัดเจนเมื่อเห็นเป้าหมายที่มีความหมาย ทั้งนี้ไม่ได้หมายความว่าจะเข้าสังคมเก่งหรือรับผิดชอบความรู้สึกของทุกคนเสมอไป",
    strengths: [
      "สร้างความไว้วางใจและเชื่อมคนเข้ากับเป้าหมายร่วม",
      "สังเกตความต้องการของทีมและสนับสนุนการพัฒนา",
      "สื่อสารภาพรวมให้ผู้อื่นเห็นบทบาทของตนเอง"
    ],
    challenges: [
      "อาจรับความต้องการของผู้อื่นมาเป็นภาระมากเกินไป",
      "อาจเลี่ยงการตัดสินใจที่ทำให้บางฝ่ายไม่พอใจ",
      "อาจให้เวลาตนเองพักหรือทบทวนน้อยเกินไป"
    ],
    communication: "มักสื่อสารได้ดีเมื่อเห็นทั้งเป้าหมายและผลกระทบต่อผู้เกี่ยวข้อง การให้ข้อเสนอแนะอย่างตรงไปตรงมาพร้อมยืนยันความเคารพช่วยลดการตีความว่าเป็นการปฏิเสธส่วนบุคคล",
    studyWork: "บางคนอาจรู้สึกมีส่วนร่วมกับงานประสานงาน การสอน การพัฒนาทีม หรือโครงการที่สร้างผลกระทบต่อผู้คน การกำหนดขอบเขตความรับผิดชอบและใช้ข้อมูลประกอบการตัดสินใจอาจช่วยรักษาสมดุล"
  }),
  ENFP: createMbtiType({
    code: "ENFP",
    title: "The Campaigner",
    group: "Diplomats",
    image: "assets/img/types/enfp.png",
    tagline: "ผู้เชื่อมโยงไอเดียและผู้คนที่มักมองเห็นความเป็นไปได้ใหม่และแรงบันดาลใจรอบตัว",
    overview: "ผู้ที่มีแนวโน้มแบบ ENFP มักสนใจเรื่องราวของผู้คนและพร้อมสำรวจแนวทางใหม่เมื่อเห็นความหมาย พวกเขาอาจแสดงความกระตือรือร้นผ่านการสนทนาและการริเริ่ม แต่ระดับพลังทางสังคมและความเป็นธรรมชาติของแต่ละคนไม่เหมือนกัน",
    strengths: [
      "มองเห็นโอกาสและเชื่อมโยงแนวคิดจากหลายแหล่ง",
      "สร้างบรรยากาศที่เปิดให้คนแสดงความคิดเห็น",
      "ปรับตัวและสร้างแรงขับเคลื่อนในช่วงเริ่มต้นโครงการ"
    ],
    challenges: [
      "อาจกระจายพลังไปหลายเรื่องจนลำดับความสำคัญไม่ชัด",
      "อาจรู้สึกจำกัดเมื่อมีขั้นตอนหรือกฎที่ไม่เห็นความหมาย",
      "อาจเลื่อนงานรายละเอียดที่ต้องทำอย่างต่อเนื่อง"
    ],
    communication: "มักชอบการสนทนาที่เป็นมิตร เปิดกว้าง และเชื่อมโยงกับภาพใหญ่ การสรุปข้อตกลงและขั้นตอนถัดไปหลังระดมความคิดช่วยให้ทุกฝ่ายเข้าใจตรงกัน",
    studyWork: "บางคนอาจรู้สึกมีส่วนร่วมกับงานสร้างสรรค์ การสื่อสาร การพัฒนาคน หรือโครงการที่เปลี่ยนแปลงได้ การใช้ตารางติดตามง่าย ๆ และกำหนดช่วงโฟกัสอาจช่วยให้แนวคิดเดินทางถึงผลลัพธ์"
  }),
  ISTJ: createMbtiType({
    code: "ISTJ",
    title: "The Logistician",
    group: "Sentinels",
    image: "assets/img/types/istj.png",
    tagline: "ผู้ดูแลความน่าเชื่อถือที่มักให้ความสำคัญกับข้อเท็จจริง มาตรฐาน และความรับผิดชอบ",
    overview: "ผู้ที่มีแนวโน้มแบบ ISTJ มักพิจารณาข้อมูลที่ตรวจสอบได้และชอบรู้ว่าความรับผิดชอบของตนคืออะไร พวกเขาอาจสร้างความมั่นคงผ่านการเตรียมตัวและทำสิ่งที่ตกลงไว้ แต่ไม่ได้หมายความว่าจะไม่ยืดหยุ่นหรือไม่เปิดรับการเปลี่ยนแปลง",
    strengths: [
      "ติดตามรายละเอียดและรักษามาตรฐานได้สม่ำเสมอ",
      "วางแผนตามทรัพยากรและข้อจำกัดที่มีอยู่จริง",
      "รับผิดชอบงานและรักษาข้อตกลงกับทีม"
    ],
    challenges: [
      "อาจต้องการข้อมูลมากก่อนปรับวิธีที่คุ้นเคย",
      "อาจไม่แสดงความชื่นชมหรือความกังวลออกมาอย่างชัดเจน",
      "อาจรับงานไว้เองเมื่อไม่มั่นใจในกระบวนการของผู้อื่น"
    ],
    communication: "มักชอบข้อมูลที่เป็นลำดับ มีตัวอย่าง และระบุความคาดหวังชัดเจน หากเสนอการเปลี่ยนแปลง การอธิบายเหตุผล หลักฐาน และแผนดำเนินการจะช่วยให้ประเมินได้ง่ายขึ้น",
    studyWork: "บางคนอาจรู้สึกมีส่วนร่วมกับงานที่มีมาตรฐาน ข้อมูลชัด และต้องการความต่อเนื่อง เช่น การจัดการระบบหรือควบคุมคุณภาพ การเปิดพื้นที่ให้ทดลองทีละขั้นอาจช่วยเพิ่มความยืดหยุ่นโดยไม่เสียความน่าเชื่อถือ"
  }),
  ISFJ: createMbtiType({
    code: "ISFJ",
    title: "The Defender",
    group: "Sentinels",
    image: "assets/img/types/isfj.png",
    tagline: "ผู้สนับสนุนอย่างใส่ใจที่มักสังเกตรายละเอียด ความต้องการของคน และสิ่งที่ช่วยให้กลุ่มมั่นคง",
    overview: "ผู้ที่มีแนวโน้มแบบ ISFJ มักจดจำรายละเอียดที่เกี่ยวข้องกับผู้คนและให้คุณค่ากับการช่วยเหลือที่นำไปใช้ได้จริง พวกเขาอาจทำงานเบื้องหลังอย่างสม่ำเสมอและรักษาความสัมพันธ์ผ่านการลงมือทำ แต่รูปแบบความเอาใจใส่และความต้องการทางสังคมของแต่ละคนแตกต่างกัน",
    strengths: [
      "ใส่ใจรายละเอียดและผลกระทบที่เกิดกับผู้เกี่ยวข้อง",
      "สนับสนุนทีมด้วยการลงมือทำอย่างต่อเนื่อง",
      "สร้างความไว้ใจผ่านความรับผิดชอบและการรับฟัง"
    ],
    challenges: [
      "อาจรับคำขอมากเกินขอบเขตเพราะไม่อยากทำให้ผู้อื่นผิดหวัง",
      "อาจเก็บความไม่สบายใจไว้แทนการขอความช่วยเหลือ",
      "อาจใช้เวลาปรับตัวเมื่อการเปลี่ยนแปลงเกิดขึ้นโดยไม่แจ้งล่วงหน้า"
    ],
    communication: "มักตอบสนองได้ดีกับการสื่อสารที่สุภาพ ชัดเจน และเชื่อมกับสถานการณ์จริง การเชิญให้แสดงความต้องการโดยไม่เร่งรัดช่วยให้ข้อมูลที่สำคัญไม่ถูกเก็บไว้",
    studyWork: "บางคนอาจรู้สึกมีส่วนร่วมกับงานบริการ การดูแล การประสานรายละเอียด หรือบทบาทที่เห็นผลกระทบต่อคนชัดเจน การกำหนดขอบเขตและแบ่งภาระอย่างโปร่งใสอาจช่วยลดความเสี่ยงจากความเหนื่อยล้า"
  }),
  ESTJ: createMbtiType({
    code: "ESTJ",
    title: "The Executive",
    group: "Sentinels",
    image: "assets/img/types/estj.png",
    tagline: "ผู้จัดการการลงมือทำที่มักเน้นความชัดเจน ความรับผิดชอบ และผลลัพธ์ที่ตรวจสอบได้",
    overview: "ผู้ที่มีแนวโน้มแบบ ESTJ มักจัดระเบียบทรัพยากรและสร้างขั้นตอนเพื่อให้งานเดินหน้า พวกเขาอาจพูดตรงและยึดเกณฑ์ที่ชัดเจนในการตัดสินใจ แต่ไม่ได้หมายความว่าจะไม่รับฟังความรู้สึกหรือไม่สามารถปรับตัวได้",
    strengths: [
      "แปลงเป้าหมายเป็นแผนงานและความรับผิดชอบที่ชัดเจน",
      "ติดตามความคืบหน้าและแก้ปัญหาเชิงปฏิบัติได้รวดเร็ว",
      "สร้างมาตรฐานที่ช่วยให้ทีมทำงานสอดคล้องกัน"
    ],
    challenges: [
      "อาจตัดสินใจเร็วเกินไปเมื่อข้อมูลเชิงบริบทยังไม่ครบ",
      "ความตรงอาจทำให้ผู้อื่นรู้สึกว่าไม่ได้รับพื้นที่",
      "อาจยึดวิธีที่พิสูจน์แล้วจนพลาดแนวทางใหม่"
    ],
    communication: "มักชอบประเด็นที่ตรง มีข้อมูลสนับสนุน และระบุผู้รับผิดชอบชัดเจน การเพิ่มเหตุผลด้านคนหรือผลกระทบระยะยาวจะช่วยให้บทสนทนาครบมิติมากขึ้น",
    studyWork: "บางคนอาจรู้สึกมีส่วนร่วมกับงานบริหารโครงการ ปฏิบัติการ หรือบทบาทที่ต้องประสานให้เกิดผลลัพธ์ การเชิญทีมทบทวนสมมติฐานก่อนสรุปแผนอาจช่วยเพิ่มทางเลือกและความร่วมมือ"
  }),
  ESFJ: createMbtiType({
    code: "ESFJ",
    title: "The Consul",
    group: "Sentinels",
    image: "assets/img/types/esfj.png",
    tagline: "ผู้สร้างความร่วมมือที่มักใส่ใจความต้องการของกลุ่ม ความชัดเจน และการช่วยเหลือที่จับต้องได้",
    overview: "ผู้ที่มีแนวโน้มแบบ ESFJ มักสังเกตบรรยากาศของกลุ่มและลงมือสร้างความราบรื่นในชีวิตประจำวัน พวกเขาอาจชอบการตอบรับที่ชัดและการทำงานร่วมกับผู้อื่น แต่ไม่ได้หมายความว่าจะต้องชอบกิจกรรมสังคมหรือเห็นด้วยกับคนส่วนใหญ่เสมอไป",
    strengths: [
      "ประสานรายละเอียดและช่วยให้ผู้คนรู้สึกมีส่วนร่วม",
      "สื่อสารความคาดหวังและติดตามงานอย่างสม่ำเสมอ",
      "สังเกตความต้องการเชิงปฏิบัติของทีมและผู้รับบริการ"
    ],
    challenges: [
      "อาจกังวลกับความคิดเห็นเชิงลบหรือความไม่ลงรอย",
      "อาจให้ความต้องการของผู้อื่นมาก่อนขอบเขตของตน",
      "อาจรู้สึกไม่มั่นใจเมื่อเกณฑ์หรือบทบาทไม่ชัดเจน"
    ],
    communication: "มักชอบการสื่อสารที่เป็นมิตร มีตัวอย่างชัด และแสดงให้เห็นผลต่อผู้เกี่ยวข้อง ข้อเสนอแนะที่เจาะจงกับพฤติกรรมและมีแนวทางปรับปรุงจะรับได้ง่ายกว่าคำวิจารณ์กว้าง ๆ",
    studyWork: "บางคนอาจรู้สึกมีส่วนร่วมกับงานบริการ การจัดกิจกรรม การประสานทีม หรือสภาพแวดล้อมที่เห็นผลลัพธ์ต่อผู้คน การกันเวลาให้ทบทวนความต้องการของตนเองอาจช่วยรักษาสมดุลระยะยาว"
  }),
  ISTP: createMbtiType({
    code: "ISTP",
    title: "The Virtuoso",
    group: "Explorers",
    image: "assets/img/types/istp.png",
    tagline: "นักแก้ปัญหาเชิงปฏิบัติที่มักเรียนรู้ผ่านการทดลอง สังเกตระบบ และลงมือปรับปรุง",
    overview: "ผู้ที่มีแนวโน้มแบบ ISTP มักสนใจว่าสิ่งต่าง ๆ ทำงานอย่างไรและชอบแก้ปัญหาจากข้อมูลตรงหน้า พวกเขาอาจรักษาความสงบในสถานการณ์เร่งด่วนและต้องการอิสระในการเลือกวิธีทำงาน แต่ไม่ได้หมายความว่าจะชอบเครื่องมือ งานเสี่ยง หรือกิจกรรมแบบเดียวกันทุกคน",
    strengths: [
      "วิเคราะห์ปัญหาจากข้อเท็จจริงและทดลองวิธีแก้ได้คล่องตัว",
      "ปรับตัวกับสถานการณ์เฉพาะหน้าโดยไม่ตื่นตระหนกง่าย",
      "มองเห็นจุดที่ระบบหรือขั้นตอนสามารถทำให้เรียบง่ายขึ้น"
    ],
    challenges: [
      "อาจสื่อสารแผนหรือเหตุผลสั้นเกินไปสำหรับผู้ร่วมงาน",
      "อาจเลื่อนการวางแผนระยะยาวเมื่อปัญหายังไม่เกิด",
      "อาจรู้สึกอึดอัดกับการประชุมหรือขั้นตอนที่ไม่เห็นประโยชน์"
    ],
    communication: "มักชอบข้อมูลตรงประเด็น ตัวอย่างจริง และพื้นที่ให้ทดลองด้วยตนเอง การถามคำถามเฉพาะเจาะจงและไม่ตีความความเงียบว่าไม่สนใจช่วยให้สื่อสารได้ดีขึ้น",
    studyWork: "บางคนอาจรู้สึกมีส่วนร่วมกับงานเทคนิค การวิเคราะห์ การแก้เหตุขัดข้อง หรือการเรียนแบบลงมือทำ การบันทึกสิ่งที่ค้นพบและเชื่อมงานรายวันกับเป้าหมายระยะยาวอาจช่วยให้ทีมใช้ความรู้ร่วมกันได้"
  }),
  ISFP: createMbtiType({
    code: "ISFP",
    title: "The Adventurer",
    group: "Explorers",
    image: "assets/img/types/isfp.png",
    tagline: "ผู้สังเกตอย่างละเอียดที่มักให้คุณค่ากับความจริงใจ ประสบการณ์ตรง และการแสดงออกที่เป็นธรรมชาติ",
    overview: "ผู้ที่มีแนวโน้มแบบ ISFP มักรับรู้รายละเอียดของสิ่งแวดล้อมและตัดสินใจโดยคำนึงถึงสิ่งที่สอดคล้องกับคุณค่าของตน พวกเขาอาจยืดหยุ่นและสนับสนุนผู้อื่นผ่านการกระทำมากกว่าคำพูด แต่ความสนใจด้านศิลปะหรือการผจญภัยไม่ใช่ข้อกำหนดของ Type นี้",
    strengths: [
      "สังเกตรายละเอียดและตอบสนองต่อสถานการณ์อย่างอ่อนโยน",
      "ปรับตัวกับความต้องการเฉพาะหน้าโดยไม่ยึดติดรูปแบบ",
      "สร้างผลงานหรือประสบการณ์ที่คำนึงถึงผู้ใช้งานจริง"
    ],
    challenges: [
      "อาจเก็บความคิดเห็นไว้เมื่อบรรยากาศมีความขัดแย้ง",
      "อาจวางแผนระยะยาวน้อยกว่าที่โครงการต้องการ",
      "อาจรับคำวิจารณ์เชิงคุณค่าเป็นเรื่องส่วนตัว"
    ],
    communication: "มักชอบการสื่อสารที่จริงใจ ไม่กดดัน และเชื่อมกับตัวอย่างที่จับต้องได้ การให้เวลาพิจารณาทางเลือกและแยกข้อเสนอแนะต่อผลงานออกจากการตัดสินตัวบุคคลช่วยสร้างความปลอดภัย",
    studyWork: "บางคนอาจรู้สึกมีส่วนร่วมกับงานที่เห็นผลจริง ได้ใช้ประสาทสัมผัส ความละเอียด หรือความเข้าใจผู้คน การมีโครงสร้างที่ยืดหยุ่นและหมุดหมายสั้น ๆ อาจช่วยรักษาอิสระพร้อมกับติดตามกำหนดส่ง"
  }),
  ESTP: createMbtiType({
    code: "ESTP",
    title: "The Entrepreneur",
    group: "Explorers",
    image: "assets/img/types/estp.png",
    tagline: "ผู้ตอบสนองต่อโอกาสที่มักชอบข้อมูลจริง การลงมือทำ และการแก้ปัญหาในสถานการณ์ปัจจุบัน",
    overview: "ผู้ที่มีแนวโน้มแบบ ESTP มักสังเกตสิ่งที่เกิดขึ้นตรงหน้าและพร้อมปรับการตัดสินใจตามข้อมูลใหม่ พวกเขาอาจชอบจังหวะงานที่รวดเร็วและการมีปฏิสัมพันธ์โดยตรง แต่ไม่ได้หมายความว่าจะชอบความเสี่ยง การแข่งขัน หรือการเป็นผู้ประกอบการทุกคน",
    strengths: [
      "ตัดสินใจและลงมือแก้ปัญหาเฉพาะหน้าได้รวดเร็ว",
      "อ่านสถานการณ์และปรับวิธีสื่อสารตามผู้คนรอบตัว",
      "มองเห็นโอกาสเชิงปฏิบัติที่นำไปทดลองได้ทันที"
    ],
    challenges: [
      "อาจให้ความสำคัญกับผลทันทีมากกว่าผลกระทบระยะยาว",
      "อาจรู้สึกจำกัดกับการวางแผนหรือการทบทวนที่ยาวนาน",
      "อาจสื่อสารตรงและเร็วเกินจังหวะของผู้อื่น"
    ],
    communication: "มักชอบบทสนทนาที่กระชับ มีข้อมูลจริง และนำไปสู่การตัดสินใจได้ การระบุความเสี่ยงระยะยาวเป็นตัวเลือกที่ชัดเจนแทนคำเตือนกว้าง ๆ ช่วยให้ประเมินได้ง่ายขึ้น",
    studyWork: "บางคนอาจรู้สึกมีส่วนร่วมกับงานภาคสนาม การเจรจา การแก้ปัญหาเร่งด่วน หรือการเรียนผ่านสถานการณ์จำลอง การมีเช็กลิสต์สั้น ๆ สำหรับผลกระทบและขั้นตอนติดตามอาจช่วยเพิ่มความรอบคอบ"
  }),
  ESFP: createMbtiType({
    code: "ESFP",
    title: "The Entertainer",
    group: "Explorers",
    image: "assets/img/types/esfp.png",
    tagline: "ผู้สร้างพลังในปัจจุบันที่มักสนใจประสบการณ์ร่วม ผู้คน และผลลัพธ์ที่สัมผัสได้",
    overview: "ผู้ที่มีแนวโน้มแบบ ESFP มักรับรู้บรรยากาศและพร้อมชวนให้คนรอบตัวมีส่วนร่วมกับสิ่งที่เกิดขึ้น พวกเขาอาจเรียนรู้ได้ดีจากประสบการณ์และตอบสนองอย่างเป็นธรรมชาติ แต่ไม่ได้หมายความว่าจะต้องเป็นผู้แสดง ชอบเป็นจุดสนใจ หรือเข้าสังคมตลอดเวลา",
    strengths: [
      "สร้างบรรยากาศที่เป็นมิตรและเชื่อมคนเข้ากับกิจกรรม",
      "สังเกตความต้องการตรงหน้าและตอบสนองได้รวดเร็ว",
      "เรียนรู้จากประสบการณ์และปรับตัวกับสถานการณ์จริง"
    ],
    challenges: [
      "อาจเลื่อนงานวางแผนหรือรายละเอียดที่ไม่เห็นผลทันที",
      "อาจรู้สึกหนักใจกับข้อเสนอแนะที่ไม่มีแนวทางปฏิบัติ",
      "อาจตัดสินใจตามบรรยากาศโดยยังไม่ได้ทบทวนผลระยะยาว"
    ],
    communication: "มักชอบการสื่อสารที่อบอุ่น มีตัวอย่าง และเปิดให้ตอบโต้ได้ทันที การสรุปสิ่งที่ตกลงกันเป็นขั้นตอนสั้น ๆ ช่วยให้พลังจากการสนทนาต่อเนื่องไปสู่การลงมือทำ",
    studyWork: "บางคนอาจรู้สึกมีส่วนร่วมกับงานบริการ กิจกรรม การสื่อสาร หรือการเรียนแบบกลุ่มและลงมือทำ การแบ่งงานระยะยาวเป็นหมุดหมายที่เห็นผลได้อาจช่วยรักษาแรงจูงใจและความต่อเนื่อง"
  })
});

const mbtiEnglishContent = Object.freeze({
  INTJ: {
    tagline: "A systems-oriented thinker who may value strategy, planning, and long-term improvement.",
    overview: "People with INTJ preferences may enjoy understanding the larger pattern before shaping it into a clear plan or system. They may value independent thought and time to reflect, while individual experience, skills, and expression still vary widely.",
    strengths: ["May identify structure and connections in complex problems", "May plan for the long term and assess options systematically", "May learn independently and develop ideas in depth"],
    challenges: ["May analyze for so long that conclusions are shared later than intended", "May overlook feelings or context that are not stated directly", "May set demanding standards for themselves or others"],
    communication: "Clear topics, supporting reasons, and room to exchange ideas may make communication easier. Stating context and the intended outcome early may help conversations stay aligned.",
    studyWork: "Some may engage with work that involves solving problems, designing systems, or developing strategy, especially when they have autonomy over their process. Shared checkpoints may help connect ideas with practical needs."
  },
  INTP: {
    tagline: "An explorer of ideas who may be drawn to principles, possibilities, and the reasoning behind things.",
    overview: "People with INTP preferences may enjoy questioning assumptions, analyzing principles, and viewing a problem from several angles. They may want quiet time to organize their thinking before sharing a conclusion, though not everyone will prefer the same topics or working style.",
    strengths: ["May analyze ideas and test assumptions carefully", "May remain open to varied possibilities and solutions", "May connect information into new explanations or frameworks"],
    challenges: ["May prefer continued exploration to closing a task on schedule", "May explain complex ideas without enough context", "May feel constrained by rigid procedures or administrative detail"],
    communication: "Open conversations that allow questions and tests of reasoning may feel useful. Specific questions and time to think before responding may support fuller communication.",
    studyWork: "Some may engage with research, analysis, system design, or exploratory learning. Breaking a large idea into smaller tasks and milestones may help turn exploration into an outcome."
  },
  ENTJ: {
    tagline: "A direction-setter who may emphasize goals, effectiveness, and reasoned decisions.",
    overview: "People with ENTJ preferences may look for structures that help a group move forward and may decide once enough information is available. They can communicate directly and focus on results, while leadership style and confidence still differ from person to person.",
    strengths: ["May define goals and organize resources toward progress", "May decide using available evidence and the wider context", "May encourage a team to improve systems"],
    challenges: ["Directness may be experienced as pressure or limited listening", "May focus on results more than the team's pace of adjustment", "May take on or control more detail than necessary"],
    communication: "Concise information, clear goals, and reasoned proposals may work well. Including human impact and context alongside results may support a more rounded decision.",
    studyWork: "Some may engage with challenging goals, strategy, and coordinating people or resources. Leaving room for others to offer alternatives may improve both the plan and collaboration."
  },
  ENTP: {
    tagline: "An explorer of possibilities who may enjoy questioning assumptions, testing ideas, and finding new approaches.",
    overview: "People with ENTP preferences may gain energy from exchanging ideas and challenging assumptions. They may revise a view when new information appears and enjoy the early stages of problem solving, but this does not mean every person enjoys debate or risk in every context.",
    strengths: ["May generate options and new ideas quickly", "May examine a problem from several angles", "May adapt readily when information or circumstances change"],
    challenges: ["May begin several approaches before completing the most important one", "Continual questioning may be heard as rejection of an idea", "May lose interest in repetitive steps or implementation detail"],
    communication: "Fast-moving discussion and room for new hypotheses may feel engaging. Agreeing when a conversation is brainstorming and when it is decision-making may reduce confusion.",
    studyWork: "Some may engage with experiments, innovation, open-ended problems, or roles connecting people and ideas. Simple tracking and collaborators who help translate ideas into steps may support consistent delivery."
  },
  INFJ: {
    tagline: "A meaning-oriented observer who may connect long-term patterns with people's growth.",
    overview: "People with INFJ preferences may notice patterns in people and value work that aligns with inner values. They may reflect deeply before sharing a view and seek sincere relationships, but this does not mean they always understand everyone or express care in the same way.",
    strengths: ["May connect a long-term view with people's needs", "May listen for subtle context", "May develop ideas aligned with values and meaning"],
    challenges: ["May hold concerns privately until they become tiring", "May expect ideals to fit reality too closely", "May avoid addressing necessary disagreement"],
    communication: "Time to reflect and respect for each person's values may support communication. Speaking directly without rushing, while naming both facts and human impact, may improve mutual understanding.",
    studyWork: "Some may engage with developing people, creating meaning, long-range direction, or qualitative synthesis. Clear boundaries and recovery time may help preserve energy in care-intensive work."
  },
  INFP: {
    tagline: "A values-led explorer who may seek authenticity, meaning, and possibilities for people.",
    overview: "People with INFP preferences may use personal values to evaluate ideas and may notice possibilities for growth or change. They can need time to understand their own response before explaining it, and individuals differ in how openly or practically they express those values.",
    strengths: ["May recognize personal meaning and values within a situation", "May imagine alternatives that support people or a purpose", "May listen with openness to individual experience"],
    challenges: ["May postpone difficult conversations to preserve harmony", "May struggle when a task feels disconnected from personal meaning", "May keep revising an ideal before choosing a practical next step"],
    communication: "A respectful tone, space to reflect, and questions about values may help. Separating criticism of an idea from judgment of a person may make candid discussion easier.",
    studyWork: "Some may engage with creative, reflective, language-based, or purpose-led work. Gentle structure, smaller deadlines, and a clear reason for the work may help sustain progress."
  },
  ENFJ: {
    tagline: "A people-focused organizer who may encourage shared purpose, development, and cooperation.",
    overview: "People with ENFJ preferences may notice group needs and help organize people around a meaningful direction. They may communicate encouragement readily, though each person differs in sociability, confidence, and the amount of responsibility they want to carry.",
    strengths: ["May connect people around a shared purpose", "May notice participation and relational needs", "May communicate encouragement and developmental feedback"],
    challenges: ["May take responsibility for other people's feelings or progress", "May understate personal needs to maintain cooperation", "May move toward consensus before all concerns are examined"],
    communication: "Dialogue that recognizes people, purpose, and next steps may feel productive. Explicitly inviting disagreement and evidence may keep supportive conversation from hiding important differences.",
    studyWork: "Some may engage with facilitation, teaching, service, communication, or collaborative leadership. Boundaries and distributed responsibility may reduce overload."
  },
  ENFP: {
    tagline: "An energetic possibility-seeker who may connect ideas, people, and personally meaningful change.",
    overview: "People with ENFP preferences may become energized by new possibilities and conversations that connect ideas with people. They may shift direction as meaning or information changes, while individual follow-through, sociability, and practical habits vary.",
    strengths: ["May generate possibilities and connect people with ideas", "May adapt communication to encourage participation", "May bring curiosity and momentum to new initiatives"],
    challenges: ["May commit to more possibilities than time allows", "May lose momentum during repetitive implementation", "May take impersonal feedback more personally than intended"],
    communication: "Warm, exploratory discussion and room to connect ideas may help. Summarizing decisions, ownership, and the next step may turn enthusiasm into shared clarity.",
    studyWork: "Some may engage with collaborative, creative, entrepreneurial, or people-centered projects. Visible milestones and a simple routine may help balance variety with completion."
  },
  ISTJ: {
    tagline: "A careful organizer who may value reliability, evidence, clear standards, and continuity.",
    overview: "People with ISTJ preferences may rely on proven information, defined responsibilities, and orderly processes. They may prefer to prepare before acting and show commitment through dependable follow-through, though individuals vary in flexibility and comfort with change.",
    strengths: ["May track details and responsibilities consistently", "May apply standards and evidence carefully", "May create stable processes that others can rely on"],
    challenges: ["May be cautious with an unfamiliar approach before its value is clear", "May hold concerns until evidence is complete", "May continue carrying duties that could be shared"],
    communication: "Specific facts, clear expectations, and sufficient preparation time may support communication. Explaining why a change is needed and how it will work may reduce avoidable uncertainty.",
    studyWork: "Some may engage with structured learning, quality control, operations, or work requiring continuity. Planned review points may allow innovation without losing dependable standards."
  },
  ISFJ: {
    tagline: "A considerate supporter who may notice practical needs and value continuity, care, and responsibility.",
    overview: "People with ISFJ preferences may remember useful details about people and routines and may express care through dependable action. They can prefer familiar expectations and time to adjust, while not every individual is quiet, self-sacrificing, or tradition-oriented.",
    strengths: ["May notice practical needs and important personal details", "May follow through consistently on commitments", "May support a stable and considerate environment"],
    challenges: ["May accept extra responsibility before naming limits", "May avoid change until enough reassurance is available", "May hesitate to make personal needs visible"],
    communication: "Respectful, concrete communication and recognition of existing effort may help. Clear invitations to voice concerns may make it easier to surface needs before they accumulate.",
    studyWork: "Some may engage with service, coordination, careful documentation, or steady team support. Predictable plans plus gradual experimentation may make change more manageable."
  },
  ESTJ: {
    tagline: "A practical coordinator who may value clear goals, responsibility, standards, and timely action.",
    overview: "People with ESTJ preferences may organize tasks, clarify ownership, and use established evidence to move work forward. Their direct, structured style can vary considerably, and a preference does not by itself determine leadership ability.",
    strengths: ["May clarify roles, deadlines, and practical priorities", "May maintain standards and accountability", "May turn decisions into coordinated action"],
    challenges: ["May move to implementation before alternative perspectives are heard", "Direct feedback may feel abrupt in some contexts", "May become frustrated when expectations remain vague"],
    communication: "Clear facts, responsibilities, timelines, and decisions may be useful. Asking for context and inviting quieter viewpoints may broaden the information available.",
    studyWork: "Some may engage with operations, administration, project coordination, or applied learning. Flexible review points may help preserve structure while responding to new information."
  },
  ESFJ: {
    tagline: "A community-minded contributor who may value cooperation, practical care, and clear shared expectations.",
    overview: "People with ESFJ preferences may notice social and practical needs and help maintain dependable cooperation. They can seek feedback and shared expectations, while individuals differ in sociability, tradition, and how strongly they prioritize harmony.",
    strengths: ["May coordinate practical support around people's needs", "May encourage inclusion and reliable follow-through", "May communicate expectations in an approachable way"],
    challenges: ["May take disagreement as personal disapproval", "May prioritize immediate harmony over unresolved issues", "May overextend themselves to meet expectations"],
    communication: "Warm, specific communication that recognizes effort may help. Naming disagreement respectfully and separating it from personal regard may support clearer decisions.",
    studyWork: "Some may engage with service, teamwork, events, teaching, or hands-on coordination. Defined roles and permission to set limits may support sustainable contribution."
  },
  ISTP: {
    tagline: "A practical problem solver who may value direct observation, autonomy, and adaptable action.",
    overview: "People with ISTP preferences may examine how things work and respond calmly to immediate problems. They may prefer freedom to test a solution directly and can communicate concisely, while risk tolerance and technical interests vary by individual.",
    strengths: ["May diagnose practical problems using direct evidence", "May adapt quickly when conditions change", "May work independently with tools, systems, or processes"],
    challenges: ["May provide too little context when communicating a solution", "May delay long-range planning until it feels necessary", "May disengage from extended discussion without a practical next step"],
    communication: "Concise information, observable examples, and room to test an option may help. Stating implications and checking shared understanding may prevent brevity from being misread.",
    studyWork: "Some may engage with applied learning, troubleshooting, design, or work requiring rapid adjustment. Lightweight planning may connect immediate problem solving with longer-term outcomes."
  },
  ISFP: {
    tagline: "A responsive individualist who may value authenticity, direct experience, and considerate action.",
    overview: "People with ISFP preferences may pay close attention to immediate experience and personal values, often expressing care through action. They may prefer flexibility and privacy around their inner response, while creativity and sociability differ across individuals.",
    strengths: ["May notice sensory detail and the needs of the moment", "May respond with practical and considerate support", "May adapt while staying attentive to personal values"],
    challenges: ["May avoid stating disagreement until discomfort builds", "May find distant deadlines harder to prioritize", "May under-explain the values behind a decision"],
    communication: "A calm tone, concrete examples, and space to choose words may help. Direct but respectful questions can make expectations clearer without forcing immediate disclosure.",
    studyWork: "Some may engage with hands-on, visual, service, or craft-based learning. Short milestones and visible results may support progress while preserving flexibility."
  },
  ESTP: {
    tagline: "An action-oriented adapter who may value immediate evidence, practical options, and energetic engagement.",
    overview: "People with ESTP preferences may notice what is happening now and respond quickly to changing conditions. They may enjoy direct experimentation and active exchange, though not every person seeks risk, competition, or constant social activity.",
    strengths: ["May respond quickly to practical opportunities or problems", "May communicate energy and encourage action", "May adjust tactics using immediate feedback"],
    challenges: ["May act before longer-term effects are fully reviewed", "May become impatient with extended abstract discussion", "May leave follow-up details until later"],
    communication: "Direct, interactive communication with examples and a clear decision point may work well. Pausing to confirm impact and longer-term consequences may improve shared judgment.",
    studyWork: "Some may engage with fieldwork, negotiation, rapid problem solving, or experiential learning. Brief planning and visible checkpoints may keep action connected to the wider goal."
  },
  ESFP: {
    tagline: "An expressive participant who may value shared experience, practical support, and present-moment engagement.",
    overview: "People with ESFP preferences may bring attention to immediate experience and help others participate. They may learn through action and respond readily to visible needs, while individuals differ in performance style, sociability, and appetite for novelty.",
    strengths: ["May create an approachable and participative atmosphere", "May notice immediate needs and respond quickly", "May learn from experience and adjust to real conditions"],
    challenges: ["May postpone planning or detail with no immediate payoff", "May find feedback difficult when it lacks a practical path forward", "May decide from the current atmosphere before reviewing long-term effects"],
    communication: "Warm, example-based, interactive communication may help. A short written summary of decisions and next steps may carry conversational energy into action.",
    studyWork: "Some may engage with service, events, communication, group learning, or hands-on projects. Dividing long work into visible milestones may support motivation and continuity."
  }
});

const mbtiEnglishGroupGuidance = Object.freeze({
  Analysts: {
    relationships: "In relationships, people in this group may connect through exchanging ideas, solving problems together, and respecting personal space. Naming feelings and needs clearly may reduce assumptions about silence or direct communication.",
    growth: "Growth may include making the thinking process easier for others to follow, listening to emotional information, and allowing a plan to change when real context differs from assumptions."
  },
  Diplomats: {
    relationships: "In relationships, people in this group may value sincerity, meaning, and mutual understanding. Balancing care for others with clear personal boundaries may support more sustainable relationships.",
    growth: "Growth may include setting boundaries, separating personal needs from others' expectations, and bringing concrete evidence into decisions that also carry personal meaning."
  },
  Sentinels: {
    relationships: "In relationships, people in this group may show care through consistency, responsibility, and practical help. Recognizing other ways of expressing care may widen mutual understanding.",
    growth: "Growth may include trying new approaches in manageable steps, leaving room for uncertainty, and naming needs before responsibilities or concerns accumulate."
  },
  Explorers: {
    relationships: "In relationships, people in this group may build closeness through shared experience, practical help, and attention to the present. Flexible discussion of expectations and longer-term plans may support shared understanding.",
    growth: "Growth may include connecting present decisions with longer-term effects, using simple follow-up systems, and sharing enough reasoning or planning for collaborators to see the same picture."
  }
});

function localizedValue(th, en) {
  return Object.freeze({ th, en });
}

function localizedList(th, en) {
  return Object.freeze({ th: Object.freeze([...th]), en: Object.freeze([...en]) });
}

const mbtiTypes = Object.freeze(Object.fromEntries(Object.entries(mbtiTypesThai).map(([code, thaiType]) => {
  const english = mbtiEnglishContent[code];
  const englishGuidance = mbtiEnglishGroupGuidance[thaiType.group];
  return [code, Object.freeze({
    code: thaiType.code,
    title: localizedValue(thaiType.title, thaiType.title),
    group: thaiType.group,
    image: thaiType.image,
    letters: thaiType.letters,
    tagline: localizedValue(thaiType.tagline, english.tagline),
    overview: localizedValue(thaiType.overview, english.overview),
    strengths: localizedList(thaiType.strengths, english.strengths),
    challenges: localizedList(thaiType.challenges, english.challenges),
    traits: localizedList(thaiType.traits, english.strengths.slice(0, 3)),
    communication: localizedValue(thaiType.communication, english.communication),
    studyWork: localizedValue(thaiType.studyWork, english.studyWork),
    relationships: localizedValue(thaiType.relationships, englishGuidance.relationships),
    growth: localizedValue(thaiType.growth, englishGuidance.growth)
  })];
})));
