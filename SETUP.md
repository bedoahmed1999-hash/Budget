# ميزانية البيت — خطوات التركيب

المطلوب: حساب GitHub + مشروع Firebase (مجاني). كل الخطوات من المتصفح، مش محتاج برامج.
الواجهة بتفتح إنجليزي، وتقدر تحوّلها عربي من **Settings → Language**.

## 0) إعداد Firebase
اتبع ملف **SETUP-FIREBASE.md** خطوة بخطوة. الـ config بيتحط في ملف `firebase-config.js`، مش في `index.html`.

## 1) مشروع Firebase جديد
1. افتح [console.firebase.google.com](https://console.firebase.google.com) → **Add project** → سمّيه مثلاً `family-budget`.
2. **Build → Authentication → Get started → Sign-in method** → فعّل **Email/Password** (سيب Email link مقفول).
3. **Build → Firestore Database → Create database** → **Production mode** → اختار أقرب مكان ليك.
4. تبويب **Rules**: امسح الموجود والصق محتوى ملف **firestore.rules** → **Publish**.
5. **Project settings** (الترس) → **Your apps** → **Web (</>)** → سجّل تطبيق → خُد `apiKey` و `projectId` و `authDomain` و `appId`.

## 2) حط الإعدادات في index.html
افتح `index.html` بأي محرر، وفي أول الـ `<script>` هتلاقي:

```
var FIREBASE = {
  apiKey:     "PASTE_API_KEY",
  authDomain: "PASTE_PROJECT_ID.firebaseapp.com",
  projectId:  "PASTE_PROJECT_ID",
  appId:      "PASTE_APP_ID"
};
```

بدّل القيم باللي نسختها. متغيّرش أسماء الحقول ولا تاخد config من مشروع تاني.

## 3) ارفع الملفات على GitHub
1. repository جديد اسمه `family-budget`.
2. **Add file → Upload files** وارفع: `index.html`، `manifest.json`، `sw.js`، `icon-192.png`، `icon-512.png`.
3. **Settings → Pages** → Branch: `main` / `/ (root)` → **Save**.
4. اللينك هيبقى: `https://USERNAME.github.io/family-budget/`

## 4) سمّح الدومين في Firebase
**Authentication → Settings → Authorized domains → Add domain** → `USERNAME.github.io` → **Add**.

## 5) أول تشغيل
افتح اللينك → **Create new account** → إيميلك وباسورد (6 حروف على الأقل). الحساب ده هو اللي بيحفظ أرقامك.
على أي جهاز تاني: نفس اللينك → **Sign in** بنفس الإيميل والباسورد → الأرقام بتنزل لوحدها.

## 6) ركّبه كأبليكيشن
- **iPhone (Safari)**: زرار المشاركة → **Add to Home Screen**.
- **Android (Chrome)**: ⋮ → **Install app**.

## 7) استورد شيتك القديم (مرة واحدة)
1. افتح **Settings → Import from file**.
2. اختار ملف `family-budget-import-2025-2026.json`.
3. هيضاف كل شهر لوحده: المصروف مقسوم على البنود، والدخل على 3 مصادر، والتوفير في سطر التوفير.
4. الاستيراد **بيدمج** مش بيمسح: لو دخلت حركات قبل كده بتفضل.

المهم تعرفه: الشيت القديم اتقرأ من جدول الشهر (Actual) مش من سجل الأيام، يعني كل شهر إجمالي كل بند في سطر واحد بتاريخ آخر يوم في الشهر. سجل الأيام في شيتك مش متطابق مع الجدول (يناير 2025 مثلاً 9,692 في السجل مقابل 12,392 في الجدول)، فاعتمدت الجدول.

## 8) البنود والدخل
- **Budget** → **Expense categories**: تغيّر اسم أي بند، تدمجه في بند تاني (⇄)، أو تمسحه. الحركات بتمشي مع البند بالـ id، فمفيش تاريخ بيضيع. لو مسحت بند حركاته تتنقل على **Unexpected expenses**.
- **بنود تحت بنود**: زرار ＋ جانب أي بند يضيف بند فرعي تحته، ومستويين بالكتير (مجموعة ← بند ← بند فرعي)، زي Home & Bills ← Bills ← Electricity / Water / Gas / Internet / Landline. البند الأب بيجمع أرقام اللي تحته + أي حركة تتسجل عليه هو. لو مسحت بند، اللي تحته بيطلع لمستوى الأب بتاعه وحركاته ما بتضيعش.
- **Income sources**: تضيف وتغيّر أسماء مصادر الدخل زي ما تحب (راتب، شغل حر، إيجار…).

## 9) المشتريات الكبيرة والأقساط
**Budget → Big purchases & installments → New plan**: اكتب الحاجة، السعر، المقدم، عدد الشهور، والفايدة السنوية (0 لو مفيش). التطبيق بيحسب القسط الشهري وإجمالي الفوايد وإجمالي المدفوع، وبيعرض جدول الأقساط.
- الحالة **Still planning** = مجرد تفكير، مش بيتحسب في الشهر.
- الحالة **Started** = القسط بيتحسب فلوس محجوزة في الرئيسية، والـ Left to spend بيقل بيه.
- الخطة اللي خلصت شهورها بتظهر **Finished** وبتخرج من الحساب لوحدها.

## 10) التوفير والاستثمار
- في الرئيسية قِدرين جانب بعض: **This month savings** و**This month investment**. كل واحد بيتخصم من ميزانية الشهر.
- **Total saved** = رصيد البداية + كل التوفير الشهري، و**Total invested** = رصيد البداية + كل المبالغ الشهرية. رصيد البداية لكل واحد من **Settings → Savings / Investment → Opening balance**.
- الاتنين بتوع التطبيق، مش أرصدة البنك.
- **خطة الشهر** ظاهرة فوق في الرئيسية: المصروف + التوفير + الاستثمار، وجنبها الدخل المخطط، والتطبيق بيقولك لو المبلغ مطابق للدخل أو فاضل منه حاجة.
- من ديسمبر 2026 الخطة الافتراضية على مرتب 14,500: مصروف 13,100 + توفير 700 + استثمار 700. الشهور اللي قبلها زي ما اتستوردت.

## 10b) تقسيمة البنود
- البنود بقت مجموعات: Home & Bills، Food، Transportation، Family، Health، Personal & Leisure، Giving، Unexpected expenses.
- Transportation مقسومة Public transport 1,400 و Fuel 300.
- Tuition & Papers بند لوحده بـ400، وFamily فيها Baby بس (900).
- دي مجرد تقسيمة عرض، وممكن ترجّعها في أي وقت: **Settings → Categories → Restore the flat categories**. بترجّع الـ16 بند القديمة ومخططها، والحركات اللي على البنود الفرعية بتطلع للبند الأب، ومفيش حركة بتضيع.

## 11) الإحصائيات
تبويب **Year** فيه فترة: 2025 / 2026 / كل الفترة، وفيه متوسط المصروف لكل بند في الشهر، أكبر البنود ونسبتها، أفضل وأسوأ شهر، الدخل مقابل المصروف شهر بشهر، ورصيد التوفير وهو بيكبر، والتغير عن الفترة اللي قبلها. المتوسطات بتتحسب على الشهور اللي فيها حركات بس، ومكتوب كده في الشاشة.

## ملاحظات
- البيانات على Firebase وفي نفس الوقت نسخة على الجهاز، فالتطبيق بيفتح أوفلاين وأي حاجة تسجلها بتترفع أول ما النت يرجع.
- **Export backup (JSON)** في الإعدادات بينزّل نسخة كاملة — خليها عادة كل فترة.
- لو ظهرت رسالة «فعّل Email/Password» يبقى الخطوة 1.2 ناقصة. لو رسالة عن الدومين يبقى الخطوة 4 ناقصة.
