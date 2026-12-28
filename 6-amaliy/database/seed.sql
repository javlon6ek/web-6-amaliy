USE oltin_qaychi;

INSERT INTO kategoriyalar (nomi) VALUES
  ('soch'),
  ('soqol'),
  ('kombo'),
  ('bolalar'),
  ('parvarish');

INSERT INTO xizmatlar (id, nomi, kategoriya_id, narx, davomiylik, mavjud, rasm, tavsif) VALUES
  (1, 'Erkaklar soch turmagi', 1, 40000.00, 30, TRUE, 'rasmlar/soch.svg', 'Klassik va zamonaviy erkaklar soch turmagi. Usta avval maslahat beradi.'),
  (2, 'Bolalar soch turmagi', 4, 30000.00, 25, TRUE, 'rasmlar/bolalar.svg', '12 yoshgacha bolalar uchun. Sabr bilan va ehtiyotkorlik bilan.'),
  (3, 'Mashinkada qisqa olish', 1, 25000.00, 20, TRUE, 'rasmlar/soch.svg', 'Sochni bir xil uzunlikda tez va tekis olish.'),
  (4, 'Soqolni shakllantirish', 2, 25000.00, 20, TRUE, 'rasmlar/soqol.svg', 'Soqolga chiroyli shakl berish va chiziqlarini tekislash.'),
  (5, 'Ustara bilan olish', 2, 30000.00, 25, TRUE, 'rasmlar/soqol.svg', 'Issiq sochiq bilan tayyorlab, ustara bilan tekis olish.'),
  (6, 'Soch + soqol kombo', 3, 52000.00, 55, TRUE, 'rasmlar/kombo.svg', 'Ikkala xizmat birga: umumiy narxdan 20% chegirma.'),
  (7, 'Fade soch turmagi', 1, 50000.00, 40, TRUE, 'rasmlar/soch.svg', 'Yon tomonlari pastga qarab silliq qisqarib boradigan zamonaviy shakl.'),
  (8, 'Ota va o''g''il kombo', 3, 60000.00, 50, TRUE, 'rasmlar/kombo.svg', 'Ota va bola uchun birga soch olish, qulay narxda.'),
  (9, 'Soch yuvish va massaj', 5, 20000.00, 15, TRUE, 'rasmlar/parvarish.svg', 'Iliq suvda yuvish va yengil bosh massaji.'),
  (10, 'Yuz parvarishi (niqob)', 5, 35000.00, 25, FALSE, 'rasmlar/parvarish.svg', 'Yuz terisi uchun tozalovchi niqob. Hozircha vaqtincha mavjud emas.'),
  (11, 'Mo''ylovni tartiblash', 2, 15000.00, 10, TRUE, 'rasmlar/soqol.svg', 'Mo''ylovni qaychi bilan toza va tekis qilib tartiblash.'),
  (12, 'To''y oldi soch turmagi', 1, 80000.00, 60, FALSE, 'rasmlar/soch.svg', 'To''y va bayramlar uchun maxsus uslub. Oldindan band qilish kerak.'),
  (13, 'Klassik qaychi kesish', 1, 45000.00, 35, TRUE, 'rasmlar/soch.svg', 'Faqat qaychi bilan bajariladigan aniq va tabiiy uslub.'),
  (14, 'Soqol bo''yash', 2, 35000.00, 30, TRUE, 'rasmlar/soqol.svg', 'Tabiiy rangga mos yumshoq bo''yash xizmati.'),
  (15, 'VIP kombo xizmat', 3, 75000.00, 70, TRUE, 'rasmlar/kombo.svg', 'Soch turmagi, soqol shakli va bosh massaji birgalikda.');

INSERT INTO xizmat_teglari (xizmat_id, teg) VALUES
  (1, 'mashhur'), (1, 'klassik'),
  (2, 'bolalar'), (2, 'tez'),
  (3, 'tez'), (3, 'qisqa'),
  (4, 'soqol'), (4, 'shakl'),
  (5, 'ustara'), (5, 'mashhur'),
  (6, 'chegirma'), (6, 'mashhur'),
  (7, 'zamonaviy'), (7, 'yangi'),
  (8, 'oila'), (8, 'yangi'),
  (9, 'massaj'), (9, 'dam olish'),
  (10, 'parvarish'), (10, 'yangi'),
  (11, 'tez'), (11, 'mo''ylov'),
  (12, 'bayram'), (12, 'maxsus'),
  (13, 'klassik'), (13, 'aniq'),
  (14, 'soqol'), (14, 'rang'),
  (15, 'vip'), (15, 'kombo');