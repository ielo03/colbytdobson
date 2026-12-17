// All rollups use the underlying attempt counts, including zero ratings.
const blank = () => ({pass:[0,0,0,0], serve:[0,0,0,0], misses:0});
const total = counts => counts.reduce((sum,n) => sum+n, 0);
const average = counts => total(counts)
    ? counts.reduce((sum,n,i) => sum+n*i, 0) / total(counts) : null;

export function summarize(rows) {
    const result = blank();
    for (const row of rows) {
        if (!row) continue;
        for (const skill of ['pass','serve']) {
            row[skill].forEach((n,i) => result[skill][i] += n);
        }
        result.misses += row.misses;
    }
    const {pass,serve,misses} = result;
    const passes = total(pass), serves = total(serve);
    return {...result, passes, serves, passAvg:average(pass), serveAvg:average(serve),
        positive:passes ? 100*(pass[2]+pass[3])/passes : null,
        perfect:passes ? 100*pass[3]/passes : null,
        serveIn:serves ? 100*(serves-misses)/serves : null};
}

export function historyBySession({sessions,ratings}) {
    const players = new Map();
    const data = new Map(sessions.map(s => [String(s.sessionId), {
        ...s, id:String(s.sessionId), scores:new Map([['team',blank()]])
    }]));
    for (const row of ratings) {
        const session = data.get(String(row.sessionId));
        if (!session) continue;
        const id = String(row.playerId);
        const {scores} = session;
        const buckets = [scores.get('team')];
        if (row.playerId != null) {
            players.set(id,row.playerName || 'Player ' + id);
            if (!scores.has(id)) scores.set(id,blank());
            buckets.push(scores.get(id));
        }
        for (const bucket of buckets) {
            bucket[row.skill][row.rating] += Number(row.attempts);
            bucket.misses += Number(row.misses);
        }
    }
    return {sessions:[...data.values()], players:new Map([...players].sort((a,b)=>a[1].localeCompare(b[1])))};
}

export function exportRows(rows) {
    const escape = value => {
        let text = String(value ?? '');
        if (/^\s*[=+@-]/.test(text)) text = "'" + text;
        return '"' + text.replaceAll('"','""') + '"';
    };
    return rows.map(row => row.map(escape).join(',')).join('\r\n');
}
