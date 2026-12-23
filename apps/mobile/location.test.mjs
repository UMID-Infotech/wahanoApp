import { test } from "node:test";
import assert from "node:assert/strict";
import { captureLocation } from "./src/location/capture.ts";

const granted = { granted: true, canAskAgain: true };
const fix = () => ({
  timestamp: Date.now(),
  coords: { latitude: 12, longitude: 73, accuracy: 8 },
});
const device = {
  active: () => true,
  permission: async () => granted,
  request: async () => granted,
  enabled: async () => true,
  position: async () => fix(),
};

test("each request gets a new fix and keeps accuracy and timestamp", async () => {
  let calls = 0;
  const source = { ...device, position: async () => {
    const result = fix();
    result.coords.latitude += ++calls;
    return result;
  }};
  const first = await captureLocation(source);
  const second = await captureLocation(source);
  assert.equal(first.lat, 13);
  assert.equal(second.lat, 14);
  assert.equal(first.lng, 73);
  assert.equal(first.accuracy, 8);
  assert.ok(first.capturedAt > 0);
});

test("request foreground access before reading a position", async () => {
  let requests = 0;
  const result = await captureLocation({
    ...device,
    permission: async () => ({granted:false, canAskAgain:true}),
    request: async () => { requests++; return granted; },
  });
  assert.equal(requests, 1);
  assert.equal(result.status, "ok");
});

test("no position access after denial, permanent block, disabled GPS or backgrounding", async () => {
  let reads = 0;
  const source = {...device, position: async () => { reads++; return fix(); }};
  for (const canAskAgain of [true, false]) {
    let requests = 0;
    const permission = async () => ({granted:false,canAskAgain});
    const result = await captureLocation({...source, permission,
      request: async () => { requests++; return permission(); }});
    assert.equal(result.status, canAskAgain ? "denied" : "blocked");
    assert.equal(requests, canAskAgain ? 1 : 0);
  }
  assert.equal((await captureLocation({...source, enabled:async()=>false})).status,"disabled");
  assert.equal((await captureLocation({...source, active:()=>false})).status,"inactive");
  assert.equal(reads,0);
});

test("drop late, invalid and stale fixes without exposing coordinates", async () => {
  for (const position of [
    async () => ({...fix(),timestamp:Date.now()-60000}),
    async () => ({...fix(),coords:{latitude:100,longitude:0}}),
    async () => { throw Error("provider error"); },
  ]) assert.deepEqual(await captureLocation({...device,position}),{status:"unavailable"});
  assert.deepEqual(await captureLocation({...device,position:()=>new Promise(()=>{})},5),{status:"timeout"});
  let active = true;
  assert.deepEqual(await captureLocation({...device,active:()=>active, position:async()=>{
    active = false;return fix();
  }}),{status:"inactive"});
});
