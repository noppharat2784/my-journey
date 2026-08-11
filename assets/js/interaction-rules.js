function interactionText(th, en) {
  return Object.freeze({ th, en });
}

function interactionPoint(thStrength, enStrength, thFriction, enFriction, thApproach, enApproach) {
  return Object.freeze({
    strength: interactionText(thStrength, enStrength),
    friction: interactionText(thFriction, enFriction),
    approach: interactionText(thApproach, enApproach)
  });
}

const interactionRules = Object.freeze({
  energy: Object.freeze({
    same: Object.freeze({
      E: interactionPoint(
        "จังหวะการแลกเปลี่ยนที่ใกล้กันอาจช่วยให้เริ่มบทสนทนา ต่อความคิด และชวนกันมีส่วนร่วมได้คล่อง",
        "A similar outward exchange may make it easier to start discussion, build on ideas, and invite participation.",
        "ทั้งสองฝั่งอาจเพิ่มความเข้มของปฏิสัมพันธ์จนมีเวลาหยุดทบทวนหรือรับฟังช่วงเงียบน้อยกว่าที่จำเป็น",
        "Both sides may increase the pace of interaction and leave too little time for reflection or quieter contributions.",
        "เว้นจังหวะสรุปและเปิดพื้นที่ให้แต่ละฝ่ายคิดก่อนปิดประเด็น โดยเฉพาะเมื่อข้อมูลมีความซับซ้อน",
        "Pause to summarize and allow time to think before closing a complex topic."
      ),
      I: interactionPoint(
        "ความต้องการเวลาไตร่ตรองที่ใกล้กันอาจช่วยให้เคารพพื้นที่ส่วนตัวและเตรียมความคิดก่อนสนทนา",
        "A similar need for reflection may support respect for personal space and preparation before discussion.",
        "ทั้งสองฝั่งอาจรอให้อีกฝ่ายเริ่มหรือเก็บข้อสงสัยไว้ จนข้อมูลสำคัญไม่ได้ถูกพูดออกมาอย่างชัดเจน",
        "Both sides may wait for the other to begin or keep questions private, leaving useful information unspoken.",
        "กำหนดเวลาพูดคุยล่วงหน้าและเชิญให้แบ่งปันความคิดโดยไม่เร่งคำตอบในทันที",
        "Schedule discussion and invite views without requiring an immediate response."
      )
    }),
    different: interactionPoint(
      "ความต่างระหว่างการประมวลผลผ่านปฏิสัมพันธ์กับการไตร่ตรองภายในอาจช่วยให้มีทั้งพลังในการแลกเปลี่ยนและความลึกในการคิด",
      "Different processing styles may contribute both outward exchange and internal depth.",
      "จังหวะการพูดคุยหรือความต้องการพื้นที่อาจไม่ตรงกัน ฝ่ายหนึ่งอาจต้องการตอบสนองทันที ขณะที่อีกฝ่ายอาจต้องการเวลาก่อนตอบ",
      "The desired pace or amount of space may differ; one side may respond quickly while the other may want time first.",
      "ตกลงจังหวะที่มีทั้งช่วงแลกเปลี่ยนและช่วงคิดเงียบ ๆ พร้อมถามกันตรง ๆ ว่าต้องการเวลา พื้นที่ หรือการมีส่วนร่วมแบบใด",
      "Agree on a rhythm that includes both exchange and quiet reflection, and ask what amount of time, space, or participation is useful."
    )
  }),
  information: Object.freeze({
    same: Object.freeze({
      S: interactionPoint(
        "ความสนใจต่อข้อเท็จจริง ประสบการณ์ตรง และรายละเอียดอาจช่วยให้สร้างความเข้าใจที่จับต้องได้ร่วมกัน",
        "Shared attention to facts, direct experience, and detail may support a concrete common understanding.",
        "ทั้งสองฝั่งอาจให้ความสำคัญกับสิ่งที่เกิดขึ้นแล้วจนมีพื้นที่สำรวจภาพรวม ความหมาย หรือทางเลือกใหม่ไม่มากพอ",
        "Both sides may focus on what is established and leave limited room for wider patterns or new possibilities.",
        "ใช้ข้อมูลที่ชัดเจนเป็นฐาน แล้วตั้งคำถามเพิ่มเติมถึงภาพรวม ผลระยะยาว และความเป็นไปได้อื่น",
        "Use clear evidence as a base, then ask about the wider pattern, long-term effects, and other possibilities."
      ),
      N: interactionPoint(
        "ความสนใจต่อภาพรวม รูปแบบ และความเป็นไปได้อาจช่วยให้ต่อยอดแนวคิดและมองทิศทางร่วมกันได้รวดเร็ว",
        "Shared attention to patterns and possibilities may help ideas develop and direction emerge quickly.",
        "ทั้งสองฝั่งอาจข้ามรายละเอียด เงื่อนไขปฏิบัติ หรือหลักฐานที่จำเป็นต่อการนำแนวคิดไปใช้จริง",
        "Both sides may skip practical detail, constraints, or evidence needed to apply an idea.",
        "หลังสำรวจภาพรวม ควรสรุปข้อเท็จจริง ตัวอย่าง และขั้นตอนถัดไปที่ตรวจสอบได้ร่วมกัน",
        "After exploring the larger picture, summarize facts, examples, and a verifiable next step."
      )
    }),
    different: interactionPoint(
      "มุมมองด้านรายละเอียดและประสบการณ์อาจเสริมกับมุมมองด้านภาพรวม รูปแบบ และความเป็นไปได้ ทำให้ข้อมูลรอบด้านขึ้น",
      "Attention to detail and experience may complement attention to patterns and possibilities, widening the available information.",
      "ฝ่ายหนึ่งอาจรู้สึกว่าแนวคิดกว้างเกินไป ขณะที่อีกฝ่ายอาจรู้สึกว่าการเน้นรายละเอียดทำให้มองไม่เห็นทิศทางใหญ่",
      "One side may find an idea too broad, while the other may feel that detail obscures the larger direction.",
      "เริ่มจากตกลงคำถามหลัก แล้วเชื่อมภาพรวมกับตัวอย่าง ข้อเท็จจริง และผลที่คาดว่าจะเกิดขึ้น",
      "Agree on the main question, then connect the wider pattern with examples, facts, and expected effects."
    )
  }),
  decisions: Object.freeze({
    same: Object.freeze({
      T: interactionPoint(
        "การให้น้ำหนักกับหลักการ เหตุผล และเกณฑ์ที่สอดคล้องกันอาจช่วยให้วิเคราะห์ทางเลือกได้เป็นระบบ",
        "Shared attention to principles, reasoning, and consistent criteria may support systematic analysis.",
        "ทั้งสองฝั่งอาจให้พื้นที่กับผลกระทบต่อผู้คน คุณค่า หรือบริบทเฉพาะน้อยกว่าที่สถานการณ์ต้องการ",
        "Both sides may give less attention than needed to human impact, values, or specific context.",
        "ระบุเกณฑ์เหตุผลให้ชัด พร้อมถามเพิ่มเติมว่าแต่ละทางเลือกส่งผลต่อผู้เกี่ยวข้องและคุณค่าที่สำคัญอย่างไร",
        "State the criteria clearly and also ask how each option affects people and important values."
      ),
      F: interactionPoint(
        "การให้น้ำหนักกับคุณค่า บริบท และผลกระทบต่อผู้คนอาจช่วยให้มองความต้องการของผู้เกี่ยวข้องได้ละเอียด",
        "Shared attention to values, context, and human impact may support a nuanced view of stakeholder needs.",
        "ทั้งสองฝั่งอาจหลีกเลี่ยงเกณฑ์หรือข้อเท็จจริงที่ทำให้การตัดสินใจไม่สบายใจ แม้ข้อมูลนั้นจำเป็นต่อผลลัพธ์",
        "Both sides may avoid uncomfortable criteria or evidence even when it matters to the outcome.",
        "ระบุคุณค่าที่ต้องการรักษา แล้วใช้ข้อมูล เกณฑ์ และข้อจำกัดที่ตรวจสอบได้ประกอบการตัดสินใจ",
        "Name the values to preserve, then include verifiable evidence, criteria, and constraints."
      )
    }),
    different: interactionPoint(
      "การให้น้ำหนักกับเหตุผลและหลักการอาจเสริมกับการพิจารณาคุณค่า บริบท และผลกระทบต่อผู้คน ทำให้การตัดสินใจรอบด้านขึ้น",
      "Attention to principles and logic may complement attention to values, context, and human impact.",
      "ข้อเสนอเดียวกันอาจถูกมองต่างกัน ฝ่ายหนึ่งอาจเน้นความสอดคล้องของเกณฑ์ ขณะที่อีกฝ่ายเน้นความหมายและผลต่อผู้เกี่ยวข้อง",
      "The same proposal may be evaluated differently: one side may emphasize consistent criteria while the other emphasizes meaning and impact.",
      "แยกให้ชัดว่าอะไรคือข้อเท็จจริง เกณฑ์ คุณค่า และผลกระทบ แล้วให้ทั้งสองฝั่งอธิบายสิ่งที่ให้น้ำหนักก่อนหาข้อสรุป",
      "Separate facts, criteria, values, and impacts, then let both sides explain their priorities before concluding."
    )
  }),
  lifestyle: Object.freeze({
    same: Object.freeze({
      J: interactionPoint(
        "ความชอบด้านโครงสร้าง แผน และความชัดเจนอาจช่วยให้กำหนดเป้าหมาย เวลา และความรับผิดชอบร่วมกันได้ง่าย",
        "Shared preference for structure and clarity may make goals, timing, and responsibilities easier to define.",
        "ทั้งสองฝั่งอาจรีบปิดทางเลือกหรือรู้สึกไม่สบายใจกับความไม่แน่นอน แม้สถานการณ์ยังต้องการการปรับเปลี่ยน",
        "Both sides may close options early or feel uneasy with uncertainty when adaptation is still needed.",
        "วางแผนให้ชัดพร้อมกำหนดจุดทบทวนที่อนุญาตให้เปลี่ยนทิศทางเมื่อมีข้อมูลใหม่",
        "Make the plan clear while setting review points that allow direction to change with new information."
      ),
      P: interactionPoint(
        "ความชอบด้านความยืดหยุ่นและการเปิดทางเลือกอาจช่วยให้ทดลอง ปรับตัว และตอบสนองต่อข้อมูลใหม่ได้คล่อง",
        "Shared flexibility may support experimentation, adaptation, and a quick response to new information.",
        "ทั้งสองฝั่งอาจเลื่อนการตัดสินใจหรือปล่อยให้ขอบเขต เวลา และนิยามของงานเสร็จไม่ชัดเจน",
        "Both sides may postpone decisions or leave scope, timing, and the definition of done unclear.",
        "รักษาพื้นที่สำหรับการปรับตัว แต่ตกลงเส้นตาย จุดตัดสินใจ และผลลัพธ์ขั้นต่ำที่ต้องส่งมอบ",
        "Keep room to adapt while agreeing on deadlines, decision points, and a minimum deliverable."
      )
    }),
    different: interactionPoint(
      "โครงสร้างและการปิดงานอาจเสริมกับความยืดหยุ่นและการเปิดรับทางเลือก ทำให้มีทั้งทิศทางและความสามารถในการปรับตัว",
      "Structure and closure may complement flexibility and open options, providing both direction and adaptability.",
      "ความคาดหวังเรื่องเส้นตาย การเปลี่ยนแผน หรือเวลาที่ควรตัดสินใจอาจต่างกันจนถูกตีความว่าเข้มงวดหรือไม่แน่นอน",
      "Expectations about deadlines, plan changes, or when to decide may differ and be misread as rigidity or unreliability.",
      "ตกลงส่วนที่ต้องคงที่ ส่วนที่ปรับได้ เส้นตาย และช่วงเวลาที่จะทบทวนแผนร่วมกัน",
      "Agree on what is fixed, what can change, the deadlines, and when the plan will be reviewed."
    )
  })
});

