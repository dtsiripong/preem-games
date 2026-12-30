'use strict';
// Each cue is [start in seconds, text, optional section]. Blank text ends a highlight.
const songLyrics = (() => {
  const schoolHook = (a,b,c,d,echo) => {
    const last='เป็นกระต่ายตัวน้อยที่กล้าหาญที่สุด';
    // In the shortened final hook the two printed lines share a single vocal cue.
    return [
      [a, 'ในโรงเรียนกระต่าย หลังคาสีส้ม', 'ฮุค'],
      [b, 'พรีมพรีมกำลังเรียนรู้ที่จะโบยบิน'],
      [c, 'สี่ขวบกับอีกสี่เดือนที่เติบโต'],
      ...(echo == null ? [[d, last+'\n('+last+')']] : [[d,last],[echo,'('+last+')']])
    ];
  };
  const ojoHook = (a,b,c,d) => [
    [a, 'โอโจ้ โฮ่ง โฮ่ง! หูพับลงมาจังหวะเดียว', 'ฮุค'],
    [b, 'พรีมพรีมหัวเราะ รอยยิ้มกว้างกว่าเดิม'],
    [c, 'โลกเหวี่ยงหมุนวน ทั้งหมาน้อยและเด็กหญิง'],
    [d, 'วิ่งไม่หยุดพัก ลืมไปเลยว่าเหนื่อยหรือยัง']
  ];
  const brushChorus = (start, last = false) => [
    [start, 'ฟันดำๆ ออกไปให้หมดเลย!'],
    [start + 3.9, 'แปรงฟันให้ขาวสะอาดใส'],
    [start + 8, 'โอโจ้ยิ้มแฉ่งสวยงาม'],
    [start + 12, 'ขาววิ้งเหมือนดวงดาวเลย'],
    [start + 14, (last ? '(เย้!) ' : '') + 'ขาววิ้งเหมือนดวงดาวเลย']
  ];
  const morningChorus = (start, last = false) => [
    [start, 'Brush them brush them make them bright'],
    [start + 2, 'Turn that dark to sparkling white'],
    [start + 4, 'Up and down and all around'],
    [start + 6, 'Look at the shiny smile we found'],
    [start + 8, 'Preme and Ojo shiny and new'],
    [start + 10, 'We can do it yes we do'],
    [start + 12, 'Brush them brush them make them bright'],
    [start + (last ? 16 : 14), 'Turn that dark to sparkling white']
  ];
  const rabbitChorus = start => [
    [start, 'Rabbit School with a roof of bright orange'],
    [start + 5.45, 'Prim-Prim skips there, so happy and so bold'],
    [start + 11, 'She is a big girl now, learning something new'],
    [start + 16.6, 'Rabbit School is fun for me and you']
  ];
  return {
    school: [
      [12.50, 'พรีมพรีมคนดี สี่ขวบแล้วนะ', 'ท่อน 1'],
      [17.40, 'กระเป๋านักเรียนใบเล็ก ของเล่นที่เคยถือ'],
      [22.88, 'ค่อยๆ วางลงข้างทางช้าๆ'],
      [33.28, 'โลกของเด็กหญิงกำลังกว้างขึ้นทุกวัน'],
      ...schoolHook(38.56,43.93,49.30,54.68,60.02),
      [65.38, 'พู่กันสีน้ำ ระบายความฝันลงบนกระดาษ', 'ท่อน 2'],
      [70.85, 'เพื่อนใหม่ๆ รอยยิ้มที่แบ่งปันกัน'],
      [76.04, 'ไม่ได้มีแค่บ้านหลังเดิมที่คุ้นเคย'],
      [86.74, 'แต่มีโลกอีกใบที่รอให้ค้นพบ'],
      ...schoolHook(92.16,97.52,102.88,108.20,113.54),
      [118.89, 'จากเด็กน้อยในวันนั้น...', 'บริดจ์'],
      [124.33, ''],
      [126.84, 'มาเป็นคนเก่งในวันนี้...'],
      [130.38, ''],
      ...schoolHook(132.18,137.53,142.80,144.25),
      [148.50, '(ฮืม...)', 'เอาท์โทร'],
      [150.86, '(ฮืม...)'],
      [153.42, '']
    ],
    ojo: [
      [8.51, 'พรีมพรีมวิ่งนำ ลมพัดกระโปรงบาน', 'ท่อน 1'],
      [12.35, 'โอโจ้สี่ขา หูตกขยับตามจังหวะ'],
      [19.95, 'ขนนุ่มสีน้ำตาล ฝุ่นจางจางตามรอยเท้า'],
      [23.79, 'กระโดดข้ามแอ่งน้ำ วิ่งแข่งกับเงาตะวัน'],
      [31.93, ''],
      ...ojoHook(33.35,39.14,44.93,48.76),
      [55.28, ''],
      [58.38, 'หางสั้นแกว่งไว ปัดกวาดพื้นหญ้าเขียว', 'ท่อน 2'],
      [62.14, 'พรีมพรีมหยุดหอบ แอบมองหูที่ตกมาปิดตา'],
      [69.90, 'ขยี้ขนฟูๆ โอโจ้เห่ารับลม'],
      [77.55, 'ต่างคนต่างรู้ ภาษาที่พูดด้วยท่าทาง'],
      ...ojoHook(83.35,89.14,94.93,98.76),
      [105.10, ''],
      [108.30, 'ท้องฟ้าเริ่มเปลี่ยนสี แต่วิ่งกันต่อไป', 'บริดจ์'],
      [112.94, 'เสียงเท้าเล็กๆ กับเสียงอุ้งเท้ากระทบดิน'],
      [116.82, 'ไม่มีจุดหมาย แค่อยากไปให้ไกลกว่าเก่า'],
      ...ojoHook(123.72,129.47,135.27,139.12),
      [145.40, ''],
      [148.53, '(วู้วว...)', 'เอาท์โทร'],
      [149.98, '(วิ่งไป โอโจ้)'],
      [152.11, '(วิ่งไป พรีมพรีม)'],
      [154.43, '']
    ],
    brush: [
      [9.55, 'โอโจ้มานี่เร็วเข้าสิ'],
      [13.55, 'พรีมเตรียมแปรงสีฟันแล้วนะ'],
      [17.65, 'มาดูกันสิเจ้าหมาน้อย'],
      [21.7, 'ฟันที่ซ่อนอยู่ข้างใน'],
      [25.7, 'ฟันที่ซ่อนอยู่ข้างใน'],
      ...brushChorus(29.8),
      [47.3, ''],
      [49.55, 'พรีมถูเบาๆ ไม่ต้องกลัวนะ'],
      [53.6, 'เหมือนเราเล่นเกมสนุกๆ'],
      [57.6, 'เหมือนเราเล่นเกมสนุกๆ'],
      [61.6, 'คราบดำหายไปเกลี้ยงเลย'],
      [65.65, 'โอ้โห! ขาวขึ้นตั้งเยอะ'],
      ...brushChorus(69.85),
      [87.3, ''],
      [90.1, '(น้ำสะอาดมาแล้ว)'],
      [91.95, '(น้ำสะอาดมาแล้ว)'],
      [93.8, 'ชุ่มชื่นเย็นสบาย'],
      [95.95, 'บ้วนปากเสร็จแล้ว'],
      [97.95, 'มาดูกระจกกัน!'],
      ...brushChorus(99.85, true),
      [117.6, '']
    ],
    morning: [
      [1.95, 'Ojo are you ready to brush let us make our smiles so bright'],
      [6.4, ''],
      [9.95, 'Preme wakes up with a giant grin'],
      [13.95, 'Time for the fun to begin'],
      [17.95, 'Ojo wagging his tail so fast'],
      [21.95, 'Brush those little teeth at last'],
      [25.95, 'Look in the mirror what do you see'],
      [29.95, 'A little bit dark as dark can be'],
      [33.95, 'But do not worry my furry friend'],
      [37.95, 'This dark color is going to end'],
      ...morningChorus(41.95),
      [57.95, 'Preme holds the brush with great care'],
      [61.95, 'Bubbles are flying in the air'],
      [65.95, 'Ojo makes a funny face'],
      [69.95, 'Gleaming in every single place'],
      [73.95, 'Goodbye to the little dark spots today'],
      [77.95, 'We are brushing them all away'],
      [81.95, 'Now look at that pearly shine'],
      [85.95, 'Your smile is looking simply fine'],
      ...morningChorus(89.95),
      ...morningChorus(105.95, true),
      [126, ''],
      [129.9, 'Good job Ojo we did it clean teeth and big smiles see you tomorrow'],
      [135.5, '']
    ],
    rabbit: [
      [14.35, 'Little Prim-Prim, four and four months old'],
      [20.35, 'Big girl now, with stories to be told'],
      [26.05, 'Waving to the house, smiling on the way'],
      [31.85, 'Time for school, it is a happy day'],
      ...rabbitChorus(38.5),
      [61.5, 'Colors on the paper, painting big and small'],
      [67.35, 'Giggles with her friends, loudest in the hall'],
      [73.3, 'Every little step, growing every day'],
      [79.05, 'Prim-Prim is a big girl, hip hip hooray'],
      ...rabbitChorus(85.55),
      [107.6, ''],
      [123.05, 'Running in the garden, such a happy sight'],
      [129.55, 'Little puppy Ojo, spinning left and right'],
      [135.0, 'Brown and soft and fluffy, from his nose to toes'],
      [140.95, 'Chasing after butterflies, wherever the wind blows'],
      [146.95, 'Prim-Prim and her puppy, playing all the time'],
      [152.7, 'Ojo has brown floppy ears, cuter than a rhyme'],
      [157.95, 'Woof woof says the puppy, wagging his small tail'],
      [160.8, 'Our fun little friendship never ever will fail'],
      [163.75, 'Now the sun is going down, time to rest our feet'],
      [169.55, 'Bye bye little puppy Ojo, you are oh so sweet'],
      [176.9, '']
    ]
  };
})();
