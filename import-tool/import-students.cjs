// import-students.cjs
// วิธีรัน: node import-students.cjs

const { initializeApp, cert } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const fs = require('fs');
const path = require('path');

const serviceAccount = require('./serviceAccountKey.json');
initializeApp({ credential: cert(serviceAccount) });
const db = getFirestore();

function readStudentsCSV(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8').trim();
  const lines = raw.split(/\r?\n/);
  const headers = lines[0].split(',').map(h => h.trim());

  return lines.slice(1).filter(Boolean).map(line => {
    const values = line.split(',').map(v => v.trim());
    const row = {};
    headers.forEach((h, i) => { row[h] = values[i]; });
    return row;
  });
}

async function importStudents() {
  const csvPath = path.join(__dirname, 'students.csv');

  if (!fs.existsSync(csvPath)) {
    console.error('❌ ไม่พบไฟล์ students.csv ในโฟลเดอร์นี้');
    process.exit(1);
  }

  const students = readStudentsCSV(csvPath);
  console.log(`พบนักเรียน ${students.length} คนในไฟล์ CSV\n`);

  let success = 0;
  let failed = 0;

  for (const s of students) {
    const { username, fullName, classId, password, cardBalance } = s;

    if (!username || !password) {
      console.warn(`⚠️  ข้ามแถวนี้ (ข้อมูลไม่ครบ): ${JSON.stringify(s)}`);
      failed++;
      continue;
    }

    try {
      await db.collection('students').doc(username).set({
        national_id: password,
        full_name: fullName || username,
        class_id: classId || '',
      });

      await db.collection('users').doc(`user_${username}`).set({
        name: fullName || username,
        role: 'student',
        class: classId || '',
        card_balance: Number(cardBalance) || 0,
      });

      console.log(`✅ สำเร็จ: ${username} (${fullName})`);
      success++;
    } catch (err) {
      console.error(`❌ ล้มเหลว: ${username} — ${err.message}`);
      failed++;
    }
  }

  console.log(`\nเสร็จสิ้น — สำเร็จ ${success} คน / ล้มเหลว ${failed} คน`);
  process.exit(0);
}

importStudents();