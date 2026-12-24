import { test } from "node:test";
import assert from "node:assert/strict";
import { formatPlace, resolveAddress } from "./src/location/address.ts";

const fix = {status:"ok",lat:12,lng:73,accuracy:13,capturedAt:100};
const active = () => true;

test("structured address supports locality, district, city, state, PIN and India default", () => {
  const place = formatPlace({
    name:" 11 Park Road ",streetNumber:"11",street:"Park Road",district:"Central",
    subregion:"West",city:" Example ",region:"Test State",postalCode:"123456"
  });
  assert.equal(place.address,"11 Park Road, Central, Example, West, Test State, 123456, India");
  assert.equal(place.locality,"Central");
  assert.equal(place.district,"West");
  assert.equal(place.postalCode,"123456");
  assert.equal(formatPlace({city:"Paris",isoCountryCode:"FR"}).country,"FR");
  assert.equal(formatPlace({country:"India"}),null);
});

test("prefer formatted addresses, trim whitespace and respect ride API length", () => {
  assert.equal(formatPlace({formattedAddress:"  रोड  3\n शहर "}).address,"रोड 3 शहर");
  assert.equal(formatPlace({formattedAddress:"a".repeat(510)}).address.length,500);
});

test("resolve each fresh point separately and skip empty candidates", async () => {
  const lookup = async ({latitude,longitude}) => [{},{city:String(latitude)+"/"+longitude}];
  const start = await resolveAddress(fix,lookup,active);
  const end = await resolveAddress({...fix,lat:13},lookup,active);
  assert.equal(start.place.city,"12/73");
  assert.equal(end.place.city,"13/73");
});

test("offline, empty or timed-out lookups retain coordinates without guessing an address", async () => {
  for (const lookup of [async()=>[],async()=>{throw Error("offline");},()=>new Promise(()=>{})]) {
    assert.deepEqual(await resolveAddress(fix,lookup,active,5),
      {...fix,address:"Address unavailable",place:null});
  }
});

test("no lookup in background and discard result on session change", async () => {
  let calls=0;
  const lookup=async()=>{calls++;return [{city:"Example"}];};
  assert.deepEqual(await resolveAddress(fix,lookup,()=>false),{status:"inactive"});
  assert.equal(calls,0);
  assert.deepEqual(await resolveAddress(fix,lookup,()=>calls===0),{status:"inactive"});
  assert.equal(calls,1);
});
