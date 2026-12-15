import { test } from "node:test";
import assert from "node:assert/strict";
import { Types } from "mongoose";
import { Batch, Payment, Wallet } from "../server/modules/finance/models.ts";
import { Trial, Ride, Review } from "../server/modules/reviews/models.ts";

const id = new Types.ObjectId();
test("reject invalid balances and trial usage", async () => {
  await assert.rejects(
    new Wallet({ driver: id, unused: -1 }).validate(),
    /unused/,
  );
  await assert.rejects(
    new Batch({
      wallet: id,
      payment: id,
      rules: id,
      unlockAt: new Date(),
      issued: 3,
      remaining: 4,
    }).validate(),
    /Balance exceeds/,
  );
  await assert.rejects(
    new Trial({
      driver: id,
      allocated: 3,
      used: 4,
      kind: "default",
      rules: id,
    }).validate(),
    /Cannot exceed/,
  );
});
test("free and unverified orders cannot earn commission", async () => {
  const p = new Payment({
    driver: id,
    service: id,
    rules: id,
    partner: id,
    source: "agent",
    gateway: "razorpay",
    orderId: "example",
    status: "free",
    pricePaise: 100,
    discountPaise: 100,
    taxPaise: 0,
    walletPaise: 0,
    amountPaise: 0,
    costPaise: 0,
    commissionPaise: 1,
  });
  await assert.rejects(p.validate(), /verified partner sale/);
  p.commissionPaise = 0;
  await p.validate();
  p.status = "successful";
  await assert.rejects(p.validate(), /verification/);
});
test("ride association is exclusive and private fields require explicit selection", async () => {
  const ride = new Ride({
    driver: id,
    vehicle: id,
    rideId: "test",
    trial: id,
    subscription: id,
    startedAt: new Date(),
    status: "ongoing",
    start: { address: "Noida", lat: 28.6, lng: 77.3 },
  });
  await assert.rejects(ride.validate(), /trial or subscription/);
  for (const field of ["passengerName", "passengerMobile", "internalRemarks"])
    assert.equal(Review.schema.path(field).options.select, false);
});
