const mysql = require('mysql2/promise');
require('dotenv').config();

const config = {
  host: process.env.MYSQL_HOST || 'localhost',
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD,
  database: process.env.MYSQL_DATABASE,
  multipleStatements: true,
};

let pool;

async function getPool() {
  if (!pool) {
    pool = mysql.createPool({
      ...config,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });
    console.log('Connected to MySQL');
  }
  return pool;
}

// Promise-based query
async function query(sql, params = []) {
  const p = await getPool();
  const [rows] = await p.query(rewriteSql(sql), params);
  return rows;
}

// Compatibility layer for sqlite-style API used in routes
function all(sql, params, callback) {
  (async () => {
    try {
      const rows = await query(sql, params);
      callback && callback(null, rows);
    } catch (err) {
      callback && callback(err);
    }
  })();
}

function get(sql, params, callback) {
  (async () => {
    try {
      const rows = await query(sql, params);
      callback && callback(null, rows && rows.length ? rows[0] : undefined);
    } catch (err) {
      callback && callback(err);
    }
  })();
}

function run(sql, params, callback) {
  (async () => {
    try {
      const p = await getPool();
      const [result] = await p.execute(rewriteSql(sql), params);
      // Bind context with lastID and changes to mimic sqlite
      const ctx = { lastID: result && result.insertId, changes: result && result.affectedRows };
      if (callback) callback.call(ctx, null);
    } catch (err) {
      if (callback) callback.call({}, err);
    }
  })();
}

// Rewrite sqlite-specific SQL to MySQL equivalents
function rewriteSql(sql) {
  if (!sql) return sql;
  let s = sql;
  // INSERT OR IGNORE -> INSERT IGNORE
  s = s.replace(/INSERT\s+OR\s+IGNORE/gi, 'INSERT IGNORE');
  return s;
}

module.exports = { query, all, get, run, getPool };
