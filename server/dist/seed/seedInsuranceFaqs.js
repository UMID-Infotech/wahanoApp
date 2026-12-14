// wahano-insurance/server/seed/seedInsuranceFaqs.ts
//
// Standalone script that puts the FAQs of src/insurance/data/home/faq.json (English, Hindi and
// Hinglish) into the "insurancefaqs" collection. It is NOT run by server.ts. Run it manually
// from the project root:
//
//   npm run seed:insurance-faqs
//
// Safe to re-run: FAQs are matched by their `id`. Existing FAQs are left untouched (so edits and
// deletions made from /admin/faqs are not overwritten by this old content), and only missing
// ones are inserted.
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import InsuranceFaq from "../models/insuranceFaqs.js";
// Copied from src/insurance/data/home/faq.json -> "faqs"
const FAQS = [
    {
        "id": "what-is-safar-suraksha",
        "question": {
            "hinglish": "Safar Suraksha kya hai?",
            "hi": "सफर सुरक्षा क्या है?",
            "en": "What is Safar Suraksha?"
        },
        "answer": {
            "hinglish": "Safar Suraksha drivers ke liye available protection plans ko samajhne aur suitable plan explore karne ka ek simple platform experience hai.",
            "hi": "सफर सुरक्षा ड्राइवरों के लिए उपलब्ध सुरक्षा प्लान को समझने और उपयुक्त प्लान देखने का एक सरल प्लेटफॉर्म अनुभव है।",
            "en": "Safar Suraksha provides drivers with a simple way to understand and explore available protection plans."
        }
    },
    {
        "id": "who-is-it-for",
        "question": {
            "hinglish": "Ye protection kis ke liye hai?",
            "hi": "यह सुरक्षा किसके लिए है?",
            "en": "Who is this protection designed for?"
        },
        "answer": {
            "hinglish": "Available plans primarily drivers aur unki protection needs ko dhyan mein rakhkar present kiye ja rahe hain. Exact eligibility selected plan ke applicable terms par depend karegi.",
            "hi": "उपलब्ध प्लान मुख्य रूप से ड्राइवरों और उनकी सुरक्षा आवश्यकताओं को ध्यान में रखकर प्रस्तुत किए जाते हैं। वास्तविक पात्रता चुने गए प्लान की लागू शर्तों पर निर्भर करेगी।",
            "en": "Available plans are presented primarily around driver protection needs. Actual eligibility depends on the applicable terms of the selected plan."
        }
    },
    {
        "id": "accident-support",
        "question": {
            "hinglish": "Accident hone par kya support mil sakta hai?",
            "hi": "दुर्घटना होने पर क्या सहायता मिल सकती है?",
            "en": "What support may be available after an accident?"
        },
        "answer": {
            "hinglish": "Support selected protection plan ke benefits par depend karega. Accident protection, eligible medical expenses aur disability-related benefits jaise features applicable plan mein available ho sakte hain.",
            "hi": "सहायता चुने गए सुरक्षा प्लान के लाभों पर निर्भर करेगी। दुर्घटना सुरक्षा, पात्र मेडिकल खर्च और विकलांगता से जुड़े लाभ जैसे फीचर लागू प्लान में उपलब्ध हो सकते हैं।",
            "en": "Support depends on the selected plan. Features may include accident protection, eligible medical expense benefits and disability-related benefits, subject to the applicable plan terms."
        }
    },
    {
        "id": "how-to-start-claim",
        "question": {
            "hinglish": "Claim kaise initiate kiya jata hai?",
            "hi": "क्लेम कैसे शुरू किया जाता है?",
            "en": "How is a claim initiated?"
        },
        "answer": {
            "hinglish": "Claim ke case mein relevant support channel ko inform karna aur required documents provide karna hota hai. Exact process aur documents applicable plan ke according vary kar sakte hain.",
            "hi": "क्लेम की स्थिति में संबंधित सहायता चैनल को सूचित करना और आवश्यक दस्तावेज़ उपलब्ध कराना होता है। वास्तविक प्रक्रिया और दस्तावेज़ लागू प्लान के अनुसार अलग हो सकते हैं।",
            "en": "A claim generally involves informing the relevant support channel and providing required documents. The exact process and documentation may vary according to the applicable plan."
        }
    },
    {
        "id": "every-accident-covered",
        "question": {
            "hinglish": "Kya har accident automatically covered hota hai?",
            "hi": "क्या हर दुर्घटना अपने आप कवर होती है?",
            "en": "Is every accident automatically covered?"
        },
        "answer": {
            "hinglish": "Nahi. Coverage eligibility, benefit limits, exclusions, documentation aur applicable policy conditions par depend karti hai. Plan details ko purchase se pehle carefully check karein.",
            "hi": "नहीं। कवरेज पात्रता, लाभ सीमाओं, अपवर्जन, दस्तावेज़ और लागू पॉलिसी शर्तों पर निर्भर करती है। खरीदने से पहले प्लान विवरण ध्यान से देखें।",
            "en": "No. Coverage depends on eligibility, benefit limits, exclusions, documentation and applicable policy conditions. Review the plan details carefully before purchase."
        }
    },
    {
        "id": "where-to-check-details",
        "question": {
            "hinglish": "Plan ki complete details kahan check kar sakte hain?",
            "hi": "प्लान की पूरी जानकारी कहां देख सकते हैं?",
            "en": "Where can I check complete plan details?"
        },
        "answer": {
            "hinglish": "Wahano Safar Suraksha Plans section mein Explore More par click karke selected plan ke benefits, important information aur applicable conditions detail mein dekh sakte hain.",
            "hi": "वाहनो सफर सुरक्षा प्लान सेक्शन में Explore More पर क्लिक करके चुने गए प्लान के लाभ, महत्वपूर्ण जानकारी और लागू शर्तें विस्तार से देख सकते हैं।",
            "en": "Use Explore More in the Wahano Safar Suraksha Plans section to review the selected plan's benefits, important information and applicable conditions."
        }
    }
];
const seedInsuranceFaqs = async () => {
    try {
        await connectDB();
        // Continue numbering after the FAQs that already exist
        const last = await InsuranceFaq.findOne().sort({ order: -1 }).select("order");
        let nextOrder = (last?.order ?? -1) + 1;
        let created = 0;
        let skipped = 0;
        for (const item of FAQS) {
            const exists = await InsuranceFaq.exists({ id: item.id });
            if (exists) {
                console.log(`Skipped (already exists): ${item.id}`);
                skipped += 1;
                continue;
            }
            await InsuranceFaq.create({
                id: item.id,
                question: item.question,
                answer: item.answer,
                order: nextOrder,
            });
            nextOrder += 1;
            created += 1;
            console.log(`Created: ${item.id}`);
        }
        console.log(`\nDone. Created: ${created}, skipped: ${skipped}, total in seed: ${FAQS.length}`);
        await mongoose.disconnect();
        process.exit(0);
    }
    catch (error) {
        console.error("Error seeding insurance FAQs:", error instanceof Error ? error.message : error);
        await mongoose.disconnect();
        process.exit(1);
    }
};
void seedInsuranceFaqs();
//# sourceMappingURL=seedInsuranceFaqs.js.map