const fs = require('fs');
const path = require('path');

class DataManager {
    constructor() {
        this.dataDir = path.join(__dirname, '../data');
        this.files = {
            challenges: path.join(this.dataDir, 'challenges.json'),
            teams: path.join(this.dataDir, 'teams.json'),
            config: path.join(this.dataDir, 'config.json')
        };
    }

    _read(filePath) {
        try {
            if (!fs.existsSync(filePath)) {
                return null;
            }
            const data = fs.readFileSync(filePath, 'utf8');
            return JSON.parse(data);
        } catch (error) {
            console.error(`Error reading file ${filePath}:`, error);
            return null;
        }
    }

    _write(filePath, data) {
        try {
            fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
            return true;
        } catch (error) {
            console.error(`Error writing file ${filePath}:`, error);
            return false;
        }
    }

    getChallenges() {
        return this._read(this.files.challenges) || [];
    }

    saveChallenges(challenges) {
        return this._write(this.files.challenges, challenges);
    }

    getTeams() {
        return this._read(this.files.teams) || {};
    }

    saveTeams(teams) {
        return this._write(this.files.teams, teams);
    }

    getConfig() {
        return this._read(this.files.config) || {};
    }
}

module.exports = new DataManager();
