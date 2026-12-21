// /**
//  * Complete Bilingual Data & Analytical Math Engine for Year 1 CS Physics Practical (BS 121)
//  * Covers all 4 official CIC / Al-Shrouk Lab Experiments:
//  *   1. Determination of the Internal Resistance of a Voltmeter (Rv)
//  *   2. Determination of an Unknown Resistance Using a Meter Bridge (X)
//  *   3. Determination of the Sensitivity of a Galvanometer (K)
//  *   4. Verification of Ohm's Law (R)
//  */
//
// export type PhysicsExperimentId =
//   | "voltmeter-rv"
//   | "meter-bridge"
//   | "galvanometer-sensitivity"
//   | "ohms-law";
//
// export interface DerivationStep {
//   titleEn: string;
//   titleAr: string;
//   formula: string;
//   noteEn: string;
//   noteAr: string;
// }
//
// export interface KeyEquation {
//   labelEn: string;
//   labelAr: string;
//   formula: string;
//   unit: string;
// }
//
// export interface VivaQuestion {
//   qEn: string;
//   qAr: string;
//   aEn: string;
//   aAr: string;
//   fromManual?: boolean;
// }
//
// export interface ExamTrap {
//   titleEn: string;
//   titleAr: string;
//   detailEn: string;
//   detailAr: string;
// }
//
// export interface PhysicsExperiment {
//   id: PhysicsExperimentId;
//   number: number;
//   titleEn: string;
//   titleAr: string;
//   shortTitleAr: string;
//   shortTitleEn: string;
//   badgeEn: string;
//   badgeAr: string;
//   accentGradient: string;
//   objectiveEn: string;
//   objectiveAr: string;
//   conceptSummaryAr: string;
//   conceptSummaryEn: string;
//   componentsEn: string[];
//   componentsAr: string[];
//   theorySteps: DerivationStep[];
//   keyEquations: KeyEquation[];
//   practicalStepsEn: string[];
//   practicalStepsAr: string[];
//   graphSpec: {
//     hasGraph: boolean;
//     noGraphNoteEn?: string;
//     noGraphNoteAr?: string;
//     yAxisEn: string;
//     yAxisAr: string;
//     xAxisEn: string;
//     xAxisAr: string;
//     slopeEn: string;
//     slopeAr: string;
//     yInterceptEn?: string;
//     yInterceptAr?: string;
//     xInterceptEn?: string;
//     xInterceptAr?: string;
//     extendsNegativeX?: boolean;
//   };
//   sampleDataNoteEn: string;
//   sampleDataNoteAr: string;
//   examTraps: ExamTrap[];
//   vivaQuestions: VivaQuestion[];
//   phetSim: {
//     titleEn: string;
//     titleAr: string;
//     urlEn: string;
//     urlAr: string;
//     noteEn: string;
//     noteAr: string;
//   };
// }
//
// export interface PhysicsQuizQuestion {
//   id: number;
//   expId: PhysicsExperimentId;
//   topic: string;
//   question: string;
//   questionEn: string;
//   options: string[];
//   correctIndex: number;
//   explanation: string;
// }
//
// export const PHYSICS_EXPERIMENTS: PhysicsExperiment[] = [
//   {
//     id: "voltmeter-rv",
//     number: 1,
//     titleEn: "Determination of the Internal Resistance of a Voltmeter",
//     titleAr: "تعيين المقاومة الداخلية لفولتميتر (Rv)",
//     shortTitleEn: "Voltmeter Internal Resistance",
//     shortTitleAr: "المقاومة الداخلية للفولتميتر",
//     badgeEn: "Exp 1 • Graph + Negative X-Intercept",
//     badgeAr: "تجربة 1 • رسم بياني وتقاطع سيني سالب",
//     accentGradient: "from-emerald-500 to-teal-500",
//     objectiveEn:
//       "Determine the internal resistance (Rv) of a voltmeter and verify the EMF (E) of the DC voltage source. A voltmeter must have a very high internal resistance so it draws minimal current and does not disturb the main circuit.",
//     objectiveAr:
//       "تعيين المقاومة الداخلية للفولتميتر (Rv) والتحقق من القوة الدافعة الكهربائية (E) لمصدر الجهد. يجب أن تكون المقاومة الداخلية للفولتميتر كبيرة جداً حتى يسحب أقل تيار ممكن ولا يؤثر على الدائرة الأصلية.",
//     conceptSummaryAr:
//       "بنوصل الفولتميتر على التوالي مع صندوق مقاومات (R) ومصدر جهد ثابت (E). كل ما نزوّد قيمة المقاومة R من الصندوق، جزء أكبر من الجهد بيروح عليها فـ قراءة الفولتميتر V بتقل. بنرسم علاقة خط مستقيم بين 1/V على المحور الرأسي و R على المحور الأفقي، ونمد الخط للناحية السالبة فيقطع المحور السيني عند −Rv والمحور الصادي عند 1/E.",
//     conceptSummaryEn:
//       "We connect a Resistance Box (R) in series with the Voltmeter (internal resistance Rv) and a DC supply (E). Increasing R drops the voltmeter reading V. Plotting 1/V (Y-axis) vs R (X-axis) yields a straight line whose Y-intercept is 1/E and negative X-intercept magnitude |OB| equals Rv.",
//     componentsEn: [
//       "Voltmeter (whose internal resistance Rv is to be measured)",
//       "Resistance Box (R)",
//       "DC Voltage Source (E)",
//       "Plug Key (optional)",
//     ],
//     componentsAr: [
//       "الفولتميتر المراد تعيين مقاومته الداخلية (Rv)",
//       "صندوق مقاومات متغيرة (Resistance Box)",
//       "مصدر جهد ثابت (DC Voltage Source)",
//       "مفتاح توصيل (اختياري)",
//     ],
//     theorySteps: [
//       {
//         titleEn: "1. Series Current Equality",
//         titleAr: "1. تساوي التيار في الدائرة (توصيل توالي)",
//         formula: "I = V / Rv = E / (R + Rv)",
//         noteEn:
//           "Rv is drawn with dotted lines in the diagram because it is inside the voltmeter — you do NOT connect a physical resistor for Rv in the lab!",
//         noteAr:
//           "المقاومة Rv مرسومة بخط متقطع لأنها داخل الفولتميتر نفسه ومش بتوصلها بإيدك في المعمل؛ بنعتبر الفولتميتر مقاومة قيمتها Rv والجهد عليها هو قراءته V.",
//       },
//       {
//         titleEn: "2. Voltage Divider Formula",
//         titleAr: "2. التعبير عن قراءة الفولتميتر V",
//         formula: "V = (Rv / (R + Rv)) · E",
//         noteEn: "As R increases from the resistance box, V decreases hyperbolically.",
//         noteAr: "كلما زادت قيمة المقاومة R من الصندوق، تقل قراءة الفولتميتر V.",
//       },
//       {
//         titleEn: "3. Linearize by Taking the Reciprocal (1/V)",
//         titleAr: "3. قلب المعادلة للحصول على خط مستقيم",
//         formula: "1/V = (1 / (E·Rv)) · R + (1 / E)",
//         noteEn:
//           "Matches y = m·x + c where y = 1/V (Volt⁻¹), x = R (Ω), slope m = 1/(E·Rv), and Y-intercept c = 1/E.",
//         noteAr:
//           "على صورة معادلة الخط المستقيم y = mx + c حيث المحور الرأسي 1/V والأفقي R والميل 1/(E·Rv).",
//       },
//       {
//         titleEn: "4. Extract E and Rv from the Two Intercepts",
//         titleAr: "4. استخراج E و Rv من التقاطعين OA و OB",
//         formula: "At R = 0 → OA = 1/E  ⇒  E = 1/OA   |   At 1/V = 0 → R = -Rv  ⇒  Rv = |OB|",
//         noteEn:
//           "Extend the best-fit straight line backward to cross the negative X-axis at B. Since resistance cannot be negative, take the positive length |OB| = Rv.",
//         noteAr:
//           "نمد الخط المستقيم للخلف ليقطع محور الصادات في A (حيث OA = 1/E) ومحور السينات السالب في B (حيث طول الجزء |OB| = Rv بالموجب لأن المقاومة لا تكون سالبة).",
//       },
//     ],
//     keyEquations: [
//       {
//         labelEn: "Linear Equation",
//         labelAr: "معادلة الخط المستقيم",
//         formula: "1/V = (1 / (E·Rv)) · R + 1/E",
//         unit: "Volt⁻¹",
//       },
//       {
//         labelEn: "Y-Intercept (OA)",
//         labelAr: "الجزء المقطوع من الصادات (OA)",
//         formula: "OA = 1/E  ⇒  E = 1 / OA",
//         unit: "Volt (V)",
//       },
//       {
//         labelEn: "Negative X-Intercept (OB)",
//         labelAr: "الجزء المقطوع من السينات السالب (OB)",
//         formula: "|OB| = Rv",
//         unit: "Ohm (Ω)",
//       },
//       {
//         labelEn: "Cross-check via Slope",
//         labelAr: "التحقق من الميل (اختياري)",
//         formula: "Slope = 1 / (E·Rv)  ⇒  Rv = 1 / (E · Slope)",
//         unit: "Ω",
//       },
//     ],
//     practicalStepsEn: [
//       "Connect the DC voltage source (E), Resistance Box (R), and Voltmeter (V) in one series loop as shown in the circuit diagram.",
//       "Before turning on power, ask your lab supervisor to review your circuit connections.",
//       "If your circuit has a plug key, insert the plug in.",
//       "Set the Resistance Box to an initial value (e.g., 1000 Ω) and record R and the voltmeter reading V in the table.",
//       "Increase R step by step (e.g., 2000, 3000, 4000, 5000 Ω) and record the new voltmeter reading V each time.",
//       "Compute 1/V (in Volt⁻¹) for every row in the table.",
//       "Plot 1/V on the Y-axis vs R on the X-axis, leaving space on the NEGATIVE X-axis to extend the straight line!",
//       "Read Y-intercept OA = 1/E (so E = 1/OA) and negative X-intercept length |OB| = Rv.",
//     ],
//     practicalStepsAr: [
//       "وصّل مصدر الجهد الثابت (E) وصندوق المقاومات (R) والفولتميتر (V) على التوالي في دائرة واحدة كما في الشكل.",
//       "دع مشرف المعمل يراجع التوصيل قبل فتح التيار.",
//       "إذا كان في دائرتك مفتاح توصيل (Plug Key)، ضع السدادة.",
//       "اختر قيمة مبدئية للمقاومة R من صندوق المقاومات (مثلاً 1000 Ω) وسجلها مع قراءة الفولتميتر V في الجدول.",
//       "زد قيمة المقاومة R تدريجياً (2000، 3000، 4000، 5000 Ω) وسجل قراءة الفولتميتر الجديدة V في كل مرة.",
//       "احسب العمود الثالث 1/V بوحدة Volt⁻¹ لكل قراءة.",
//       "ارسم العلاقة بين 1/V (على محور الصادات) و R (على محور السينات)، ولازم تسيب مساحة على محور السينات السالب لمد الخط!",
//       "أوجد التقاطع الصادي OA = 1/E (ومنها E = 1/OA) وطول التقاطع السيني السالب |OB| = Rv.",
//     ],
//     graphSpec: {
//       hasGraph: true,
//       yAxisEn: "1/V (Volt⁻¹)",
//       yAxisAr: "1/V بوحدة (Volt⁻¹)",
//       xAxisEn: "R (Ω) — must include negative side!",
//       xAxisAr: "R بوحدة (Ω) — مع ترك جزء سالب يسار الصفر!",
//       slopeEn: "Slope = 1 / (E · Rv)",
//       slopeAr: "الميل = 1 / (E · Rv)",
//       yInterceptEn: "OA = 1/E  ⇒  E = 1 / OA (Volts)",
//       yInterceptAr: "الجزء المقطوع من الصادات OA = 1/E  ⇒  E = 1 / OA",
//       xInterceptEn: "|OB| = Rv (Ohm) — negative X-axis length",
//       xInterceptAr: "الجزء المقطوع من السينات السالب |OB| = Rv (بالموجب)",
//       extendsNegativeX: true,
//     },
//     sampleDataNoteEn:
//       "Real graded lab readings: E ≈ 3 V, R = 1000..5000 Ω → V = 2.6..1.3 V → 1/V = 0.38..0.76 V⁻¹ → Rv ≈ 2800–3000 Ω.",
//     sampleDataNoteAr:
//       "قراءات المعمل الحقيقية: E ≈ 3 V، وقيم R من 1000 لـ 5000 Ω تعطي V من 2.6 لـ 1.3 V، ويكون التقاطع السالب Rv ≈ 2800–3000 Ω.",
//     examTraps: [
//       {
//         titleEn: "Leave space on the NEGATIVE X-axis!",
//         titleAr: "إوعى تبدأ محور Y من أقصى شمال ورقة الرسم البياني!",
//         detailEn:
//           "Put the Y-axis near the middle of the graph paper so you have room to extend the line into negative R values and read OB = -Rv.",
//         detailAr:
//           "ارسم المحور الرأسي (1/V) في منتصف الورقة تقريباً عشان تلاقي مساحة تمد فيها الخط للناحية السالبة وتقرأ OB = -Rv.",
//       },
//       {
//         titleEn: "Always report Rv as a POSITIVE number",
//         titleAr: "المقاومة Rv دائماً موجبة!",
//         detailEn:
//           "Even though the line crosses at R = -2800 Ω, write Rv = +2800 Ω (physical resistance is never negative).",
//         detailAr:
//           "الخط بيقطع المحور السيني عند -2800 Ω جبرياً، لكن في الإجابة تكتب Rv = 2800 Ω بالموجب.",
//       },
//       {
//         titleEn: "Watch the kΩ scale on the X-axis!",
//         titleAr: "انتبه لو كاتب المحور 1, 2, 3 (×10³ Ω)",
//         detailEn:
//           "If your X-axis says 1, 2, 3, 4, 5 representing 1000–5000 Ω, don't forget to multiply OB by 10³ so Rv = 2800 Ω, not 2.8 Ω!",
//         detailAr:
//           "لو كاتب على محور R الأرقام 1، 2، 3، 4، 5 (مضروبة في 1000)، متنساش تضرب OB في 10³ عشان تطلع 2800 Ω مش 2.8 Ω.",
//       },
//     ],
//     vivaQuestions: [
//       {
//         qEn: "On which axis do you plot R, and on which axis do you plot 1/V?",
//         qAr: "على أي محور نرسم R وعلى أي محور نرسم 1/V؟",
//         aEn: "R is the independent variable plotted on the horizontal X-axis (Ω), while 1/V is plotted on the vertical Y-axis (Volt⁻¹).",
//         aAr: "المقاومة R متغير مستقل تُرسم على المحور الأفقي (X)، بينما مقلوب الجهد 1/V يُرسم على المحور الرأسي (Y).",
//         fromManual: true,
//       },
//       {
//         qEn: "Can resistance be a negative value? Why is the intercept at -Rv?",
//         qAr: "هل المقاومة ممكن أن تكون ذات قيمة سالبة؟ ولماذا التقاطع عند −Rv؟",
//         aEn: "No! Resistance is always positive. Mathematically, setting 1/V = 0 in 1/V = R/(E·Rv) + 1/E gives R = -Rv, so the magnitude (length |OB|) equals Rv.",
//         aAr: "لا يمكن أن تكون المقاومة سالبة أبداً! القيمة السالبة (−Rv) ناتجة من الحل الرياضي للمعادلة عند 1/V = 0، ولذلك نأخذ طول الجزء المقطوع |OB| بقيمة موجبة.",
//         fromManual: true,
//       },
//       {
//         qEn: "Compare E obtained practically from the graph with the DC power supply voltage.",
//         qAr: "قارن قيمة E المحسوبة عملياً من الرسم بفرق الجهد على طرفي مصدر الجهد الثابت؟",
//         aEn: "The practical E = 1/OA is very close to the DC supply voltage; small differences come from the power supply's internal resistance, wire/contact resistance, and reading error.",
//         aAr: "القيمتان قريبتان جداً من بعضهما، وأي فرق طفيف يكون بسبب المقاومة الداخلية لمصدر الجهد ومقاومة أسلاك التوصيل وأخطاء القراءة والرسم.",
//         fromManual: true,
//       },
//       {
//         qEn: "Why must a voltmeter have a very high internal resistance?",
//         qAr: "لماذا يجب أن تكون المقاومة الداخلية للفولتميتر كبيرة جداً؟",
//         aEn: "Because a voltmeter is connected in parallel in normal circuits; high Rv minimizes the current diverted into the voltmeter so it does not change the voltage it is measuring.",
//         aAr: "لأن الفولتميتر يوصّل على التوازي في الدوائر العادية، فالمقاومة الكبيرة تجعل التيار المسحوب منه ضئيلاً جداً فلا يغيّر الجهد المراد قياسه.",
//         fromManual: true,
//       },
//       {
//         qEn: "Why is Rv drawn with dotted lines in Figure (1)?",
//         qAr: "لماذا رُسمت المقاومة Rv بخط متقطع في شكل الدائرة؟",
//         aEn: "To emphasize that Rv is internal to the voltmeter itself — you do NOT add a separate resistor for Rv when wiring the circuit in the lab.",
//         aAr: "لتأكيد أنك لن توصل مقاومة خارجية اسمها Rv في المعمل، بل هي المقاومة الداخلية الموجودة أصلاً داخل جهاز الفولتميتر.",
//         fromManual: true,
//       },
//     ],
//     phetSim: {
//       titleEn: "PhET Circuit Construction Kit: DC (Virtual Lab)",
//       titleAr: "محاكي PhET للدوائر الكهربائية المستمرة (معمل افتراضي)",
//       urlEn:
//         "https://phet.colorado.edu/sims/html/circuit-construction-kit-dc-virtual-lab/latest/circuit-construction-kit-dc-virtual-lab_en.html",
//       urlAr:
//         "https://phet.colorado.edu/sims/html/circuit-construction-kit-dc-virtual-lab/latest/circuit-construction-kit-dc-virtual-lab_ar.html",
//       noteEn: "Build any series DC loop with a battery, variable resistor, and voltmeter freely.",
//       noteAr: "تقدر تركّب فيه بطارية ومقاومة متغيرة وفولتميتر وتختبر الدائرة بحرية بجانب المحاكي المخصص بالأعلى.",
//     },
//   },
//   {
//     id: "meter-bridge",
//     number: 2,
//     titleEn: "Determination of an Unknown Resistance Using a Meter Bridge",
//     titleAr: "تعيين مقاومة مجهولة باستخدام القنطرة المترية (Meter Bridge)",
//     shortTitleEn: "Meter Bridge (Wheatstone)",
//     shortTitleAr: "القنطرة المترية (Meter Bridge)",
//     badgeEn: "Exp 2 • Null Point • NO Graph!",
//     badgeAr: "تجربة 2 • نقطة اتزان • لا يوجد رسم بياني!",
//     accentGradient: "from-teal-500 to-cyan-500",
//     objectiveEn:
//       "Measure an unknown resistance (X) using a Meter Bridge, which is a practical application of the balanced Wheatstone Bridge.",
//     objectiveAr:
//       "تعيين قيمة مقاومة مجهولة (X) بدقة باستخدام القنطرة المترية، وهي التطبيق العملي المباشر لقنطرة هويتستون (Wheatstone Bridge).",
//     conceptSummaryAr:
//       "القنطرة المترية عبارة عن سلك معدني منتظم المقطع طوله 100 سم. بنوصل المقاومة المجهولة X في الفتحة الأولى، وصندوق المقاومات S في الفتحة التانية، والجلفانوميتر بين النقطة الوسطى وقلم التلامس (الزالق). بنحرك القلم على السلك لحد ما مؤشر الجلفانوميتر يرجع للصفر تماماً (نقطة الاتزان)، ونقيس الطولين L1 و L2 = 100 − L1 ونحسب X = S·(L1/L2) ثم نجيب المتوسط — ومفيش رسم بياني!",
//     conceptSummaryEn:
//       "A Meter Bridge uses a uniform 100 cm wire as two ratio arms (L1 and L2 = 100 − L1). Place unknown X on one gap and known Resistance Box S on the other. Slide the jockey until the galvanometer reads ZERO (null point), then X = S · (L1 / L2). Repeat for 4–5 values of S and average X — NO graph is needed!",
//     componentsEn: [
//       "Meter bridge (100 cm uniform metallic wire AC on a wooden ruler scale)",
//       "Galvanometer (center-zero null detector)",
//       "Metallic sliding pen (Jockey)",
//       "Unknown resistance (X)",
//       "Resistance box (S)",
//       "DC voltage source (E)",
//       "Plug key (optional)",
//     ],
//     componentsAr: [
//       "القنطرة المترية (سلك معدني منتظم طوله 100 سم على مسطرة مدرجة)",
//       "جلفانوميتر حساس (مؤشره عند الصفر في المنتصف)",
//       "قلم توصيل معدني ينزلق على السلك (Jockey / الزالق)",
//       "المقاومة المجهولة (X)",
//       "صندوق مقاومات معلومة (S)",
//       "مصدر جهد ثابت (E)",
//       "مفتاح توصيل (اختياري)",
//     ],
//     theorySteps: [
//       {
//         titleEn: "1. Resistance of a Uniform Metallic Wire",
//         titleAr: "1. مقاومة السلك المعدني المنتظم",
//         formula: "R = ρ · (L / A)   ⇒   R₁ / R₂ = L₁ / L₂",
//         noteEn:
//           "Since resistivity (ρ) and cross-sectional area (A) are uniform along the 100 cm wire, resistance is directly proportional to length (L₁ + L₂ = 100 cm).",
//         noteAr:
//           "بما أن السلك من نفس المادة (ρ ثابتة) ومنتظم المقطع (A ثابتة)، فالنسبة بين مقاومتي الجزأين تساوي النسبة بين طوليهما، ودائماً L₁ + L₂ = 100 cm.",
//       },
//       {
//         titleEn: "2. Equilibrium Condition (Null Deflection)",
//         titleAr: "2. شرط الاتزان الكهربي (انعدام انحراف الجلفانوميتر)",
//         formula: "I_G = 0  ⇔  P.D.(B, D) = 0  ⇒  I₁·X = I₂·R₁  and  I₁·S = I₂·R₂",
//         noteEn:
//           "When the galvanometer pointer stands exactly on ZERO, no current passes between B and D, so potential drops across the upper and lower branches match.",
//         noteAr:
//           "عندما يقرأ الجلفانوميتر صفراً، ينعدم فرق الجهد بين النقطتين B و D، فيتساوى فرق الجهد عبر X مع R₁، وعبر S مع R₂.",
//       },
//       {
//         titleEn: "3. Divide the Two Equilibrium Equations",
//         titleAr: "3. قسمة المعادلتين واستنتاج القانون",
//         formula: "X / S = R₁ / R₂ = L₁ / L₂   ⇒   X = S · (L₁ / L₂)",
//         noteEn:
//           "Note: L₁ is ALWAYS the wire segment on the SAME side as unknown resistance X, and L₂ = 100 − L₁ is on the side of known box S!",
//         noteAr:
//           "انتبه جداً: L₁ هو دائماً الجزء من السلك المقابل للمقاومة المجهولة X، و L₂ = 100 − L₁ هو الجزء المقابل لصندوق المقاومات S!",
//       },
//       {
//         titleEn: "4. Average Value (No Graph Required)",
//         titleAr: "4. حساب المتوسط X_av (لا يوجد رسم بياني)",
//         formula: "X_av = (X₁ + X₂ + X₃ + X₄ + X₅) / n",
//         noteEn:
//           "Repeat with 4–5 values of S (e.g., 100, 200, 300, 400, 500 Ω) and take the arithmetic average to reduce random error.",
//         noteAr:
//           "نكرر التجربة مع 4 أو 5 قيم مختلفة لـ S (مثل 100، 200، 300، 400، 500 Ω) ونأخذ المتوسط الحسابي X_av — بدون رسم بياني.",
//       },
//     ],
//     keyEquations: [
//       {
//         labelEn: "Meter Bridge Balance Formula",
//         labelAr: "قانون اتزان القنطرة المترية",
//         formula: "X = S · (L₁ / L₂)",
//         unit: "Ohm (Ω)",
//       },
//       {
//         labelEn: "Wire Length Constraint",
//         labelAr: "علاقة طولي السلك",
//         formula: "L₁ + L₂ = 100 cm  ⇒  L₂ = 100 − L₁",
//         unit: "cm",
//       },
//       {
//         labelEn: "Average Resistance",
//         labelAr: "المتوسط الحسابي للمقاومة المجهولة",
//         formula: "X_av = (Σ Xᵢ) / n",
//         unit: "Ohm (Ω)",
//       },
//     ],
//     practicalStepsEn: [
//       "Connect the Meter Bridge circuit with unknown resistance X in the left gap, Resistance Box S in the right gap, Galvanometer between middle terminal B and sliding pen D, and DC source E across wire ends A and C.",
//       "Ask your lab supervisor to review the circuit before turning on the power supply.",
//       "Insert the plug key (if used) and choose an initial resistance value S from the resistance box (e.g., 100 Ω).",
//       "Touch/slide the metallic pen along the wire until the galvanometer pointer reaches exact ZERO (equilibrium / null point).",
//       "Read L₁ (length next to X) and L₂ = 100 − L₁ (length next to S) from the meter scale and record them in the table.",
//       "Calculate X = S · (L₁ / L₂) and record it.",
//       "Increase S (200, 300, 400, 500 Ω), find the new balance point each time, and calculate X.",
//       "Calculate the average value X_av of all computed X values (NO graph is required in this experiment!).",
//     ],
//     practicalStepsAr: [
//       "وصّل دائرة القنطرة المترية: المقاومة المجهولة X في الفتحة اليسرى، صندوق المقاومات S في اليمنى، الجلفانوميتر بين النقطة B وقلم التلامس المنزلق D، ومصدر الجهد E بين طرفي السلك A و C.",
//       "دع مشرف المعمل يراجع التوصيل قبل توصيل التيار.",
//       "ضع سدادة المفتاح (إن وُجد) واختر قيمة أولى S من صندوق المقاومات (مثلاً 100 Ω).",
//       "حرّك قلم التلامس المعدني بلطف على السلك حتى يصل مؤشر الجلفانوميتر إلى الصفر تماماً (نقطة الاتزان).",
//       "اقرأ الطولين L₁ (المقابل لـ X) و L₂ = 100 − L₁ (المقابل لـ S) وسجلهما في الجدول.",
//       "عوّض في القانون X = S · (L₁ / L₂) وسجّل قيمة X.",
//       "زد قيمة S (مثلاً 200، 300، 400، 500 Ω) وكرر إيجاد نقطة الاتزان وحساب X في كل مرة.",
//       "احسب المتوسط الحسابي X_av لجميع قيم X (تذكّر: لا يوجد رسم بياني في هذه التجربة!).",
//     ],
//     graphSpec: {
//       hasGraph: false,
//       noGraphNoteEn:
//         "NO GRAPH is plotted in the Meter Bridge experiment! Simply complete the observation table (S, L₁, L₂, X) for 4–5 values of S and compute the average X_av.",
//       noGraphNoteAr:
//         "تنبيه مهم للامتحان: لا يوجد رسم بياني في تجربة القنطرة المترية! يكفي ملء الجدول وحساب X في كل صف ثم حساب المتوسط الحسابي X_av.",
//       yAxisEn: "No Graph",
//       yAxisAr: "لا يوجد رسم بياني",
//       xAxisEn: "No Graph",
//       xAxisAr: "لا يوجد رسم بياني",
//       slopeEn: "None — compute X_av directly",
//       slopeAr: "لا يوجد ميل — نحسب X_av مباشرة",
//     },
//     sampleDataNoteEn:
//       "Real graded 10/10 lab sheet: S = 100..500 Ω, L₁ = 48.5..10.5 cm, L₂ = 51.5..89.5 cm → X_av = 77.3 Ω.",
//     sampleDataNoteAr:
//       "جدول المعمل الحقيقي (10/10): S من 100 إلى 500 Ω، أعطت L₁ من 48.5 إلى 10.5 سم ومتوسط X_av = 77.3 Ω.",
//     examTraps: [
//       {
//         titleEn: "Don't flip L₁ and L₂!",
//         titleAr: "إوعى تعكس L₁ مكان L₂!",
//         detailEn:
//           "L₁ MUST be the length adjacent to the unknown resistance X, and L₂ adjacent to S. Flipping them gives S·(L₂/L₁) instead of S·(L₁/L₂)!",
//         detailAr:
//           "تأكد دائماً إن L₁ هو الطول اللي تحت X مباشرة، و L₂ اللي تحت S. لو عكستهم الناتج هيكون مقلوب بالكامل!",
//       },
//       {
//         titleEn: "Verify L₁ + L₂ = 100 cm on every row",
//         titleAr: "راجع مجموع L₁ + L₂ = 100 سم في كل صف",
//         detailEn:
//           "Because the wire is exactly 1 meter (100 cm) long, L₁ + L₂ must always equal 100 (e.g., 48.5 + 51.5 = 100).",
//         detailAr:
//           "طول السلك متر كامل (100 سم)، فلازم مجموع L₁ + L₂ = 100 في كل قراءة؛ ولو فيه غلطة في الطرح بتظهر فوراً.",
//       },
//       {
//         titleEn: "Watch the table unit typo in the manual!",
//         titleAr: "خد بالك من غلطة مطبعية في جدول الكراسة!",
//         detailEn:
//           "The printed manual accidentally wrote (L₁, Ω) in the table header — L₁ and L₂ are LENGTHS in cm (and their ratio L₁/L₂ is dimensionless)!",
//         detailAr:
//           "في كراسة المعمل مكتوب بالخطأ (L₁, Ω) في عنوان الجدول — طبعاً L₁ و L₂ أطوال بوحدة السنتيمتر (cm)، ونسبتهم بدون وحدة!",
//       },
//     ],
//     vivaQuestions: [
//       {
//         qEn: "How does a Wheatstone Bridge operate?",
//         qAr: "ما هي فكرة عمل قنطرة هويتستون (Wheatstone Bridge)؟",
//         aEn: "It arranges four resistances in a diamond bridge. When the ratio of two adjacent arms equals the ratio of the other two (X/S = R₁/R₂), the two middle nodes have equal potential, so zero current flows through the galvanometer.",
//         aAr: "تتكون من أربع مقاومات على شكل معيّن؛ عند تحقق تساوي النسب (X/S = R₁/R₂) يتساوى الجهد عند النقطتين الوسطيتين فينعدم التيار المار في الجلفانوميتر (نقطة الاتزان).",
//         fromManual: true,
//       },
//       {
//         qEn: "Does resistivity (ρ) depend on temperature?",
//         qAr: "هل المقاومة النوعية (ρ) تعتمد على درجة الحرارة؟",
//         aEn: "Yes! For metallic wires, resistivity ρ increases as temperature increases (due to stronger lattice vibrations). That is why we avoid letting large currents heat the wire for long periods.",
//         aAr: "نعم! في المعادن تزداد المقاومة النوعية (ρ) بارتفاع درجة الحرارة بسبب زيادة اهتزاز ذرات المعدن، ولذلك نفتح المفتاح بين القراءات حتى لا يسخن السلك.",
//         fromManual: true,
//       },
//       {
//         qEn: "Why do we prefer the balance point (L₁) to be near the middle (around 40–60 cm)?",
//         qAr: "لماذا يُفضل أن تكون نقطة الاتزان قريبة من منتصف السلك (حوالي 40–60 سم)؟",
//         aEn: "Because percentage error in X = S·L₁/(100 − L₁) is mathematically minimized at L₁ = 50 cm, and end-resistance errors at terminals A and C become negligible.",
//         aAr: "لأن نسبة الخطأ في الحساب تكون أقل ما يمكن رياضياً عند منتصف السلك (50 سم) ويقل تأثير مقاومة أطراف التوصيل.",
//       },
//       {
//         qEn: "How do you verify your Meter Bridge connections are correct before recording?",
//         qAr: "كيف تتأكد في المعمل أن توصيل القنطرة المترية صحيح قبل أخذ القراءات؟",
//         aEn: "Touch the jockey near 5 cm (left end) and then near 95 cm (right end): the galvanometer pointer MUST deflect in OPPOSITE directions! That guarantees a zero null point exists in between.",
//         aAr: "المس السلك قرب الطرف الأيسر ثم قرب الطرف الأيمن؛ يجب أن ينحرف مؤشر الجلفانوميتر في اتجاهين متضادين، مما يضمن وجود نقطة اتزان (صفر) بينهما.",
//       },
//     ],
//     phetSim: {
//       titleEn: "PhET Circuit Construction Kit: DC (Build a Wheatstone Bridge)",
//       titleAr: "محاكي PhET للدوائر (تقدر تجرب عليه قنطرة هويتستون)",
//       urlEn:
//         "https://phet.colorado.edu/sims/html/circuit-construction-kit-dc-virtual-lab/latest/circuit-construction-kit-dc-virtual-lab_en.html",
//       urlAr:
//         "https://phet.colorado.edu/sims/html/circuit-construction-kit-dc-virtual-lab/latest/circuit-construction-kit-dc-virtual-lab_ar.html",
//       noteEn: "Use our dedicated 100 cm Meter Bridge simulator above for exact null-point sliding!",
//       noteAr: "استخدم محاكي القنطرة المترية المخصص بالأعلى لتحريك الزالق على مسطرة 100 سم، أو جرّب بناء قنطرة هويتستون حرة هنا.",
//     },
//   },
//   {
//     id: "galvanometer-sensitivity",
//     number: 3,
//     titleEn: "Determination of the Sensitivity of a Galvanometer",
//     titleAr: "تعيين الحساسية لجلفانوميتر (K)",
//     shortTitleEn: "Galvanometer Sensitivity",
//     shortTitleAr: "حساسية الجلفانوميتر (K)",
//     badgeEn: "Exp 3 • Potential Divider • K = 1/Slope",
//     badgeAr: "تجربة 3 • مجزّئ جهد • K = 1/الميل",
//     accentGradient: "from-violet-500 to-purple-500",
//     objectiveEn:
//       "Determine the sensitivity (figure of merit K) of a galvanometer — the linear relationship between the tiny current (I) passing through the galvanometer and its pointer deflection angle (θ).",
//     objectiveAr:
//       "تعيين حساسية الجلفانوميتر (K)، ويُقصد بها تحديد العلاقة الخطية بين التيار الصغير المار في الجلفانوميتر (I) وزاوية انحراف مؤشره (θ).",
//     conceptSummaryAr:
//       "الجلفانوميتر حساس جداً للتيار الصغير، فبنحط معاه على التوالي مقاومة كبيرة جداً R (عشان تحميه وكمان نخلي R ≫ Rg فيكون I ≈ V/R)، وبنوصل الريوستات هنا كـ مجزّئ للجهد (Potential Divider) عشان نغيّر الجهد V بنعومة. نرسم θ على المحور الرأسي و I على الأفقي فيطلع خط من نقطة الأصل ميله = 1/K، إذن الحساسية K = 1 / الميل بوحدة A/deg!",
//     conceptSummaryEn:
//       "A galvanometer deflects proportionally to tiny currents: I = K·θ. We wire a Rheostat as a Potential Divider to supply smooth voltage V to a series branch of [Galvanometer G + Big Resistance R]. Since R ≫ R_G, I ≈ V/R. Plotting θ (Y) vs I (X) gives slope = 1/K, so K = 1/slope (A/deg).",
//     componentsEn: [
//       "DC voltage source (E)",
//       "Voltmeter (V)",
//       "Galvanometer (G)",
//       "Rheostat (connected as a Potential Divider)",
//       "Big-value series resistance (R, e.g. 6.2 kΩ or 39 kΩ)",
//     ],
//     componentsAr: [
//       "مصدر جهد ثابت (DC Voltage Source)",
//       "فولتميتر (Voltmeter)",
//       "جلفانوميتر (Galvanometer)",
//       "ريوستات (مُوصّل كمجزّئ للجهد — 3 أطراف)",
//       "مقاومة كبيرة القيمة على التوالي (R)",
//     ],
//     theorySteps: [
//       {
//         titleEn: "1. Galvanometer Deflection Law",
//         titleAr: "1. قانون انحراف مؤشر الجلفانوميتر",
//         formula: "I ∝ θ   ⇒   I = K · θ",
//         noteEn:
//           "K is the galvanometer sensitivity (figure of merit: current required per 1 degree/division of deflection, in A/deg).",
//         noteAr:
//           "حيث K هي حساسية الجلفانوميتر (شدة التيار اللازمة لانحراف المؤشر درجة واحدة، بوحدة A/deg).",
//       },
//       {
//         titleEn: "2. Role of the Large Series Resistance (R ≫ R_G)",
//         titleAr: "2. لماذا المقاومة الكبيرة R تجعل I = V/R؟",
//         formula: "R ≫ R_G  ⇒  I = V / (R + R_G) ≈ V / R",
//         noteEn:
//           "Because R is much larger than the galvanometer's internal resistance R_G, almost all of V drops across R, letting us compute I = V/R accurately AND protecting the coil!",
//         noteAr:
//           "لأن R أكبر بكثير من مقاومة الجلفانوميتر الداخلية R_G، نعتبر فرق الجهد V تقريباً واقع بالكامل على R، فنحسب التيار بسهولة I = V/R وكمان نحمي الجلفانوميتر من الاحتراق.",
//       },
//       {
//         titleEn: "3. Straight Line Form (θ vs I)",
//         titleAr: "3. كتابة المعادلة على صورة الرسم البياني",
//         formula: "θ = (1 / K) · I",
//         noteEn:
//           "Plotting θ on the Y-axis and I on the X-axis produces a straight line through the origin with Slope = Δθ / ΔI = 1 / K.",
//         noteAr:
//           "عند رسم θ على المحور الرأسي و I على الأفقي نحصل على خط مستقيم يمر بنقطة الأصل وميله = Δθ / ΔI = 1/K.",
//       },
//       {
//         titleEn: "4. Calculate Sensitivity K from the Slope",
//         titleAr: "4. استنتاج K من مقلوب الميل",
//         formula: "Slope = Δθ / ΔI = 1 / K   ⇒   K = 1 / Slope   (A/deg)",
//         noteEn:
//           "Don't forget to invert the slope AND watch the 10⁻⁴ factor on the I-axis: if I is in (×10⁻⁴ A), dividing by 10⁻⁴ multiplies the slope by 10⁺⁴, making K ~ 10⁻⁵ A/deg!",
//         noteAr:
//           "لا تنسَ قلب الميل! وانتبه لقوى العشرة: لأن محور التيار مضروب في 10⁻⁴، فالقسمة عليه تجعل الميل في حدود 10⁺⁴، وبقلبه تصبح K في حدود 10⁻⁵ A/deg.",
//       },
//     ],
//     keyEquations: [
//       {
//         labelEn: "Current Through Galvanometer",
//         labelAr: "حساب التيار المار في الجلفانوميتر",
//         formula: "I = V / R",
//         unit: "Ampere (A)",
//       },
//       {
//         labelEn: "Linear Graph Relation",
//         labelAr: "علاقة الرسم البياني",
//         formula: "θ = (1 / K) · I",
//         unit: "deg",
//       },
//       {
//         labelEn: "Slope & Sensitivity K",
//         labelAr: "الميل وحساسية الجلفانوميتر K",
//         formula: "Slope = Δθ / ΔI = 1/K  ⇒  K = 1 / Slope",
//         unit: "A / deg",
//       },
//     ],
//     practicalStepsEn: [
//       "Connect the Rheostat across the DC supply E as a Potential Divider (using all 3 terminals), and connect the Voltmeter in parallel with the series branch [Galvanometer G + Big Resistance R].",
//       "Ask your lab supervisor to check your circuit before turning on power.",
//       "Adjust the rheostat slider until the voltmeter shows a small reasonable reading.",
//       "Record V, calculate current I = V / R, and read the galvanometer pointer deflection θ.",
//       "Increase V gradually by sliding the rheostat; record V, calculated I, and θ for 5 readings.",
//       "Plot θ (Y-axis, deg) vs I (X-axis, A) — a straight line through the origin.",
//       "Calculate Slope = Δθ / ΔI (remembering the ×10⁻⁴ factor on the X-axis!), then compute K = 1 / Slope (A/deg).",
//     ],
//     practicalStepsAr: [
//       "وصّل الريوستات على مصدر الجهد E كمجزّئ للجهد (باستخدام الأطراف الثلاثة)، ووصّل الفرع [جلفانوميتر G + مقاومة كبيرة R] مع الفولتميتر على التوازي.",
//       "دع مشرف المعمل يراجع الدائرة قبل تشغيل مصدر الجهد.",
//       "اضبط زالق الريوستات حتى تحصل على أقل قراءة مناسبة على الفولتميتر.",
//       "سجّل قراءة الفولتميتر V، احسب التيار I = V/R، واقرأ زاوية انحراف مؤشر الجلفانوميتر θ.",
//       "زد قراءة الفولتميتر تدريجياً بتحريك الريوستات وكرر تسجيل V و I و θ لـ 5 قراءات.",
//       "ارسم العلاقة بين θ (المحور الرأسي) و I (المحور الأفقي) لتحصل على خط مستقيم يمر بالأصل.",
//       "احسب ميل المستقيم Slope = Δθ / ΔI (وانتبه لضرب المحور السيني في 10⁻⁴)، ثم احسب الحساسية K = 1 / Slope بوحدة A/deg.",
//     ],
//     graphSpec: {
//       hasGraph: true,
//       yAxisEn: "θ (deg or divisions)",
//       yAxisAr: "زاوية الانحراف θ (درجة / قسم)",
//       xAxisEn: "I (A, typically ×10⁻⁴ A)",
//       xAxisAr: "شدة التيار I (بوحدة ×10⁻⁴ أمبير)",
//       slopeEn: "Slope = Δθ / ΔI = 1 / K (deg/A)",
//       slopeAr: "الميل = Δθ / ΔI = 1 / K (درجة/أمبير)",
//       yInterceptEn: "Passes through Origin (0, 0)",
//       yInterceptAr: "يمر بنقطة الأصل (0, 0)",
//     },
//     sampleDataNoteEn:
//       "Real graded 10/10 lab sheet (R ≈ 39.4 kΩ): V = 3..13 V, I = 0.76..3.3 ×10⁻⁴ A, θ = 4..20° → Slope ≈ 6×10⁴ deg/A → K ≈ 1.67×10⁻⁵ A/deg.",
//     sampleDataNoteAr:
//       "قراءات المعمل الحقيقية (10/10): V من 3 لـ 13 V، والتيار من 0.76 لـ 3.3 ×10⁻⁴ A، وزاوية θ من 4 لـ 20° تعطي K ≈ 1.67×10⁻⁵ A/deg.",
//     examTraps: [
//       {
//         titleEn: "K is 1 / Slope — NOT equal to Slope!",
//         titleAr: "الحساسية K = 1 / الميل (وليس الميل نفسه!)",
//         detailEn:
//           "Because θ is on the Y-axis and I is on the X-axis, Slope = θ/I = 1/K. Students often stop at Slope and forget to invert it!",
//         detailAr:
//           "لأن θ على الرأسي و I على الأفقي، الميل بيساوي 1/K. إوعى تنسى تقلبه في الآخر عشان تجيب K!",
//       },
//       {
//         titleEn: "Power-of-10 Sign Trap (10⁴ vs 10⁻⁴)!",
//         titleAr: "فخ الإشارة في قوى العشرة (10⁺⁴ ولا 10⁻⁴)!",
//         detailEn:
//           "Dividing Δθ by (ΔI × 10⁻⁴) puts 10⁺⁴ in the numerator: Slope ≈ 6 × 10⁺⁴ deg/A, so K = 1 / Slope ≈ 1.67 × 10⁻⁵ A/deg.",
//         detailAr:
//           "عند القسمة على (ΔI × 10⁻⁴) بيطلع الأس فوق بالموجب (Slope ≈ 6×10⁺⁴)، ولما تقلبه يطلع K ≈ 1.67×10⁻⁵ A/deg.",
//       },
//       {
//         titleEn: "Rheostat = Potential Divider here!",
//         titleAr: "الريوستات هنا مجزّئ للجهد (Potential Divider)!",
//         detailEn:
//           "This is an explicit question at the bottom of page 8 of the lab manual: the rheostat acts as a POTENTIAL DIVIDER.",
//         detailAr:
//           "ده سؤال نصّي موجود في آخر صفحة 8 في الكراسة: الإجابة الأكيدة هي «مجزّئ للجهد (Potential Divider)».",
//       },
//     ],
//     vivaQuestions: [
//       {
//         qEn: "Why do we attach a big resistance and not a small one in series with the galvanometer?",
//         qAr: "لماذا نثبّت مقاومة كبيرة وليست صغيرة على التوالي مع الجلفانوميتر؟",
//         aEn: "For two reasons: (1) To protect the delicate galvanometer coil from burning out under excessive current; (2) So that R ≫ R_G, making I = V/(R + R_G) ≈ V/R accurately without needing to know R_G.",
//         aAr: "لسببين أساسيين: (1) حماية ملف الجلفانوميتر الحساس من التيار العالي حتى لا يحترق؛ (2) جعل R ≫ R_G فيصبح الجهد V تقريباً بالكامل عبر R ونستطيع حساب التيار بدقة من I ≈ V/R.",
//         fromManual: true,
//       },
//       {
//         qEn: "In this experiment, is the rheostat acting as a potential divider or a current divider?",
//         qAr: "في هذه التجربة، هل الريوستات يعمل كمجزّئ للجهد أم كقاسم للتيار؟",
//         aEn: "As a Potential Divider (مجزّئ للجهد): the full power supply E is connected across its fixed ends, and the sliding tap picks off a smoothly adjustable fraction of E.",
//         aAr: "يعمل كمجزّئ للجهد (Potential Divider)، لأن طرفيه الثابتين متصلان بالمصدر E والزالق يأخذ جزءاً متغيراً من الجهد لتغذية فرع الجلفانوميتر.",
//         fromManual: true,
//       },
//       {
//         qEn: "What is the relation between the calculated slope and K (galvanometer sensitivity)?",
//         qAr: "ما هي العلاقة بين ميل المستقيم وحساسية الجلفانوميتر K؟",
//         aEn: "Since θ = (1/K)·I, Slope = Δθ/ΔI = 1/K, therefore K = 1 / Slope (unit: A/deg or A/div).",
//         aAr: "بما أن θ = (1/K)·I فإن الميل = 1/K، وبالتالي حساسية الجلفانوميتر K = 1 / الميل (بوحدة أمبير/درجة).",
//         fromManual: true,
//       },
//     ],
//     phetSim: {
//       titleEn: "PhET Circuit Construction Kit: DC (Potential Divider Practice)",
//       titleAr: "محاكي PhET للدوائر (تجربة مجزّئ الجهد)",
//       urlEn:
//         "https://phet.colorado.edu/sims/html/circuit-construction-kit-dc-virtual-lab/latest/circuit-construction-kit-dc-virtual-lab_en.html",
//       urlAr:
//         "https://phet.colorado.edu/sims/html/circuit-construction-kit-dc-virtual-lab/latest/circuit-construction-kit-dc-virtual-lab_ar.html",
//       noteEn: "Use our dedicated Galvanometer + Potential Divider bench above for direct θ vs I plotting!",
//       noteAr: "استخدم محاكي الجلفانوميتر المخصص بالأعلى لرؤية انحراف المؤشر θ وحساب K مباشرة.",
//     },
//   },
//   {
//     id: "ohms-law",
//     number: 4,
//     titleEn: "Verification of Ohm's Law",
//     titleAr: "تحقيق قانون أوم وتعيين مقاومة مجهولة (Ohm's Law)",
//     shortTitleEn: "Verification of Ohm's Law",
//     shortTitleAr: "تحقيق قانون أوم (R)",
//     badgeEn: "Exp 4 • V vs I • Slope = R",
//     badgeAr: "تجربة 4 • V مقابل I • الميل = R",
//     accentGradient: "from-amber-500 to-orange-500",
//     objectiveEn:
//       "Validate Ohm's Law (V ∝ I at constant temperature) and use the V–I linear graph to determine the value of an unknown resistance R.",
//     objectiveAr:
//       "تحقيق قانون أوم عملياً (التناسب الطردي بين فرق الجهد V وشدة التيار I عند ثبوت درجة الحرارة) وإيجاد قيمة مقاومة مجهولة R من ميل الخط المستقيم.",
//     conceptSummaryAr:
//       "بنوصل البطارية والأميتر (على التوالي!) والريوستات والمقاومة المجهولة R في حلقة واحدة، وبنوصل الفولتميتر على التوازي بين طرفي المقاومة R بس. بنحرك الريوستات لتغيير التيار ونسجل V و I، ولما نرسم V على الرأسي و I على الأفقي بيطلع خط مستقيم من نقطة الأصل (وده يثبت قانون أوم) وميله بيساوي المقاومة R مباشرة!",
//     conceptSummaryEn:
//       "Wire the DC source, Ammeter (in SERIES), Rheostat, and unknown Resistor R in one loop, with the Voltmeter in PARALLEL across R. Vary the rheostat to record pairs of (V, I). Plotting V (Y-axis) vs I (X-axis) gives a straight line through (0,0) verifying Ohm's Law, with Slope = R (Ω)!",
//     componentsEn: [
//       "DC voltage source (E)",
//       "Voltmeter (V — connected in PARALLEL across R)",
//       "Ammeter (A — connected in SERIES in the loop)",
//       "Rheostat (variable resistor to control current)",
//       "Unknown Resistance (R)",
//       "Plug Key (optional)",
//     ],
//     componentsAr: [
//       "مصدر جهد ثابت (DC Voltage Source)",
//       "فولتميتر (يوصّل على التوازي مع المقاومة R)",
//       "أميتر (يوصّل على التوالي في الدائرة)",
//       "ريوستات (مقاومة متغيرة للتحكم في التيار)",
//       "المقاومة المجهولة (R)",
//       "مفتاح توصيل (اختياري)",
//     ],
//     theorySteps: [
//       {
//         titleEn: "1. Statement of Ohm's Law",
//         titleAr: "1. نص قانون أوم",
//         formula: "V ∝ I  (at constant temperature)   ⇒   V = R · I",
//         noteEn:
//           "Temperature must remain constant; otherwise the metallic conductor's resistance R increases as it heats up and the V–I curve bends!",
//         noteAr:
//           "شرط أساسي: ثبوت درجة حرارة الموصل، لأن تغيّر الحرارة يغيّر المقاومة R فتصبح العلاقة غير خطية.",
//       },
//       {
//         titleEn: "2. Definition of Resistance & Unit",
//         titleAr: "2. تعريف المقاومة ووحدتها",
//         formula: "R = V / I   [1 Ω = 1 Volt / Ampere]",
//         noteEn: "Ohm (Ω) is strictly Volt/Ampere — a frequent exam question!",
//         noteAr: "الأوم (Ω) يكافئ فولت / أمبير (Volt/Ampere) — سؤال متكرر جداً في الامتحان!",
//       },
//       {
//         titleEn: "3. Graphical Verification & Slope",
//         titleAr: "3. التحقق البياني وإيجاد R من الميل",
//         formula: "y = V,  x = I   ⇒   Slope = ΔV / ΔI = R (Ω)",
//         noteEn:
//           "Obtaining a straight line passing through the origin (0, 0) verifies Ohm's Law; the slope equals R directly.",
//         noteAr:
//           "ظهور خط مستقيم يمر بنقطة الأصل (0, 0) يحقق قانون أوم، وميل هذا المستقيم يساوي قيمة المقاومة R بالأوم مباشرة.",
//       },
//     ],
//     keyEquations: [
//       {
//         labelEn: "Ohm's Law",
//         labelAr: "قانون أوم",
//         formula: "V = R · I   ⇒   R = V / I",
//         unit: "Ohm (Ω = V/A)",
//       },
//       {
//         labelEn: "Graph Slope",
//         labelAr: "ميل الخط المستقيم",
//         formula: "Slope = ΔV / ΔI = R",
//         unit: "Ω",
//       },
//       {
//         labelEn: "Current & Voltage Definitions",
//         labelAr: "تعريف التيار وفرق الجهد",
//         formula: "I = Q / t (A)   |   V = W / Q (V)",
//         unit: "A, V",
//       },
//     ],
//     practicalStepsEn: [
//       "Connect the DC source (E), Ammeter (A, in series), Rheostat, and Unknown Resistance (R) in series, then connect the Voltmeter (V) in PARALLEL across R.",
//       "Ask your lab supervisor to inspect the circuit before switching on the power.",
//       "Insert the plug key (if present).",
//       "Adjust the rheostat until the voltmeter reads a minimum reasonable value.",
//       "Record both the Ammeter reading (I, in Amperes) and Voltmeter reading (V, in Volts) in the table.",
//       "Readjust the rheostat to increase V & I step by step and record 5 pairs of readings.",
//       "Plot V on the Y-axis vs I on the X-axis. A straight line through the origin verifies Ohm's Law!",
//       "Calculate Slope = ΔV / ΔI — this directly gives R (Ω).",
//     ],
//     practicalStepsAr: [
//       "وصّل مصدر الجهد (E) والأميتر (على التوالي) والريوستات والمقاومة (R) في دائرة توالي واحدة، ثم وصّل الفولتميتر على التوازي بين طرفي R.",
//       "دع مشرف المعمل يراجع التوصيل قبل فتح التيار.",
//       "ضع سدادة مفتاح التوصيل (إن وُجد).",
//       "اضبط الريوستات حتى تحصل على أقل قراءة مناسبة على الفولتميتر.",
//       "سجّل قراءة الأميتر (I بالأمبير) وقراءة الفولتميتر (V بالفولت) في الجدول.",
//       "حرّك الريوستات لزيادة الجهد والتيار تدريجياً وسجّل 5 قراءات في الجدول.",
//       "ارسم العلاقة بين V (على الرأسي) و I (على الأفقي)؛ ظهور خط مستقيم يمر بالأصل يثبت قانون أوم!",
//       "احسب ميل المستقيم Slope = ΔV / ΔI — والميل يساوي المقاومة R بالأوم مباشرة.",
//     ],
//     graphSpec: {
//       hasGraph: true,
//       yAxisEn: "V (Volt)",
//       yAxisAr: "فرق الجهد V (فولت)",
//       xAxisEn: "I (Ampere — convert mA by ×10⁻³!)",
//       xAxisAr: "شدة التيار I (أمبير — حوّل mA بالضرب في 10⁻³!)",
//       slopeEn: "Slope = ΔV / ΔI = R (Ω)",
//       slopeAr: "الميل = ΔV / ΔI = R (أوم)",
//       yInterceptEn: "Passes through Origin (0, 0)",
//       yInterceptAr: "يمر بنقطة الأصل (0, 0)",
//     },
//     sampleDataNoteEn:
//       "Real graded 10/10 lab sheet: V = 2.0..2.7 V, I = 0.035..0.048 A (35..48 mA) → Slope = (3.08 − 1.8) / ((55 − 32.5)×10⁻³) ≈ 56.89 Ω.",
//     sampleDataNoteAr:
//       "قراءات المعمل الحقيقية (10/10): V من 2.0 إلى 2.7 V، و I من 0.035 إلى 0.048 A تعطي R ≈ 56.89 Ω.",
//     examTraps: [
//       {
//         titleEn: "mA → A Conversion Trap (×10⁻³)!",
//         titleAr: "فخ تحويل المللي أمبير إلى أمبير (×10⁻³)!",
//         detailEn:
//           "If your X-axis is scaled in mA (e.g., 32.5 to 55 mA), you MUST multiply ΔI by 10⁻³! Dividing 1.28 / 22.5 without ×10⁻³ gives 0.05689 Ω instead of 56.89 Ω!",
//         detailAr:
//           "لو محور التيار بالمللي أمبير (×10⁻³)، لازم تضرب ΔI في 10⁻³ في المقام؛ لو نسيتها هتطلع 0.056 Ω بدل 56.89 Ω!",
//       },
//       {
//         titleEn: "Never wire an Ammeter in parallel!",
//         titleAr: "إوعى توصل الأميتر على التوازي!",
//         detailEn:
//           "Ammeter has tiny internal resistance → always SERIES. Voltmeter has huge internal resistance → always PARALLEL across R.",
//         detailAr:
//           "الأميتر مقاومته الداخلية صغيرة جداً فـ يوصّل على التوالي دائماً، أما الفولتميتر فمقاومته كبيرة جداً ويوصّل على التوازي مع R.",
//       },
//       {
//         titleEn: "Pick two points ON THE DRAWN LINE for the slope!",
//         titleAr: "اختار نقطتين على الخط المستقيم نفسه لحساب الميل!",
//         detailEn:
//           "Never subtract two raw table points that lie off the best-fit line — pick two well-spaced points directly ON the drawn straight line.",
//         detailAr:
//           "احسب الميل دائماً من نقطتين بعيدتين واقعتين على الخط المستقيم المرسوم نفسه مش من نقاط متفرقة خارج الخط.",
//       },
//     ],
//     vivaQuestions: [
//       {
//         qEn: "In this experiment, is the rheostat acting as a potential divider or a current divider?",
//         qAr: "في تجربة قانون أوم، هل الريوستات يعمل كمجزّئ جهد أم كقاسم/متحكم للتيار؟",
//         aEn: "In Figure (1) of the manual, only 2 terminals of the rheostat are wired in series with the battery and R, so it acts as a variable series resistance / current controller (whereas wiring all 3 terminals across E makes it a potential divider).",
//         aAr: "في شكل الدائرة بالكراسة يوصّل الريوستات بطرفين فقط على التوالي مع المقاومة للتحكم في شدة التيار (مقاومة متغيرة على التوالي)، على عكس تجربة الجلفانوميتر التي يوصّل فيها بـ 3 أطراف كمجزّئ للجهد.",
//         fromManual: true,
//       },
//       {
//         qEn: "Can you use a resistance box instead of a rheostat in Ohm's Law?",
//         qAr: "هل يمكن استخدام صندوق مقاومات بدلاً من الريوستات في هذه التجربة؟",
//         aEn: "Yes! A resistance box also varies total circuit resistance to produce different (I, V) pairs, though a rheostat gives smooth continuous adjustment and handles higher current safely.",
//         aAr: "نعم يمكن استخدامه لتغيير المقاومة الكلية والحصول على قراءات مختلفة للتيار والجهد، لكن الريوستات أفضل للضبط التدريجي السلس ويتحمل تياراً أعلى.",
//         fromManual: true,
//       },
//       {
//         qEn: "What is the definition of electric current (I)?",
//         qAr: "ما هو تعريف شدة التيار الكهربي (Electric Current)؟",
//         aEn: "The rate of flow of electric charge passing through a conductor cross-section per unit time: I = dQ/dt (Unit: Ampere = Coulomb/second).",
//         aAr: "معدل سريان الشحنة الكهربائية المارة عبر مقطع موصل في وحدة الزمن: I = Q/t، ووحدته الأمبير (كولوم/ثانية).",
//         fromManual: true,
//       },
//       {
//         qEn: "What is the definition of electrical potential difference (V)?",
//         qAr: "ما هو تعريف فرق الجهد الكهربي (Electrical Potential Difference)؟",
//         aEn: "The work done per unit positive charge to move it between two points in an electric field: V = W/Q (Unit: Volt = Joule/Coulomb).",
//         aAr: "الشغل المبذول لنقل وحدة الشحنات الموجبة بين نقطتين في الدائرة: V = W/Q، ووحدته الفولت (جول/كولوم).",
//         fromManual: true,
//       },
//       {
//         qEn: "The unit Ω is equivalent to (volt/ampere) or (ampere/volt)?",
//         qAr: "الوحدة Ω تكافئ (فولت/أمبير) أم (أمبير/فولت)؟",
//         aEn: "Volt / Ampere (V/A), directly from R = V / I.",
//         aAr: "تكافئ (فولت / أمبير) لأن R = V / I.",
//         fromManual: true,
//       },
//     ],
//     phetSim: {
//       titleEn: "PhET Official Ohm's Law Interactive Simulation (HTML5)",
//       titleAr: "محاكي PhET الرسمي لقانون أوم (HTML5)",
//       urlEn: "https://phet.colorado.edu/sims/html/ohms-law/latest/ohms-law_en.html",
//       urlAr: "https://phet.colorado.edu/sims/html/ohms-law/latest/ohms-law_ar.html",
//       noteEn: "Adjust V and R visually with real-time equation scaling alongside our CIC Ohm's Law lab bench above!",
//       noteAr: "محاكي PhET الشهير لتجربة علاقة V و I و R تفاعلياً بجانب محاكي المعمل والرسم البياني بالأعلى.",
//     },
//   },
// ];
//
// // ============================================================================
// // REAL GRADED SAMPLE DATASETS (from the actual 10/10 lab sheets!)
// // ============================================================================
//
// export const SAMPLE_VOLTMETER_ROWS = [
//   { r: 1000, v: 2.6 },
//   { r: 2000, v: 2.1 },
//   { r: 3000, v: 1.7 },
//   { r: 4000, v: 1.5 },
//   { r: 5000, v: 1.3 },
// ];
//
// export const SAMPLE_METER_BRIDGE_ROWS = [
//   { s: 100, l1: 48.5 },
//   { s: 200, l1: 30.0 },
//   { s: 300, l1: 20.5 },
//   { s: 400, l1: 15.0 },
//   { s: 500, l1: 10.5 },
// ];
//
// export const SAMPLE_GALVANOMETER_ROWS = [
//   { v: 3.0, theta: 4 },
//   { v: 6.5, theta: 10 },
//   { v: 10.0, theta: 15 },
//   { v: 11.7, theta: 18 },
//   { v: 13.0, theta: 20 },
// ];
// export const SAMPLE_GALVANOMETER_R = 39400; // Matches V=13 -> I=3.3e-4 A from the 10/10 graded sheet!
//
// export const SAMPLE_OHMS_LAW_ROWS = [
//   { v: 2.0, iMa: 35 },
//   { v: 2.3, iMa: 41 },
//   { v: 2.4, iMa: 44 },
//   { v: 2.5, iMa: 47 },
//   { v: 2.7, iMa: 48 },
// ];
//
// // ============================================================================
// // PURE ANALYTICAL PHYSICS & LINEAR REGRESSION ENGINE (100% UNIT-TESTABLE)
// // ============================================================================
//
// export interface LinearFitResult {
//   slope: number;
//   intercept: number;
//   rSquared: number;
//   xIntercept: number | null;
// }
//
// /** Ordinary Least Squares straight-line fit: y = slope * x + intercept */
// export function computeLinearRegression(
//   points: Array<{ x: number; y: number }>,
//   forceOrigin = false
// ): LinearFitResult | null {
//   const valid = points.filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y));
//   if (valid.length < 2) return null;
//
//   if (forceOrigin) {
//     let sumXY = 0;
//     let sumXX = 0;
//     for (const p of valid) {
//       sumXY += p.x * p.y;
//       sumXX += p.x * p.x;
//     }
//     if (Math.abs(sumXX) < 1e-18) return null;
//     const slope = sumXY / sumXX;
//     const meanY = valid.reduce((a, p) => a + p.y, 0) / valid.length;
//     let ssTot = 0;
//     let ssRes = 0;
//     for (const p of valid) {
//       ssTot += (p.y - meanY) ** 2;
//       ssRes += (p.y - slope * p.x) ** 2;
//     }
//     const rSquared = ssTot > 1e-18 ? Math.max(0, 1 - ssRes / ssTot) : 1;
//     return { slope, intercept: 0, rSquared, xIntercept: 0 };
//   }
//
//   const n = valid.length;
//   let sumX = 0;
//   let sumY = 0;
//   let sumXY = 0;
//   let sumXX = 0;
//   for (const p of valid) {
//     sumX += p.x;
//     sumY += p.y;
//     sumXY += p.x * p.y;
//     sumXX += p.x * p.x;
//   }
//   const denom = n * sumXX - sumX * sumX;
//   if (Math.abs(denom) < 1e-18) return null;
//   const slope = (n * sumXY - sumX * sumY) / denom;
//   const intercept = (sumY - slope * sumX) / n;
//   const meanY = sumY / n;
//   let ssTot = 0;
//   let ssRes = 0;
//   for (const p of valid) {
//     ssTot += (p.y - meanY) ** 2;
//     ssRes += (p.y - (slope * p.x + intercept)) ** 2;
//   }
//   const rSquared = ssTot > 1e-18 ? Math.max(0, 1 - ssRes / ssTot) : 1;
//   const xIntercept = Math.abs(slope) > 1e-18 ? -intercept / slope : null;
//   return { slope, intercept, rSquared, xIntercept };
// }
//
// export function analyzeVoltmeterExperiment(rows: Array<{ r: number; v: number }>) {
//   const points = rows
//     .filter((row) => row.v > 0 && row.r >= 0)
//     .map((row) => ({ x: row.r, y: 1 / row.v, r: row.r, v: row.v, invV: 1 / row.v }));
//   const fit = computeLinearRegression(points, false);
//   if (!fit || fit.intercept <= 0 || fit.slope <= 0) {
//     return { points, fit: null, emfE: null, rvOhm: null, oa: null, ob: null };
//   }
//   const oa = fit.intercept; // 1/E
//   const emfE = 1 / oa;
//   const ob = Math.abs(fit.xIntercept ?? 0); // | -Rv | = Rv
//   return { points, fit, emfE, rvOhm: ob, oa, ob };
// }
//
// export function analyzeMeterBridgeExperiment(rows: Array<{ s: number; l1: number }>) {
//   const computed = rows
//     .filter((row) => row.s > 0 && row.l1 > 0 && row.l1 < 100)
//     .map((row) => {
//       const l2 = Number((100 - row.l1).toFixed(2));
//       const x = (row.s * row.l1) / l2;
//       return { s: row.s, l1: row.l1, l2, x };
//     });
//   if (computed.length === 0) return { rows: computed, xAvg: null };
//   const xAvg = computed.reduce((sum, r) => sum + r.x, 0) / computed.length;
//   return { rows: computed, xAvg };
// }
//
// export function analyzeGalvanometerExperiment(
//   rows: Array<{ v: number; theta: number }>,
//   seriesResistanceR: number
// ) {
//   const safeR = seriesResistanceR > 0 ? seriesResistanceR : 39400;
//   const points = rows
//     .filter((row) => row.v > 0 && row.theta >= 0)
//     .map((row) => {
//       const iAmp = row.v / safeR;
//       return { x: iAmp, y: row.theta, v: row.v, iAmp, theta: row.theta };
//     });
//   const fit = computeLinearRegression(points, true);
//   if (!fit || fit.slope <= 0) {
//     return { points, fit: null, slopeDegPerA: null, sensitivityK: null };
//   }
//   const slopeDegPerA = fit.slope;
//   const sensitivityK = 1 / slopeDegPerA;
//   return { points, fit, slopeDegPerA, sensitivityK };
// }
//
// export function analyzeOhmsLawExperiment(rows: Array<{ v: number; iMa: number }>) {
//   const points = rows
//     .filter((row) => row.v >= 0 && row.iMa > 0)
//     .map((row) => {
//       const iAmp = row.iMa / 1000;
//       return { x: iAmp, y: row.v, v: row.v, iMa: row.iMa, iAmp };
//     });
//   const fit = computeLinearRegression(points, true);
//   if (!fit || fit.slope <= 0) {
//     return { points, fit: null, resistanceOhm: null };
//   }
//   return { points, fit, resistanceOhm: fit.slope };
// }
//
// // ============================================================================
// // 20-QUESTION PRACTICAL EXPERIMENTS QUIZ (COVERS ALL 4 EXPERIMENTS + TRAPS)
// // ============================================================================
//
// export const PHYSICS_LAB_QUIZ: PhysicsQuizQuestion[] = [
//   {
//     id: 1,
//     expId: "voltmeter-rv",
//     topic: "Exp 1 • Voltmeter Rv",
//     question: "في تجربة تعيين المقاومة الداخلية للفولتميتر، ما هي الكمية المرسومة على المحور الرأسي (Y) والمحور الأفقي (X)؟",
//     questionEn: "In the Voltmeter Internal Resistance experiment, what is plotted on the Y-axis and X-axis?",
//     options: [
//       "1/V على المحور الرأسي و R على المحور الأفقي",
//       "V على المحور الرأسي و R على المحور الأفقي",
//       "R على المحور الرأسي و V على المحور الأفقي",
//       "I على المحور الرأسي و V على المحور الأفقي",
//     ],
//     correctIndex: 0,
//     explanation: "من المعادلة 1/V = [1/(E·Rv)]·R + 1/E نرسم 1/V (بوحدة Volt⁻¹) على محور Y و R (بوحدة Ω) على محور X.",
//   },
//   {
//     id: 2,
//     expId: "voltmeter-rv",
//     topic: "Exp 1 • Voltmeter Rv",
//     question: "في رسم العلاقة بين 1/V و R، ماذا يمثّل الجزء المقطوع من محور الصادات (OA)؟",
//     questionEn: "In the 1/V vs R graph, what does the Y-intercept (OA) represent?",
//     options: ["1 / E", "E", "Rv", "1 / Rv"],
//     correctIndex: 0,
//     explanation: "عند R = 0 تصبح 1/V = 1/E، وبالتالي OA = 1/E ومنها نحسب القوة الدافعة E = 1/OA.",
//   },
//   {
//     id: 3,
//     expId: "voltmeter-rv",
//     topic: "Exp 1 • Voltmeter Rv",
//     question: "عند مدّ الخط المستقيم في تجربة الفولتميتر ليقطع محور السينات السالب عند R = −2800 Ω، فإن قيمة المقاومة الداخلية Rv تساوي:",
//     questionEn: "If the extrapolated line crosses the negative X-axis at R = −2800 Ω, then Rv equals:",
//     options: ["+2800 Ω", "−2800 Ω", "1 / 2800 Ω", "2.8 Ω"],
//     correctIndex: 0,
//     explanation: "المقاومة الفيزيائية لا تكون سالبة أبداً؛ التقاطع السيني عند −Rv معناه أن طول الجزء |OB| = Rv = +2800 Ω.",
//   },
//   {
//     id: 4,
//     expId: "voltmeter-rv",
//     topic: "Exp 1 • Voltmeter Rv",
//     question: "لماذا يجب أن تكون المقاومة الداخلية لأي فولتميتر كبيرة جداً؟",
//     questionEn: "Why must the internal resistance of a voltmeter be very large?",
//     options: [
//       "لتقليل التيار المسحوب من الدائرة الأصلية فلا يؤثر الفولتميتر على الجهد المقاس",
//       "لسحب أكبر تيار ممكن من البطارية",
//       "لتقليل فرق الجهد إلى الصفر",
//       "لجعل الخط البياني يمر بنقطة الأصل",
//     ],
//     correctIndex: 0,
//     explanation: "لأن الفولتميتر يوصّل على التوازي، فالمقاومة الداخلية الكبيرة تضمن سحب تيار ضئيل جداً لا يغيّر حالة الدائرة.",
//   },
//   {
//     id: 5,
//     expId: "voltmeter-rv",
//     topic: "Exp 1 • Voltmeter Rv",
//     question: "إذا كان الجزء المقطوع من محور الصادات OA = 0.25 Volt⁻¹ في تجربة الفولتميتر، فما قيمة E المحسوبة عملياً؟",
//     questionEn: "If the Y-intercept OA = 0.25 Volt⁻¹, what is the practical EMF (E)?",
//     options: ["4 Volt", "0.25 Volt", "2.5 Volt", "40 Volt"],
//     correctIndex: 0,
//     explanation: "بما أن OA = 1/E فإن E = 1 / 0.25 = 4 Volt.",
//   },
//   {
//     id: 6,
//     expId: "meter-bridge",
//     topic: "Exp 2 • Meter Bridge",
//     question: "القنطرة المترية (Meter Bridge) هي تطبيق عملي مباشر على:",
//     questionEn: "The Meter Bridge is a direct practical application of:",
//     options: [
//       "قنطرة هويتستون (Wheatstone Bridge)",
//       "قانون فاراداي للحث",
//       "مجزّئ التيار",
//       "تأثير جول الحراري",
//     ],
//     correctIndex: 0,
//     explanation: "القنطرة المترية تعتمد على اتزان قنطرة هويتستون حيث يمثّل سلك المتر فرعي النسبة R₁/R₂ = L₁/L₂.",
//   },
//   {
//     id: 7,
//     expId: "meter-bridge",
//     topic: "Exp 2 • Meter Bridge",
//     question: "أيّ من التجارب الأربع التالية «لا يوجد بها رسم بياني» في امتحان العملي؟",
//     questionEn: "Which of the 4 practical experiments has NO graph?",
//     options: [
//       "القنطرة المترية (Meter Bridge)",
//       "المقاومة الداخلية للفولتميتر",
//       "حساسية الجلفانوميتر",
//       "تحقيق قانون أوم",
//     ],
//     correctIndex: 0,
//     explanation: "في القنطرة المترية نحسب X = S·(L₁/L₂) في كل صف ثم نأخذ المتوسط الحسابي X_av بدون رسم بياني.",
//   },
//   {
//     id: 8,
//     expId: "meter-bridge",
//     topic: "Exp 2 • Meter Bridge",
//     question: "في تجربة القنطرة المترية، عند وضع S = 200 Ω حصلنا على نقطة اتزان عند L₁ = 30 cm (المقابل لـ X). ما قيمة X؟",
//     questionEn: "In a Meter Bridge with S = 200 Ω and balance length L₁ = 30 cm (on X's side), what is X?",
//     options: ["85.71 Ω", "466.67 Ω", "60 Ω", "140 Ω"],
//     correctIndex: 0,
//     explanation: "L₂ = 100 − 30 = 70 cm، إذن X = S · (L₁/L₂) = 200 × (30 / 70) = 85.71 Ω.",
//   },
//   {
//     id: 9,
//     expId: "meter-bridge",
//     topic: "Exp 2 • Meter Bridge",
//     question: "ما هو شرط حدوث الاتزان الكهربي (Equilibrium) في القنطرة المترية؟",
//     questionEn: "What is the electric equilibrium condition in a Meter Bridge?",
//     options: [
//       "مؤشر الجلفانوميتر عند الصفر (I_G = 0 وفرق الجهد بين B و D يساوي صفراً)",
//       "أقصى انحراف لمؤشر الجلفانوميتر",
//       "تساوي L₁ مع 100 cm",
//       "انعدام التيار في البطارية تماماً",
//     ],
//     correctIndex: 0,
//     explanation: "عند الاتزان يتساوى جهد النقطتين B و D فينعدم فرق الجهد بينهما (P.D._BD = 0) ويقرأ الجلفانوميتر صفراً.",
//   },
//   {
//     id: 10,
//     expId: "meter-bridge",
//     topic: "Exp 2 • Meter Bridge",
//     question: "هل تعتمد المقاومة النوعية (ρ) لسلك القنطرة المترية على درجة الحرارة؟",
//     questionEn: "Does the resistivity (ρ) of the metallic meter-bridge wire depend on temperature?",
//     options: [
//       "نعم، تزداد المقاومة النوعية للمعادن بارتفاع درجة الحرارة",
//       "لا، المقاومة النوعية لا تتأثر بالحرارة مطلقاً",
//       "تعتمد فقط على طول السلك L",
//       "تعتمد فقط على مساحة المقطع A",
//     ],
//     correctIndex: 0,
//     explanation: "المقاومة النوعية ρ خاصية للمادة وتعتمد على نوع المادة ودرجة الحرارة (تزداد في الفلزات بارتفاع الحرارة).",
//   },
//   {
//     id: 11,
//     expId: "galvanometer-sensitivity",
//     topic: "Exp 3 • Galvanometer K",
//     question: "في تجربة تعيين حساسية الجلفانوميتر، يعمل الريوستات كـ:",
//     questionEn: "In the Galvanometer Sensitivity experiment, the rheostat acts as a:",
//     options: [
//       "مجزّئ للجهد (Potential Divider)",
//       "قاسم للتيار (Current Divider)",
//       "مصدر طاقة ثابت",
//       "مكثف متغير",
//     ],
//     correctIndex: 0,
//     explanation: "يوصّل الريوستات بأطرافه الثلاثة على مصدر الجهد ليعمل كمجزّئ جهد (Potential Divider) يوفّر جهداً متغيراً لفرع الجلفانوميتر.",
//   },
//   {
//     id: 12,
//     expId: "galvanometer-sensitivity",
//     topic: "Exp 3 • Galvanometer K",
//     question: "لماذا نوصّل مقاومة كبيرة القيمة (وليس صغيرة) على التوالي مع الجلفانوميتر؟",
//     questionEn: "Why do we connect a BIG resistance (not a small one) in series with the galvanometer?",
//     options: [
//       "لحماية الجلفانوميتر من التيار العالي، ولجعل R ≫ R_G فيصبح I ≈ V/R بدقة",
//       "لزيادة التيار المار في الجلفانوميتر لأقصى قيمة",
//       "لتقليل قراءة الفولتميتر إلى الصفر",
//       "لتحويل الجلفانوميتر إلى أميتر",
//     ],
//     correctIndex: 0,
//     explanation: "المقاومة الكبيرة تحمي ملف الجلفانوميتر من الاحتراق، وتجعل مقاومة الجلفانوميتر مهملة أمامها فيمكن حساب I = V/R مباشرة.",
//   },
//   {
//     id: 13,
//     expId: "galvanometer-sensitivity",
//     topic: "Exp 3 • Galvanometer K",
//     question: "عند رسم زاوية الانحراف θ على المحور الرأسي وشدة التيار I على المحور الأفقي، ما العلاقة بين الميل وحساسية الجلفانوميتر K؟",
//     questionEn: "When plotting θ (Y-axis) vs I (X-axis), what is the relation between Slope and K?",
//     options: [
//       "K = 1 / Slope",
//       "K = Slope",
//       "K = Slope²",
//       "K = −Slope",
//     ],
//     correctIndex: 0,
//     explanation: "من I = K·θ ⇒ θ = (1/K)·I، إذن الميل = Δθ/ΔI = 1/K، وبالتالي K = 1 / الميل بوحدة A/deg.",
//   },
//   {
//     id: 14,
//     expId: "galvanometer-sensitivity",
//     topic: "Exp 3 • Galvanometer K",
//     question: "إذا كان ميل الخط البياني في تجربة الجلفانوميتر يساوي 5 × 10⁴ deg/A، فإن الحساسية K تساوي:",
//     questionEn: "If the slope of the θ vs I line is 5 × 10⁴ deg/A, what is the sensitivity K?",
//     options: [
//       "2 × 10⁻⁵ A/deg",
//       "5 × 10⁴ A/deg",
//       "2 × 10⁵ A/deg",
//       "0.5 × 10⁻⁴ A/deg",
//     ],
//     correctIndex: 0,
//     explanation: "K = 1 / (5 × 10⁴) = 0.2 × 10⁻⁴ = 2 × 10⁻⁵ A/deg.",
//   },
//   {
//     id: 15,
//     expId: "ohms-law",
//     topic: "Exp 4 • Ohm's Law",
//     question: "وحدة المقاومة الأوم (Ω) تكافئ:",
//     questionEn: "The unit Ohm (Ω) is equivalent to:",
//     options: [
//       "فولت / أمبير (Volt / Ampere)",
//       "أمبير / فولت (Ampere / Volt)",
//       "فولت × أمبير (Volt · Ampere)",
//       "كولوم / ثانية (Coulomb / second)",
//     ],
//     correctIndex: 0,
//     explanation: "من قانون أوم R = V / I إذن 1 Ω = 1 Volt / Ampere.",
//   },
//   {
//     id: 16,
//     expId: "ohms-law",
//     topic: "Exp 4 • Ohm's Law",
//     question: "في دائرة تحقيق قانون أوم، كيف يُوصّل كلٌّ من الأميتر والفولتميتر؟",
//     questionEn: "In the Ohm's Law circuit, how are the Ammeter and Voltmeter connected?",
//     options: [
//       "الأميتر على التوالي في الدائرة، والفولتميتر على التوازي بين طرفي المقاومة R",
//       "الفولتميتر على التوالي، والأميتر على التوازي مع المقاومة R",
//       "الاثنان على التوازي مع البطارية",
//       "الاثنان على التوالي مع المقاومة R",
//     ],
//     correctIndex: 0,
//     explanation: "الأميتر يقيس التيار المار في الدائرة فيوصّل توالي، والفولتميتر يقيس فرق الجهد عبر R فيوصّل توازي معها.",
//   },
//   {
//     id: 17,
//     expId: "ohms-law",
//     topic: "Exp 4 • Ohm's Law",
//     question: "في رسم قانون أوم (V على الرأسي و I بالمللي أمبير على الأفقي)، كانت ΔV = 1.28 V و ΔI = 22.5 mA. ما قيمة المقاومة R؟",
//     questionEn: "In an Ohm's Law graph with ΔV = 1.28 V and ΔI = 22.5 mA, what is R?",
//     options: ["56.89 Ω", "0.0569 Ω", "28.8 Ω", "17.58 Ω"],
//     correctIndex: 0,
//     explanation: "نحوّل المللي أمبير إلى أمبير: R = 1.28 / (22.5 × 10⁻³) = 1280 / 22.5 ≈ 56.89 Ω.",
//   },
//   {
//     id: 18,
//     expId: "ohms-law",
//     topic: "Exp 4 • Ohm's Law",
//     question: "هل يمكن استخدام صندوق مقاومات بدلاً من الريوستات في تجربة قانون أوم؟",
//     questionEn: "Can a resistance box be used instead of a rheostat in the Ohm's Law experiment?",
//     options: [
//       "نعم، يمكن استخدامه لتغيير التيار والجهد بقيم متدرجة، وإن كان الريوستات أسهل في الضبط السلس",
//       "لا يمكن نهائياً تحت أي ظرف",
//       "فقط إذا أزلنا الأميتر من الدائرة",
//       "فقط في دوائر التيار المتردد AC",
//     ],
//     correctIndex: 0,
//     explanation: "كلاهما يغيّر المقاومة الكلية في الدائرة، وبالتالي يغيّر I و V المرسومين في الجدول.",
//   },
//   {
//     id: 19,
//     expId: "ohms-law",
//     topic: "Exp 4 • Ohm's Law",
//     question: "ما هو التعريف العلمي الصحيح لفرق الجهد الكهربي (V)؟",
//     questionEn: "What is the definition of electrical potential difference (V)?",
//     options: [
//       "الشغل المبذول لنقل وحدة الشحنات الموجبة بين نقطتين (V = W / Q)",
//       "كمية الشحنة المارة عبر مقطع موصل في الثانية الواحدة",
//       "النسبة بين شدة التيار والمقاومة",
//       "الطاقة الحرارية المفقودة في الثانية",
//     ],
//     correctIndex: 0,
//     explanation: "فرق الجهد V = W / Q (جول/كولوم = فولت)، بينما معدل مرور الشحنة Q/t هو شدة التيار I.",
//   },
//   {
//     id: 20,
//     expId: "ohms-law",
//     topic: "Exp 4 • Ohm's Law",
//     question: "ما الشرط الأساسي لكي تظل العلاقة بين V و I خطاً مستقيماً يمر بنقطة الأصل في قانون أوم؟",
//     questionEn: "What essential condition must hold for V vs I to remain linear in Ohm's Law?",
//     options: [
//       "ثبوت درجة حرارة الموصل",
//       "زيادة درجة حرارة السلك باستمرار",
//       "استبدال المقاومة ببطارية",
//       "جعل مقاومة الأميتر كبيرة جداً",
//     ],
//     correctIndex: 0,
//     explanation: "ينص قانون أوم على التناسب الطردي بين V و I «عند ثبوت درجة حرارة الموصل».",
//   },
// ];
//