const interactionDomains = Object.freeze([
  Object.freeze({ key: "communication", title: interactionText("การสื่อสาร", "Communication"), icon: "bi-chat-dots", dimensions: Object.freeze(["energy", "decisions", "information"]) }),
  Object.freeze({ key: "ideas", title: interactionText("การรับข้อมูลและแลกเปลี่ยนแนวคิด", "Ideas & Information"), icon: "bi-lightbulb", dimensions: Object.freeze(["information"]) }),
  Object.freeze({ key: "decisions", title: interactionText("การตัดสินใจ", "Decision Making"), icon: "bi-signpost-split", dimensions: Object.freeze(["decisions"]) }),
  Object.freeze({ key: "energy", title: interactionText("พลังงานและรูปแบบทางสังคม", "Energy & Social Style"), icon: "bi-people", dimensions: Object.freeze(["energy"]) }),
  Object.freeze({ key: "planning", title: interactionText("การวางแผนและความยืดหยุ่น", "Planning & Lifestyle"), icon: "bi-calendar3", dimensions: Object.freeze(["lifestyle"]) }),
  Object.freeze({ key: "conflict", title: interactionText("ความขัดแย้งและความเข้าใจคลาดเคลื่อน", "Conflict & Misunderstanding"), icon: "bi-chat-square-dots", dimensions: Object.freeze(["energy", "decisions", "lifestyle"]) }),
  Object.freeze({ key: "work", title: interactionText("การทำงานร่วมกัน", "Working Together"), icon: "bi-briefcase", dimensions: Object.freeze(["information", "decisions", "lifestyle"]) }),
  Object.freeze({ key: "relationships", title: interactionText("ความสัมพันธ์ระหว่างบุคคล", "Personal Relationships"), icon: "bi-people", dimensions: Object.freeze(["energy", "decisions", "lifestyle"]) })
]);
