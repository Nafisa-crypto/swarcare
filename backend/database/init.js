const fs = require('fs-extra');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const DB_PATH = path.join(__dirname, 'swarcare.json');

function getDb() {
  if (!fs.existsSync(DB_PATH)) {
    return initDb();
  }
  return fs.readJsonSync(DB_PATH);
}

function saveDb(db) {
  fs.writeJsonSync(DB_PATH, db, { spaces: 2 });
}

function initDb() {
  const db = {
    users: [],
    patient_profile: [],
    uploaded_documents: [],
    care_plan_items: [],
    care_tasks: [],
    task_history: [],
    medications: [],
    monitoring_records: [],
    monitoring_thresholds: [],
    appointments: [],
    investigations: [],
    notifications: [],
    user_preferences: [
      { id: uuidv4(), user_id: 'guest', preference_key: 'language', preference_value: 'en' },
      { id: uuidv4(), user_id: 'guest', preference_key: 'text_size', preference_value: 'medium' },
      { id: uuidv4(), user_id: 'guest', preference_key: 'notifications_enabled', preference_value: 'true' },
      { id: uuidv4(), user_id: 'guest', preference_key: 'high_contrast', preference_value: 'false' },
      { id: uuidv4(), user_id: 'guest', preference_key: 'voice_enabled', preference_value: 'true' },
      { id: uuidv4(), user_id: 'guest', preference_key: 'patient_name', preference_value: '' },
      { id: uuidv4(), user_id: 'guest', preference_key: 'display_theme', preference_value: 'light' },
    ],
    care_guides: []
  };

  saveDb(db);
  console.log('✅ SwarCare database initialized (clean, no demo data)');
  return db;
}

module.exports = { getDb, saveDb, initDb };
