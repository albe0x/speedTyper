const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./typing_game.db');

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS scores (
    userId TEXT,
    timeStamp INTEGER,
    elapsedTime INTEGER,

    letters_total INTEGER,
    letters_wrong INTEGER,
    letters_wrongNoCase INTEGER,
    letters_wpm REAL,

    words_total INTEGER,
    words_wrong INTEGER,
    words_wrongNoCase INTEGER,
    words_wpm REAL,

    PRIMARY KEY (userId, timeStamp)
  )`);
  db.run(`
    
    `  )
});

// Nel tuo endpoint /print
function addEntry(json) {
    const query = `   INSERT INTO scores (userId, timeStamp, elapsedTime, letters_total, letters_wrong, letters_wrongNoCase, letters_wpm, words_total, words_wrong, words_wrongNoCase, words_wpm)
                VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const lettersWpm = json.score.totalLetters / (json.elapsedTime/1000) * 60
    const wordsWpm = json.score.totalWords / (json.elapsedTime/1000) * 60

    const values = [
    json.userId,
    json.timeStamp,
    json.elapsedTime,
    json.score.totalLetters,
    json.score.wrongLetters,
    json.score.wrongLettersNoCase,
    lettersWpm,
    json.score.totalWords,
    json.score.wrongWords,
    json.score.wrongWordsNoCase,
    wordsWpm
  ];
    db.run(query, values, (err) => {
        if (err) {
            console.error("Error inserting data:", err.message);
        } else {
            console.log("Entry added successfully");
        }
    });
}

function getAll() {
    return new Promise((resolve, reject) => {
        db.all("SELECT * FROM scores ORDER BY words_wpm desc", [], (err, rows) => {
            if (err) {
                reject(err);
            } else {
                resolve(rows);
            }
        });
    });
}
    

module.exports = { addEntry, getAll };