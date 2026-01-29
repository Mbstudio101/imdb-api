const fs = require('fs');
const readline = require('readline');
const { Client } = require('pg');
require('dotenv').config();

// Database connection
const client = new Client({
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'imdb'
});

// Load TSV file and insert into database
async function loadTSVToDB(filename, tableName, processor) {
  return new Promise((resolve, reject) => {
    const fileStream = fs.createReadStream(filename);
    const rl = readline.createInterface({
      input: fileStream,
      crlfDelay: Infinity
    });

    let isFirstLine = true;
    let headers = [];
    let count = 0;
    let batchSize = 1000;
    let batch = [];

    rl.on('line', (line) => {
      if (isFirstLine) {
        headers = line.split('\t');
        isFirstLine = false;
        return;
      }

      const values = line.split('\t');
      const record = {};
      headers.forEach((header, index) => {
        record[header] = values[index] || null;
      });

      const processed = processor(record);
      if (processed) {
        batch.push(processed);
        count++;

        if (batch.length >= batchSize) {
          insertBatch(tableName, batch).catch(reject);
          batch = [];
        }

        if (count % 100000 === 0) {
          console.log(`  Loaded ${count} records from ${filename}...`);
        }
      }
    });

    rl.on('close', async () => {
      // Insert remaining records
      if (batch.length > 0) {
        await insertBatch(tableName, batch);
      }
      console.log(`✓ Loaded ${filename} (${count} total records)`);
      resolve();
    });

    rl.on('error', reject);
  });
}

// Insert batch of records
async function insertBatch(tableName, records) {
  if (records.length === 0) return;

  try {
    if (tableName === 'titles') {
      for (const record of records) {
        await client.query(
          `INSERT INTO titles (tconst, titleType, primaryTitle, originalTitle, isAdult, startYear, endYear, runtimeMinutes, genres)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
           ON CONFLICT (tconst) DO UPDATE SET updated_at = CURRENT_TIMESTAMP`,
          [record.tconst, record.titleType, record.primaryTitle, record.originalTitle, record.isAdult, 
           record.startYear, record.endYear, record.runtimeMinutes, record.genres]
        );
      }
    } else if (tableName === 'ratings') {
      for (const record of records) {
        await client.query(
          `INSERT INTO ratings (tconst, averageRating, numVotes)
           VALUES ($1, $2, $3)
           ON CONFLICT (tconst) DO UPDATE SET numVotes = $3, averageRating = $2, updated_at = CURRENT_TIMESTAMP`,
          [record.tconst, record.averageRating, record.numVotes]
        );
      }
    } else if (tableName === 'names') {
      for (const record of records) {
        await client.query(
          `INSERT INTO names (nconst, primaryName, birthYear, deathYear, primaryProfession)
           VALUES ($1, $2, $3, $4, $5)
           ON CONFLICT (nconst) DO UPDATE SET updated_at = CURRENT_TIMESTAMP`,
          [record.nconst, record.primaryName, record.birthYear, record.deathYear, record.primaryProfession]
        );
      }
    }
  } catch (error) {
    console.error('Insert error:', error.message);
    throw error;
  }
}

// Main migration function
async function migrate() {
  try {
    console.log('🚀 Starting IMDB PostgreSQL Migration');
    console.log('=====================================\n');

    // Connect to database
    console.log('Connecting to PostgreSQL...');
    await client.connect();
    console.log('✓ Connected\n');

    // Create schema
    console.log('Creating database schema...');
    const schema = fs.readFileSync(__dirname + '/schema.sql', 'utf8');
    await client.query(schema);
    console.log('✓ Schema created\n');

    // Load ratings (smallest file first)
    console.log('Loading ratings...');
    await loadTSVToDB('../title.ratings.tsv', 'ratings', (record) => ({
      tconst: record.tconst,
      averageRating: parseFloat(record.averageRating),
      numVotes: parseInt(record.numVotes)
    }));

    // Load titles
    console.log('\nLoading titles...');
    await loadTSVToDB('../title.basics.tsv', 'titles', (record) => ({
      tconst: record.tconst,
      titleType: record.titleType,
      primaryTitle: record.primaryTitle,
      originalTitle: record.originalTitle,
      isAdult: record.isAdult === '1',
      startYear: record.startYear === '\\N' ? null : parseInt(record.startYear),
      endYear: record.endYear === '\\N' ? null : parseInt(record.endYear),
      runtimeMinutes: record.runtimeMinutes === '\\N' ? null : parseInt(record.runtimeMinutes),
      genres: record.genres === '\\N' ? null : record.genres
    }));

    // Load names
    console.log('\nLoading names (people)...');
    await loadTSVToDB('../name.basics.tsv', 'names', (record) => ({
      nconst: record.nconst,
      primaryName: record.primaryName,
      birthYear: record.birthYear === '\\N' ? null : parseInt(record.birthYear),
      deathYear: record.deathYear === '\\N' ? null : parseInt(record.deathYear),
      primaryProfession: record.primaryProfession === '\\N' ? null : record.primaryProfession
    }));

    // Update metadata
    console.log('\nUpdating metadata...');
    const titleCount = await client.query('SELECT COUNT(*) FROM titles');
    const nameCount = await client.query('SELECT COUNT(*) FROM names');
    
    await client.query(
      `UPDATE metadata SET value = $1 WHERE key = 'total_titles'`,
      [titleCount.rows[0].count.toString()]
    );
    await client.query(
      `UPDATE metadata SET value = $1 WHERE key = 'total_people'`,
      [nameCount.rows[0].count.toString()]
    );

    console.log(`✓ Metadata updated`);
    console.log(`  Total titles: ${titleCount.rows[0].count}`);
    console.log(`  Total people: ${nameCount.rows[0].count}`);

    console.log('\n✅ Migration complete!');
    console.log('\nYou can now:');
    console.log('  1. Start the API: npm start');
    console.log('  2. Test with: curl http://localhost:3000/api/health\n');

  } catch (error) {
    console.error('❌ Migration error:', error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

// Run migration
migrate();
