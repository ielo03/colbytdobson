import test from 'node:test';
import assert from 'node:assert/strict';
import {historyBySession, summarize, exportRows} from '../public/scripts/ratingHistory.js';

const {sessions,players} = historyBySession({
    sessions:[1,2,3].map(sessionId=>({sessionId})),
    ratings:[
        [1,1,'pass',0,1,0], [1,2,'serve',3,1,0],
        [2,1,'pass',3,3,0], [2,2,'serve',1,3,0], [2,2,'serve',0,2,2]
    ].map(([sessionId,playerId,skill,rating,attempts,misses])=>({
        sessionId,playerId,playerName:'Same name',skill,rating,
        attempts:String(attempts),misses:String(misses)
    }))
});
const stats = (id,selection=sessions) => summarize(selection.map(s=>s.scores.get(id)));
test('weighted team rates exclude missed serves from passing',()=>{
    const team=stats('team');
    assert.equal(team.serveAvg,1);
    assert.equal(team.passAvg,2.25);
    assert.equal(team.positive,75);
    assert.equal(team.perfect,75);
    assert.equal(team.serveIn,400/6);
    assert.equal(team.misses,2);
    assert.deepEqual(team.pass,[1,0,0,3]);
});
test('zero ratings, no attempts, duplicate names and filtered sessions stay distinct',()=>{
    assert.equal(players.size,2);
    assert.equal(stats('1',sessions.slice(0,1)).passAvg,0);
    assert.equal(stats('1',sessions.slice(1)).passAvg,3);
    assert.equal(stats('1').serveIn,null);
    assert.equal(stats('2').passAvg,null);
    assert.equal(stats('team',sessions.slice(2)).serveAvg,null);
    assert.equal(stats('team',[]).passes,0);
});
test('CSV quotes names and neutralizes spreadsheet formulas',()=>{
    assert.equal(exportRows([['a,"b"', '=5',null]]), `"a,""b""","'=5",""`);
});
