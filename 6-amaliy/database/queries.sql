USE oltin_qaychi;

SELECT id, nomi, narx, davomiylik
FROM xizmatlar
WHERE mavjud = TRUE
ORDER BY narx ASC
LIMIT 5;

SELECT id, nomi, narx
FROM xizmatlar
WHERE nomi LIKE '%kombo%' OR tavsif LIKE '%kombo%';

SELECT k.nomi AS kategoriya, COUNT(x.id) AS soni, AVG(x.narx) AS ortacha_narx, SUM(x.narx) AS jami_narx
FROM kategoriyalar k
LEFT JOIN xizmatlar x ON x.kategoriya_id = k.id
GROUP BY k.id, k.nomi;

SELECT MIN(narx) AS eng_arzon, MAX(narx) AS eng_qimmat
FROM xizmatlar;

SELECT x.id, x.nomi, x.narx, k.nomi AS kategoriya
FROM xizmatlar x
INNER JOIN kategoriyalar k ON x.kategoriya_id = k.id;

SELECT k.id, k.nomi AS kategoriya, COUNT(x.id) AS xizmat_soni
FROM kategoriyalar k
LEFT JOIN xizmatlar x ON x.kategoriya_id = k.id
GROUP BY k.id, k.nomi;

SELECT x.nomi, t.teg
FROM xizmatlar x
INNER JOIN xizmat_teglari t ON t.xizmat_id = x.id
ORDER BY x.id;

SELECT kategoriya_id, COUNT(*) AS soni
FROM xizmatlar
GROUP BY kategoriya_id
HAVING COUNT(*) >= 3;

UPDATE xizmatlar
SET narx = narx + 2000
WHERE id = 3;

DELETE FROM xizmat_teglari
WHERE id = 999999;