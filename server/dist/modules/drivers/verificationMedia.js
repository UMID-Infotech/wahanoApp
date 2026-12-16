import multer from "multer";
import { model, Schema, Types } from "mongoose";
import { Profile, Vehicle } from "../operations/models.js";
import { settings } from "../notifications/settings.js";
import { enqueueEmail } from "../notifications/email.js";
import User from "../users/User.js";
// One private document per file. Never put verification evidence in public assets.
const files = model("DriverEvidence", new Schema({
    driver: { type: Schema.Types.ObjectId, required: true, index: true },
    slot: { type: String, required: true },
    mime: String,
    bytes: { type: Buffer, required: true, select: false },
}, { timestamps: true }));
const photos = ["front", "rear", "left", "right"];
const slots = [...photos, "licence", "video"];
const mb = 1024 * 1024;
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { files: 6, fields: 6, fieldSize: 256, fileSize: 12 * mb },
}).fields(slots.map((name) => ({
    name: name === "licence" ? "licencePhoto" : name,
    maxCount: 1,
})));
const parse = (req, res, next) => upload(req, res, (err) => {
    if (err) {
        res.status(400).json({
            message: "Use one file per slot, up to 5 MB per photo and 12 MB for video.",
        });
        return;
    }
    next();
});
function valid(file, video) {
    const b = file.buffer;
    if (b.length < 16)
        return false;
    if (video)
        return ((file.mimetype === "video/mp4" && b.toString("ascii", 4, 8) === "ftyp") ||
            (file.mimetype === "video/webm" && b.readUInt32BE(0) === 0x1a45dfa3));
    return (b.length <= 5 * mb &&
        ((file.mimetype === "image/jpeg" && b.readUIntBE(0, 3) === 0xffd8ff) ||
            (file.mimetype === "image/png" &&
                b.subarray(0, 8).toString("hex") === "89504e470d0a1a0a") ||
            (file.mimetype === "image/webp" &&
                b.toString("ascii", 0, 4) === "RIFF" &&
                b.toString("ascii", 8, 12) === "WEBP")));
}
export const media = async (req, res) => {
    const slot = req.params.slot;
    const driver = req.user.role === "admin" ? req.params.id : String(req.user._id);
    if (!driver || !slots.includes(slot)) {
        res.sendStatus(404);
        return;
    }
    const p = await Profile.findOne({ driver }).select("+licenceFile");
    const vehicle = p && (await Vehicle.findOne({ _id: p.vehicle, driver }).select("+video"));
    const ref = slot === "licence" ? p?.licenceFile : vehicle?.[slot];
    if (!ref || !/^private:[a-f0-9]{24}$/.test(ref)) {
        res.sendStatus(404);
        return;
    }
    const file = await files
        .findOne({ _id: ref.slice(8), driver, slot })
        .select("+bytes");
    if (!file?.mime) {
        res.sendStatus(404);
        return;
    }
    res
        .set({
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'",
        "Cache-Control": "private, no-store",
        "Accept-Ranges": "bytes",
    })
        .type(file.mime);
    const size = file.bytes.length;
    if (req.headers.range) {
        const range = req.range(size);
        const part = Array.isArray(range) && range.type === "bytes" ? range[0] : null;
        if (!part) {
            res
                .status(416)
                .set("Content-Range", "bytes */" + size)
                .end();
            return;
        }
        res
            .status(206)
            .set("Content-Range", `bytes ${part.start}-${part.end}/${size}`)
            .send(file.bytes.subarray(part.start, part.end + 1));
        return;
    }
    res.send(file.bytes);
};
const save = async (req, res) => {
    const driver = req.user._id;
    const field = (key) => typeof req.body?.[key] === "string" ? String(req.body[key]).trim() : "";
    const licence = field("licence").toUpperCase(), registration = field("registration").replace(/[ -]/g, "").toUpperCase(), category = field("category"), make = field("make"), date = field("validUntil"), validUntil = new Date(date + "T00:00:00Z");
    if (!/^[A-Z0-9 -]{5,32}$/.test(licence) ||
        !/[0-9]/.test(licence) ||
        !/^([A-Z0-9]){4,16}$/.test(registration) ||
        !make ||
        make.length > 80 ||
        !category ||
        category.length > 40 ||
        !Number.isFinite(+validUntil) ||
        validUntil.toISOString().slice(0, 10) !== date ||
        +validUntil + 86400000 - 19800000 <= Date.now()) {
        res.status(400).json({
            message: "Enter a valid licence number, current expiry date and vehicle details.",
        });
        return;
    }
    const input = (req.files ?? {});
    const incoming = slots.flatMap((slot) => {
        const file = input[slot === "licence" ? "licencePhoto" : slot]?.[0];
        return file ? [{ slot, file }] : [];
    });
    if (photos.some((slot) => !input[slot]?.length) ||
        incoming.some(({ slot, file }) => !valid(file, slot === "video"))) {
        res.status(400).json({
            message: "Upload all four vehicle photos (JPG, PNG or WebP, max 5 MB each). Video must be MP4 or WebM.",
        });
        return;
    }
    const current = await Profile.findOne({ driver }).select("+licenceFile");
    const old = current &&
        (await Vehicle.findOne({ _id: current.vehicle, driver }).select("+video"));
    if (current &&
        (!old ||
            current.status !== "rejected" ||
            field("revision") !== current.updatedAt.toISOString())) {
        res.status(409).json({
            message: "Only a rejected profile can be submitted again. Refresh this page.",
        });
        return;
    }
    const vehicle = old?._id ?? new Types.ObjectId();
    const lock = new Date(Date.now() + 120000);
    if (current) {
        const locked = await Profile.updateOne({
            _id: current._id,
            driver,
            status: "rejected",
            updatedAt: current.updatedAt,
            $or: [
                { submittingUntil: null },
                { submittingUntil: { $lt: new Date() } },
            ],
        }, { $set: { submittingUntil: lock } }, { timestamps: false });
        if (!locked.modifiedCount) {
            res.status(409).json({ message: "This submission is being processed." });
            return;
        }
    }
    const docs = incoming.map(({ slot, file }) => ({
        _id: new Types.ObjectId(),
        driver,
        slot,
        mime: file.mimetype,
        bytes: file.buffer,
    }));
    const links = Object.fromEntries(docs.map((f) => [f.slot, "private:" + f._id]));
    const values = {
        registration,
        category,
        make,
        front: links.front,
        rear: links.rear,
        left: links.left,
        right: links.right,
        video: links.video ?? null,
    };
    let committed = false, vehicleWritten = false;
    const status = current ? "resubmitted" : "pending";
    try {
        await files.insertMany(docs);
        if (old)
            await Vehicle.updateOne({ _id: vehicle, driver }, { $set: values }, { runValidators: true }).orFail();
        else
            await Vehicle.create({ _id: vehicle, driver, ...values });
        vehicleWritten = true;
        const data = {
            licence,
            validUntil,
            licenceFile: links.licence ?? null,
            status,
        };
        if (current)
            await Profile.updateOne({ _id: current._id, driver, status: "rejected", submittingUntil: lock }, { $set: data, $unset: { submittingUntil: 1 } }, { runValidators: true }).orFail();
        else
            await Profile.create({ driver, vehicle, active: true, ...data });
        committed = true;
    }
    catch (err) {
        if (err.code === 11000) {
            res
                .status(409)
                .json({ message: "Vehicle or profile already registered." });
            return;
        }
        throw err;
    }
    finally {
        if (!committed) {
            if (vehicleWritten) {
                if (!old)
                    await Vehicle.deleteOne({ _id: vehicle, driver });
                else
                    await Vehicle.updateOne({ _id: vehicle, driver, front: links.front }, {
                        $set: {
                            registration: old.registration,
                            make: old.make,
                            category: old.category,
                            front: old.front ?? null,
                            rear: old.rear ?? null,
                            left: old.left ?? null,
                            right: old.right ?? null,
                            video: old.video ?? null,
                        },
                    });
            }
            await files.deleteMany({ driver, _id: { $in: docs.map((d) => d._id) } });
            if (current)
                await Profile.updateOne({ _id: current._id, submittingUntil: lock }, { $unset: { submittingUntil: 1 } }, { timestamps: false });
        }
    }
    if (old) {
        const retired = [
            old.front,
            old.rear,
            old.left,
            old.right,
            old.video,
            current?.licenceFile,
        ].flatMap((x) => x && /^private:[a-f0-9]{24}$/.test(x) ? [x.slice(8)] : []);
        await files
            .deleteMany({ driver, _id: { $in: retired } })
            .catch(() => console.error("Evidence cleanup pending"));
    }
    await User.updateOne({ _id: driver, role: "driver" }, {
        $set: {
            "driverProfile.vehicleNumber": registration,
            "driverProfile.licenseNumber": licence,
            "driverProfile.licenseExpiry": validUntil,
        },
    });
    if (settings.mode !== "disabled")
        await enqueueEmail({
            key: String(vehicle) + ":" + links.front,
            event: "admin.driver." + status,
            title: current
                ? "Driver profile resubmitted"
                : "Driver profile submitted",
            summary: "Open Drivers in the admin panel to verify the submission.",
            at: new Date(),
        }, settings).catch(() => console.error("Driver notification unavailable"));
    res.status(201).json({ success: true, status });
};
export const submit = [parse, save];
//# sourceMappingURL=verificationMedia.js.map