// wahano-insurance/server/seed/seedAbout.ts
//
// Standalone script that puts the content of src/insurance/data/home/about.json (English, Hindi
// and Hinglish) into the "aboutsections" collection. It is NOT run by server.ts. Run it manually
// from the project root:
//
//   npm run seed:about
//
// Safe to re-run: if the About section already exists in the database, it is left untouched (so
// edits made from /admin/about are not overwritten by this old content) and nothing is changed.
// To deliberately reset the About section back to the content below, run:
//
//   npm run seed:about -- --force
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import AboutSection, { ABOUT_SECTION_KEY, } from "../models/AboutSection.js";
// Copied from src/insurance/data/home/about.json
const ABOUT = {
    "eyebrow": {
        "en": "ABOUT WAHANO PROTECTION",
        "hi": "WAHANO सुरक्षा के बारे में",
        "hinglish": "ABOUT WAHANO PROTECTION"
    },
    "title": {
        "en": "Your dedication on the road. Your shield in difficult times",
        "hi": "सड़क पर आपका समर्पण। कठिन समय में आपका कवच",
        "hinglish": "Road Par Apki Mehnat. Mushkil Waqt Mein Apka Sahara"
    },
    "description": [
        {
            "en": "Drivers spend hours on the road every day earning and supporting their families. An unexpected accident can create financial pressure through medical expenses and loss of earning ability.",
            "hi": "ड्राइवर हर दिन घंटों सड़क पर काम करते हैं और अपने परिवार को सहारा देते हैं। अचानक हुई दुर्घटना मेडिकल खर्च और कमाई पर आर्थिक दबाव डाल सकती है।",
            "hinglish": "Drivers roz ghanton road par kaam karte hain aur apne parivaar ko support karte hain. Ek unexpected accident medical expenses aur earning par financial pressure create kar sakta hai."
        },
        {
            "en": "Wahano aims to make driver-focused protection easier to understand and accessible through a convenient digital experience.",
            "hi": "Wahano का उद्देश्य ड्राइवर-केंद्रित सुरक्षा को सरल भाषा में समझाना और डिजिटल माध्यम से आसानी से उपलब्ध बनाना है।",
            "hinglish": "Wahano ka aim driver-focused protection ko simple language me samjhana aur digital process ke through easily accessible banana hai."
        }
    ],
    "cta": {
        "label": {
            "en": "Explore Protection Plans",
            "hi": "सुरक्षा प्लान देखें",
            "hinglish": "Protection Plans Explore Karein"
        },
        "targetSection": "insurance-plans"
    },
    "quote": {
        "en": "You take care of the journey. Wahano helps you stay financially prepared for the unexpected.",
        "hi": "आप सफर संभालिए। अप्रत्याशित परिस्थितियों के लिए आर्थिक रूप से तैयार रहने में Wahano आपके साथ है।",
        "hinglish": "Aap safar sambhaliye. Unexpected situations ke liye financially prepared rehne me Wahano aapke saath hai."
    },
    "stats": [
        {
            "value": "24×7",
            "label": {
                "en": "Drivers on the road",
                "hi": "सड़क पर ड्राइवर",
                "hinglish": "Drivers road par"
            }
        },
        {
            "value": "100%",
            "label": {
                "en": "Digital-first experience",
                "hi": "डिजिटल-फर्स्ट अनुभव",
                "hinglish": "Digital-first experience"
            }
        },
        {
            "value": "1",
            "label": {
                "en": "Simple protection journey",
                "hi": "सरल सुरक्षा यात्रा",
                "hinglish": "Simple protection journey"
            }
        },
        {
            "value": "1 Place",
            "label": {
                "en": "Protection information",
                "hi": "सुरक्षा की जानकारी",
                "hinglish": "Protection information"
            }
        }
    ]
};
const seedAbout = async () => {
    try {
        await connectDB();
        const force = process.argv.includes("--force");
        const existing = await AboutSection.findOne({ key: ABOUT_SECTION_KEY });
        if (existing && !force) {
            console.log("Skipped: the About section already exists in the database.");
            console.log("Use `npm run seed:about -- --force` to overwrite it with the content of about.json.");
        }
        else if (existing) {
            existing.set(ABOUT);
            await existing.save();
            console.log("Updated: the About section was reset to the content of about.json.");
        }
        else {
            await AboutSection.create({ key: ABOUT_SECTION_KEY, ...ABOUT });
            console.log("Created: the About section was added to the database.");
        }
        await mongoose.disconnect();
        process.exit(0);
    }
    catch (error) {
        console.error("Error seeding About section:", error instanceof Error ? error.message : error);
        await mongoose.disconnect();
        process.exit(1);
    }
};
void seedAbout();
//# sourceMappingURL=seedAbout.js.map